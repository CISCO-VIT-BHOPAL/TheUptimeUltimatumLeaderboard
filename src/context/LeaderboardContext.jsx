import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialState, normalizeGames } from '../data/constants.jsx';
import {
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
  supabase,
  supabaseKey,
  supabaseUrl,
} from '../lib/supabase.js';
import {
  fetchTeamsFromDB,
  fetchLeaderboardStateFromDB,
  deleteAllTeamsFromDB,
  syncAllTeamsToDB,
  upsertLeaderboardStateInDB,
  subscribeToLeaderboardRealtime,
} from '../lib/supabaseSync.js';
import { computeRankedTeams, getTeamScore } from '../utils/ranking.jsx';

const STORAGE_KEY = 'uptime_ultimatum_state_v4';
const CHANNEL_NAME = 'uptime_ultimatum_sync_v4';

function getDisplayUser(user) {
  if (!user) return '';
  return user.user_metadata?.full_name || user.user_metadata?.name || user.email || 'Admin';
}

async function verifyAdminSession(session) {
  const user = session?.user ?? null;
  const accessToken = session?.access_token ?? '';
  if (!user || !accessToken || !supabaseUrl || !supabaseKey) {
    return { ok: false, error: 'Not signed in.' };
  }

  const endpoint = `${supabaseUrl}/rest/v1/admins?select=id&id=eq.${encodeURIComponent(user.id)}&limit=1`;
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      // Ignore non-JSON body
    }
    const code = payload?.code || '';
    const message = payload?.message || '';
    if (code === 'PGRST205' || code === '42P01') {
      return {
        ok: false,
        error: 'Admin table not found in Supabase. Run the SQL schema in Supabase SQL Editor.',
      };
    }
    if (code === '42501' || message.toLowerCase().includes('permission denied')) {
      return {
        ok: false,
        error:
          'Permission denied for table admins. Run "grant select on table public.admins to authenticated;" in Supabase SQL Editor.',
      };
    }
    return { ok: false, error: message || 'Could not verify admin access.' };
  }

  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: 'This account is not authorized as an admin.' };
  }

  return { ok: true };
}

function normalizeTeams(teams) {
  return (teams || []).map((t) => ({
    id: t.id,
    name: t.name,
    score: getTeamScore(t),
  }));
}

function normalizeGameNumber(value, games) {
  return Math.min(Math.max(1, games.length), Math.max(1, Number(value || 1)));
}

function normalizeState(raw) {
  const fresh = createInitialState();
  if (!raw || !raw.released || !raw.draft) return fresh;
  const games = normalizeGames(raw.games);
  return {
    version: 5,
    games,
    top3DurationSec: [3, 4, 5].includes(Number(raw.top3DurationSec)) ? Number(raw.top3DurationSec) : 4,
    released: {
      gameNumber: normalizeGameNumber(raw.released.gameNumber, games),
      teams: normalizeTeams(raw.released.teams),
      releasedAt: raw.released.releasedAt || new Date().toISOString(),
    },
    draft: {
      gameNumber: normalizeGameNumber(raw.draft.gameNumber, games),
      teams: normalizeTeams(raw.draft.teams),
    },
    lastRelease: raw.lastRelease || null,
    spotlightTrigger: raw.spotlightTrigger || null,
    gameBannerTrigger: raw.gameBannerTrigger || null,
  };
}

function isDraftDirtyState(st) {
  if (!st?.draft || !st?.released) return false;
  if (Number(st.draft.gameNumber) !== Number(st.released.gameNumber)) return true;
  if (st.draft.teams.length !== st.released.teams.length) return true;
  const relMap = new Map(st.released.teams.map((t) => [t.id, t]));
  for (const dt of st.draft.teams) {
    const rt = relMap.get(dt.id);
    if (!rt || rt.name !== dt.name || getTeamScore(rt) !== getTeamScore(dt)) return true;
  }
  return false;
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeState(JSON.parse(raw));
    }
  } catch {
    // Seed fresh state below
  }
  const fresh = createInitialState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

const LeaderboardContext = createContext(null);

export function LeaderboardProvider({ children }) {
  const [state, setState] = useState(() => loadLocalState());
  const [ready, setReady] = useState(false);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState('');
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [liveEvent, setLiveEvent] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [announcement, setAnnouncement] = useState('');

  const channelRef = useRef(null);
  const eventSeqRef = useRef(0);
  const toastSeqRef = useRef(0);
  const loginInProgressRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const applySession = useCallback((session) => {
    const user = session?.user ?? null;
    setIsAuthenticated(Boolean(user));
    setAuthUser(getDisplayUser(user));
  }, []);

  const syncVerifiedSession = useCallback(
    async (session) => {
      const user = session?.user ?? null;
      if (!user || !session?.access_token) {
        applySession(null);
        return { ok: false, error: 'Not signed in.' };
      }
      const check = await verifyAdminSession(session);
      if (!check.ok) {
        await supabase?.auth.signOut().catch(() => {});
        applySession(null);
        return check;
      }
      applySession(session);
      return { ok: true, user };
    },
    [applySession]
  );

  const announcePolite = useCallback((message) => {
    setAnnouncement('');
    requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, { type = 'info', durationMs = 4500 } = {}) => {
      if (typeof document !== 'undefined' && document.querySelector('dialog[open]')) {
        announcePolite(message);
        return;
      }
      const id = `toast-${++toastSeqRef.current}`;
      setToasts((prev) => [...prev, { id, message, type, durationMs }]);
      announcePolite(message);
    },
    [announcePolite]
  );

  const commitAndEmit = useCallback((type, nextState) => {
    stateRef.current = nextState;
    eventSeqRef.current += 1;
    setState(nextState);
    setLiveEvent({ seq: eventSeqRef.current, type, state: nextState });
  }, []);

  const persistLocal = useCallback((nextState, eventType = 'draft') => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    channelRef.current?.postMessage({ type: eventType, state: nextState });
  }, []);

  const verifyAuth = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      applySession(null);
      setAuthReady(true);
      return false;
    }
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        applySession(null);
        return false;
      }
      const res = await syncVerifiedSession(data?.session ?? null);
      return res.ok;
    } catch {
      applySession(null);
      return false;
    } finally {
      setAuthReady(true);
    }
  }, [applySession, syncVerifiedSession]);

  useEffect(() => {
    if (typeof HTMLElement !== 'undefined' && !Object.hasOwn(HTMLElement.prototype, 'popover')) {
      import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
    }

    if (typeof BroadcastChannel !== 'undefined') {
      channelRef.current = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current.addEventListener('message', (evt) => {
        if (evt.data?.state) {
          commitAndEmit(evt.data.type || 'state', normalizeState(evt.data.state));
        }
      });
    }

    const onStorage = (evt) => {
      if (evt.key === STORAGE_KEY && evt.newValue) {
        try {
          const parsed = normalizeState(JSON.parse(evt.newValue));
          const cur = stateRef.current;

          if (parsed.lastRelease?.id && parsed.lastRelease.id !== cur.lastRelease?.id) {
            commitAndEmit('release', parsed);
          } else if (
            parsed.gameBannerTrigger?.id &&
            parsed.gameBannerTrigger.id !== cur.gameBannerTrigger?.id
          ) {
            commitAndEmit('game_banner', parsed);
          } else if (
            parsed.spotlightTrigger?.id &&
            parsed.spotlightTrigger.id !== cur.spotlightTrigger?.id
          ) {
            commitAndEmit('spotlight', parsed);
          } else if (
            parsed.released.releasedAt !== cur.released.releasedAt ||
            parsed.released.teams.length !== cur.released.teams.length
          ) {
            commitAndEmit('state', parsed);
          } else {
            stateRef.current = parsed;
            setState(parsed);
          }
        } catch {
          // Ignore invalid JSON
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const initial = loadLocalState();
    stateRef.current = initial;
    setState(initial);
    setReady(true);

    let active = true;
    let authSubscription = null;
    let pollTimer = null;
    let unsubscribeRealtime = () => {};

    const syncFromRemote = async (remoteStateRow = null, { emitIfNew = false } = {}) => {
      if (!isSupabaseConfigured || !supabase || !active) return;
      const [dbTeams, dbState] = await Promise.all([
        fetchTeamsFromDB(),
        remoteStateRow ? Promise.resolve(remoteStateRow) : fetchLeaderboardStateFromDB(),
      ]);
      if (!active) return;
      if (dbTeams === null && dbState === null) return;

      const cur = stateRef.current;
      const nextGames = Array.isArray(dbState?.games)
        ? normalizeGames(dbState.games)
        : cur.games;
      const nextTeams = dbTeams !== null ? normalizeTeams(dbTeams) : cur.released.teams;
      const nextGame =
        dbState?.game_number !== undefined
          ? normalizeGameNumber(dbState.game_number, nextGames)
          : cur.released.gameNumber;
      const nextTop3Sec =
        dbState?.top3_duration_sec !== undefined && [3, 4, 5].includes(Number(dbState.top3_duration_sec))
          ? Number(dbState.top3_duration_sec)
          : cur.top3DurationSec;
      const nextLastRelease = dbState ? dbState.last_release ?? null : cur.lastRelease;
      const nextSpotlight = dbState ? dbState.spotlight_trigger ?? null : cur.spotlightTrigger;
      const nextGameBanner = dbState ? dbState.game_banner_trigger ?? null : cur.gameBannerTrigger;
      const nextReleasedAt = dbState?.released_at || cur.released.releasedAt;

      const keepLocalDraft = isDraftDirtyState(cur);
      const merged = normalizeState({
        ...cur,
        games: nextGames,
        top3DurationSec: nextTop3Sec,
        released: {
          gameNumber: nextGame,
          teams: nextTeams,
          releasedAt: nextReleasedAt,
        },
        draft: keepLocalDraft
          ? cur.draft
          : {
              gameNumber: nextGame,
              teams: nextTeams,
            },
        lastRelease: nextLastRelease,
        spotlightTrigger: nextSpotlight,
        gameBannerTrigger: nextGameBanner,
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));

      if (emitIfNew) {
        if (nextLastRelease?.id && nextLastRelease.id !== cur.lastRelease?.id) {
          commitAndEmit('release', merged);
          return;
        }
        if (nextGameBanner?.id && nextGameBanner.id !== cur.gameBannerTrigger?.id) {
          commitAndEmit('game_banner', merged);
          return;
        }
        if (nextSpotlight?.id && nextSpotlight.id !== cur.spotlightTrigger?.id) {
          commitAndEmit('spotlight', merged);
          return;
        }
        const wasReset = !nextLastRelease && Boolean(cur.lastRelease);
        if (wasReset) {
          commitAndEmit('state', merged);
          return;
        }
        stateRef.current = merged;
        setState(merged);
      } else {
        stateRef.current = merged;
        setState(merged);
      }
    };

    if (isSupabaseConfigured && supabase) {
      syncFromRemote(null, { emitIfNew: false });

      unsubscribeRealtime = subscribeToLeaderboardRealtime({
        onTeamsChange: () => {
          syncFromRemote(null, { emitIfNew: true });
        },
        onStateChange: (row) => {
          syncFromRemote(row, { emitIfNew: true });
        },
      });

      pollTimer = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        syncFromRemote(null, { emitIfNew: true });
      }, 3000);

      supabase.auth
        .getSession()
        .then(async ({ data }) => {
          if (!active) return;
          await syncVerifiedSession(data?.session ?? null);
          if (active) setAuthReady(true);
        })
        .catch(() => {
          if (!active) return;
          applySession(null);
          setAuthReady(true);
        });

      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === 'SIGNED_OUT' || !session?.user) {
          applySession(null);
          setPasswordRecovery(false);
          setAuthReady(true);
          return;
        }
        if (loginInProgressRef.current && event === 'SIGNED_IN') {
          return;
        }
        setTimeout(() => {
          if (!active) return;
          syncVerifiedSession(session)
            .then((res) => {
              if (!active) return;
              setAuthReady(true);
              if (event === 'PASSWORD_RECOVERY' && res.ok) {
                setPasswordRecovery(true);
              }
            })
            .catch(() => {
              if (!active) return;
              applySession(null);
              setAuthReady(true);
            });
        }, 0);
      });
      authSubscription = data?.subscription ?? null;
    } else {
      setAuthReady(true);
    }

    return () => {
      active = false;
      if (pollTimer) clearInterval(pollTimer);
      unsubscribeRealtime();
      authSubscription?.unsubscribe();
      channelRef.current?.close();
      window.removeEventListener('storage', onStorage);
    };
  }, [applySession, commitAndEmit, syncVerifiedSession]);

  const login = useCallback(
    async (email, password) => {
      if (!isSupabaseConfigured || !supabase) {
        return { ok: false, error: SUPABASE_CONFIG_ERROR };
      }

      const cleanEmail = String(email || '').trim();
      const cleanPassword = String(password || '');

      loginInProgressRef.current = true;
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (error) {
          return { ok: false, error: error.message || 'Invalid email or password.' };
        }

        const session = data?.session ?? null;
        const user = data?.user ?? session?.user ?? null;
        if (!session?.access_token || !user) {
          return { ok: false, error: 'Could not establish an authenticated session.' };
        }

        const verified = await syncVerifiedSession(session);
        if (!verified.ok) {
          return {
            ok: false,
            error: verified.error || 'This account is not authorized as an admin.',
          };
        }
        setPasswordRecovery(false);
        return { ok: true, user, username: getDisplayUser(user) };
      } finally {
        loginInProgressRef.current = false;
      }
    },
    [syncVerifiedSession]
  );

  const logout = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    applySession(null);
    setPasswordRecovery(false);
  }, [applySession]);

  const requestPasswordReset = useCallback(async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: SUPABASE_CONFIG_ERROR };
    }
    const cleanEmail = String(email || '').trim();
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/admin` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });
    if (error) {
      return { ok: false, error: error.message || 'Could not send reset email.' };
    }
    return { ok: true };
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: SUPABASE_CONFIG_ERROR };
    }
    const { error } = await supabase.auth.updateUser({
      password: String(newPassword || ''),
    });
    if (error) {
      return { ok: false, error: error.message || 'Could not update password.' };
    }
    setPasswordRecovery(false);
    return { ok: true };
  }, []);

  const updateDraft = useCallback(
    async (patchOrUpdater) => {
      const prev = stateRef.current;
      const patch =
        typeof patchOrUpdater === 'function' ? patchOrUpdater(prev) : patchOrUpdater;
      const nextGame =
        patch.gameNumber !== undefined
          ? normalizeGameNumber(patch.gameNumber, prev.games)
          : prev.draft.gameNumber;
      const nextTeams = patch.teams ? normalizeTeams(patch.teams) : prev.draft.teams;
      const nextState = {
        ...prev,
        top3DurationSec: patch.top3DurationSec ?? prev.top3DurationSec,
        draft: {
          gameNumber: nextGame,
          teams: nextTeams,
        },
      };
      stateRef.current = nextState;
      setState(nextState);
      // Draft edits stay local until Release Score is clicked
      persistLocal(nextState, 'draft');

      return nextState;
    },
    [persistLocal]
  );

  const setDraftTeamScore = useCallback(
    (teamId, rawScore) => {
      const cleanVal = Math.max(0, Math.min(99999, Math.round(Number(rawScore || 0))));
      return updateDraft((prev) => ({
        teams: prev.draft.teams.map((t) =>
          t.id === teamId ? { ...t, score: cleanVal } : t
        ),
      }));
    },
    [updateDraft]
  );

  const syncStateToSupabase = useCallback(
    async (nextState) => {
      if (!isSupabaseConfigured || !supabase) return;
      const res = await upsertLeaderboardStateInDB({
        gameNumber: nextState.released.gameNumber,
        games: nextState.games,
        top3DurationSec: nextState.top3DurationSec,
        releasedAt: nextState.released.releasedAt,
        lastRelease: nextState.lastRelease,
        spotlightTrigger: nextState.spotlightTrigger,
        gameBannerTrigger: nextState.gameBannerTrigger,
      });
      if (!res.ok) {
        showToast(`Supabase state sync failed: ${res.error}`, { type: 'error', durationMs: 6000 });
      }
    },
    [showToast]
  );

  const addGame = useCallback(
    async (rawName) => {
      const name = String(rawName || '').trim();
      if (!name) return { ok: false, error: 'Enter a game name first.' };

      const cur = stateRef.current;
      if (cur.games.some((game) => game.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        return { ok: false, error: 'A game with that name already exists.' };
      }

      const games = [...cur.games, { number: cur.games.length + 1, name }];
      const next = {
        ...cur,
        games: normalizeGames(games),
        draft: { ...cur.draft, gameNumber: games.length },
      };
      persistLocal(next, 'state');
      commitAndEmit('state', next);
      await syncStateToSupabase(next);
      return { ok: true, game: next.games[next.games.length - 1] };
    },
    [commitAndEmit, persistLocal, syncStateToSupabase]
  );

  const deleteGame = useCallback(
    async (gameNumber) => {
      const cur = stateRef.current;
      const targetNum = Number(gameNumber);
      const remaining = cur.games.filter((g) => g.number !== targetNum);
      if (remaining.length === cur.games.length) {
        return { ok: false, error: 'Game not found.' };
      }

      const nextGames = normalizeGames(remaining);
      const next = {
        ...cur,
        games: nextGames,
        released: {
          ...cur.released,
          gameNumber: normalizeGameNumber(cur.released.gameNumber, nextGames),
        },
        draft: {
          ...cur.draft,
          gameNumber: normalizeGameNumber(cur.draft.gameNumber, nextGames),
        },
      };
      persistLocal(next, 'state');
      commitAndEmit('state', next);
      await syncStateToSupabase(next);
      return { ok: true };
    },
    [commitAndEmit, persistLocal, syncStateToSupabase]
  );

  const releaseScores = useCallback(
    (payload = {}) => {
      const cur = stateRef.current;
      const previousStandings = computeRankedTeams(cur.released.teams).map((t) => ({
        id: t.id,
        name: t.name,
        total: t.displayScore,
      }));
      const gameNumber = normalizeGameNumber(payload.gameNumber ?? cur.draft.gameNumber, cur.games);
      const draftTeams = normalizeTeams(payload.teams ?? cur.draft.teams);
      const releasedAt = new Date().toISOString();
      const next = {
        ...cur,
        top3DurationSec: payload.top3DurationSec ?? cur.top3DurationSec,
        released: {
          gameNumber,
          teams: normalizeTeams(draftTeams),
          releasedAt,
        },
        draft: {
          gameNumber,
          teams: normalizeTeams(draftTeams),
        },
        lastRelease: {
          id: `rel-${Date.now()}`,
          gameNumber,
          releasedAt,
          previousStandings,
        },
      };
      persistLocal(next, 'release');
      commitAndEmit('release', next);

      // Sync released teams first, then state so Realtime clients fetch updated teams
      if (isSupabaseConfigured && supabase) {
        syncAllTeamsToDB(draftTeams).then((res) => {
          if (!res.ok) {
            showToast(`Supabase teams sync failed: ${res.error}`, { type: 'error', durationMs: 6000 });
          }
          syncStateToSupabase(next);
        });
      }

      return next;
    },
    [commitAndEmit, persistLocal, showToast, syncStateToSupabase]
  );

  const discardDraft = useCallback(async () => {
    const cur = stateRef.current;
    const next = {
      ...cur,
      draft: {
        gameNumber: cur.released.gameNumber,
        teams: normalizeTeams(cur.released.teams),
      },
    };
    persistLocal(next, 'draft');
    commitAndEmit('draft', next);
    return next;
  }, [commitAndEmit, persistLocal]);

  const triggerSpotlight = useCallback(
    async (gameNumber, durationSec) => {
      const cur = stateRef.current;
      const next = {
        ...cur,
        spotlightTrigger: {
          id: `spot-${Date.now()}`,
          gameNumber: normalizeGameNumber(gameNumber ?? cur.released.gameNumber, cur.games),
          durationSec: durationSec ?? cur.top3DurationSec,
          triggeredAt: new Date().toISOString(),
        },
      };
      persistLocal(next, 'spotlight');
      commitAndEmit('spotlight', next);
      syncStateToSupabase(next);
      return next;
    },
    [commitAndEmit, persistLocal, syncStateToSupabase]
  );

  const announceGame = useCallback(
    async (gameNumber, durationSec = 5) => {
      const cur = stateRef.current;
      const targetGame = normalizeGameNumber(gameNumber ?? cur.draft.gameNumber, cur.games);
      const next = {
        ...cur,
        released: {
          ...cur.released,
          gameNumber: targetGame,
        },
        draft: {
          ...cur.draft,
          gameNumber: targetGame,
        },
        gameBannerTrigger: {
          id: `game-${Date.now()}`,
          gameNumber: targetGame,
          durationSec,
          triggeredAt: new Date().toISOString(),
        },
      };
      persistLocal(next, 'game_banner');
      commitAndEmit('game_banner', next);
      syncStateToSupabase(next);
      return next;
    },
    [commitAndEmit, persistLocal, syncStateToSupabase]
  );

  const resetDemo = useCallback(async () => {
    const initial = {
      ...createInitialState(),
      games: stateRef.current.games,
    };
    persistLocal(initial, 'state');
    commitAndEmit('state', initial);

    if (isSupabaseConfigured && supabase) {
      const res = await deleteAllTeamsFromDB();
      if (!res.ok) {
        showToast(`Supabase reset failed: ${res.error}`, { type: 'error', durationMs: 6000 });
      }
      await syncStateToSupabase(initial);
    }

    return initial;
  }, [commitAndEmit, persistLocal, showToast, syncStateToSupabase]);

  const value = useMemo(
    () => ({
      state,
      setState,
      ready,
      authReady,
      isAuthenticated,
      authUser,
      passwordRecovery,
      setPasswordRecovery,
      liveEvent,
      toasts,
      announcement,
      showToast,
      dismissToast,
      announcePolite,
      verifyAuth,
      login,
      logout,
      requestPasswordReset,
      updatePassword,
      updateDraft,
      addGame,
      deleteGame,
      setDraftTeamScore,
      releaseScores,
      discardDraft,
      triggerSpotlight,
      announceGame,
      resetDemo,
    }),
    [
      state,
      ready,
      authReady,
      isAuthenticated,
      authUser,
      passwordRecovery,
      liveEvent,
      toasts,
      announcement,
      showToast,
      dismissToast,
      announcePolite,
      verifyAuth,
      login,
      logout,
      requestPasswordReset,
      updatePassword,
      updateDraft,
      addGame,
      deleteGame,
      setDraftTeamScore,
      releaseScores,
      discardDraft,
      triggerSpotlight,
      announceGame,
      resetDemo,
    ]
  );

  return <LeaderboardContext.Provider value={value}>{children}</LeaderboardContext.Provider>;
}

export function useLeaderboard() {
  const ctx = useContext(LeaderboardContext);
  if (!ctx) throw new Error('useLeaderboard must be used inside LeaderboardProvider');
  return ctx;
}
