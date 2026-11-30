/**
 * Supabase <-> Leaderboard sync helpers.
 *
 * - `teams` stores the released team list & scores.
 * - `leaderboard_state` ('main' row) stores the active game number,
 *   Top 3 duration, and live triggers (lastRelease, spotlightTrigger, gameBannerTrigger)
 *   so public screens on any device stay synced in real time.
 */
import { isSupabaseConfigured, supabase } from './supabase.js';

const STATE_ROW_ID = 'main';

// ── Reads ──────────────────────────────────────────────────────────────────

/** Fetch all released teams from Supabase, sorted by score descending. */
export async function fetchTeamsFromDB() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('teams')
    .select('id, name, score')
    .order('score', { ascending: false });
  if (error) {
    console.warn('[supabaseSync] fetchTeams error:', error.message);
    return null;
  }
  return data;
}

/** Fetch the shared leaderboard_state ('main') row from Supabase. */
export async function fetchLeaderboardStateFromDB() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('leaderboard_state')
    .select('id, game_number, games, top3_duration_sec, released_at, last_release, spotlight_trigger, game_banner_trigger')
    .eq('id', STATE_ROW_ID)
    .maybeSingle();
  if (error) {
    console.warn('[supabaseSync] fetchLeaderboardState error:', error.message);
    return null;
  }
  return data;
}

// ── Writes ─────────────────────────────────────────────────────────────────

/** Upsert many teams at once. */
export async function upsertTeamsInDB(teams) {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase not configured.' };
  if (!teams || teams.length === 0) return { ok: true };
  const rows = teams.map((t) => ({
    id: t.id,
    name: t.name,
    score: Math.max(0, Math.round(Number(t.score ?? 0))),
  }));
  const { error } = await supabase.from('teams').upsert(rows, { onConflict: 'id' });
  if (error) {
    console.warn('[supabaseSync] upsertTeams error:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/** Delete all teams (used by resetDemo). */
export async function deleteAllTeamsFromDB() {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Supabase not configured.' };
  const { error } = await supabase.from('teams').delete().neq('id', '');
  if (error) {
    console.warn('[supabaseSync] deleteAllTeams error:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/** Sync the full released team list: upsert current teams + delete stale ones. */
export async function syncAllTeamsToDB(teams) {
  if (!isSupabaseConfigured || !supabase || !teams) {
    return { ok: false, error: 'Supabase not configured.' };
  }

  const upsertRes = await upsertTeamsInDB(teams);
  if (!upsertRes.ok) return upsertRes;

  const currentIds = new Set(teams.map((t) => t.id));
  const existing = await fetchTeamsFromDB();
  if (existing) {
    const staleIds = existing.filter((t) => !currentIds.has(t.id)).map((t) => t.id);
    if (staleIds.length > 0) {
      const { error } = await supabase.from('teams').delete().in('id', staleIds);
      if (error) {
        console.warn('[supabaseSync] cleanup stale teams error:', error.message);
        return { ok: false, error: error.message };
      }
    }
  }
  return { ok: true };
}

/** Upsert the shared leaderboard_state ('main') row in Supabase. */
export async function upsertLeaderboardStateInDB({
  gameNumber,
  games,
  top3DurationSec,
  releasedAt,
  lastRelease,
  spotlightTrigger,
  gameBannerTrigger,
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase not configured.' };
  }
  const payload = {
    id: STATE_ROW_ID,
    game_number: Number(gameNumber || 1),
    games: Array.isArray(games) ? games : [],
    top3_duration_sec: Number(top3DurationSec || 4),
    released_at: releasedAt || new Date().toISOString(),
    last_release: lastRelease ?? null,
    spotlight_trigger: spotlightTrigger ?? null,
    game_banner_trigger: gameBannerTrigger ?? null,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase
    .from('leaderboard_state')
    .upsert(payload, { onConflict: 'id' });
  if (error) {
    console.warn('[supabaseSync] upsertLeaderboardState error:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

// ── Realtime Subscription ──────────────────────────────────────────────────

/**
 * Subscribe to cross-device changes on `teams` and `leaderboard_state`.
 * Returns an unsubscribe function.
 */
export function subscribeToLeaderboardRealtime({ onTeamsChange, onStateChange }) {
  if (!isSupabaseConfigured || !supabase) return () => {};

  const channel = supabase
    .channel('uptime-ultimatum-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'teams' },
      () => {
        onTeamsChange?.();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'leaderboard_state', filter: `id=eq.${STATE_ROW_ID}` },
      (payload) => {
        if (payload?.new) {
          onStateChange?.(payload.new);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
