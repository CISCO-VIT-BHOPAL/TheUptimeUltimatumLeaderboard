import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialState, TOTAL_GAMES } from '../data/constants.jsx';
import {
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
  supabase,
  supabaseKey,
  supabaseUrl,
} from '../lib/supabase.js';
import {
  upsertTeamInDB,
  upsertTeamsInDB,
  deleteTeamFromDB,
  deleteAllTeamsFromDB,
  syncAllTeamsToDB,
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

function normalizeState(raw) {
  const fresh = createInitialState();
  if (!raw || !raw.released || !raw.draft) return fresh;
  return {
    version: 4,
    top3DurationSec: [3, 4, 5].includes(Number(raw.top3DurationSec)) ? Number(raw.top3DurationSec) : 4,
    released: {
      gameNumber: Math.min(TOTAL_GAMES, Math.max(1, Number(raw.released.gameNumber || 1))),
      teams: normalizeTeams(raw.released.teams),
      releasedAt: raw.released.releasedAt || new Date().toISOString(),
    },
    draft: {
      gameNumber: Math.min(TOTAL_GAMES, Math.max(1, Number(raw.draft.gameNumber || 1))),
      teams: normalizeTeams(raw.draft.teams),
    },
    lastRelease: raw.lastRelease || null,
    spotlightTrigger: raw.spotlightTrigger || null,
    gameBannerTrigger: raw.gameBannerTrigger || null,
  };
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

    if (isSupabaseConfigured && supabase) {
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
          ? Math.min(TOTAL_GAMES, Math.max(1, Number(patch.gameNumber)))
          : prev.draft.gameNumber;
      const prevTeams = prev.draft.teams;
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
      persistLocal(nextState, 'draft');

      // ── Supabase sync: detect what changed and push to DB ──
      if (patch.teams) {
        const prevIds = new Set(prevTeams.map((t) => t.id));
        const nextIds = new Set(nextTeams.map((t) => t.id));
        const prevMap = new Map(prevTeams.map((t) => [t.id, t]));

        // Upsert new or changed teams
        for (const t of nextTeams) {
          const old = prevMap.get(t.id);
          if (!old || old.name !== t.name || getTeamScore(old) !== getTeamScore(t)) {
            upsertTeamInDB(t);
          }
        }

        // Delete removed teams
        for (const id of prevIds) {
          if (!nextIds.has(id)) {
            deleteTeamFromDB(id);
          }
        }
      }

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

  const releaseScores = useCallback(
    (payload = {}) => {
      const cur = stateRef.current;
      const previousStandings = computeRankedTeams(cur.released.teams).map((t) => ({
        id: t.id,
        name: t.name,
        total: t.displayScore,
      }));
      const gameNumber = Math.min(
        TOTAL_GAMES,
        Math.max(1, Number(payload.gameNumber ?? cur.draft.gameNumber))
      );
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

      // ── Sync released teams to Supabase ──
      syncAllTeamsToDB(draftTeams);

      return next;
    },
    [commitAndEmit, persistLocal]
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
          gameNumber: gameNumber ?? cur.released.gameNumber,
          durationSec: durationSec ?? cur.top3DurationSec,
          triggeredAt: new Date().toISOString(),
        },
      };
      persistLocal(next, 'spotlight');
      commitAndEmit('spotlight', next);
      return next;
    },
    [commitAndEmit, persistLocal]
  );

  const announceGame = useCallback(
    async (gameNumber, durationSec = 3) => {
      const cur = stateRef.current;
      const targetGame = Math.min(TOTAL_GAMES, Math.max(1, Number(gameNumber ?? cur.draft.gameNumber)));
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
      return next;
    },
    [commitAndEmit, persistLocal]
  );

  const resetDemo = useCallback(async () => {
    const initial = createInitialState();
    persistLocal(initial, 'state');
    commitAndEmit('state', initial);

    // ── Clear all teams from Supabase ──
    deleteAllTeamsFromDB();

    return initial;
  }, [commitAndEmit, persistLocal]);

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
