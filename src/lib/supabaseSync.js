/**
 * Supabase ↔ Teams sync helpers.
 *
 * Every write (insert / update / delete) is fire-and-forget:
 * it updates Supabase in the background and logs errors to the console
 * so the UI stays snappy and localStorage remains the primary state.
 */
import { isSupabaseConfigured, supabase } from './supabase.js';

// ── Reads ────────────────────────────────────────────────────────

/** Fetch all teams from Supabase, sorted by score descending. */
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
  return data; // Array<{ id, name, score }>
}

// ── Writes (fire-and-forget) ─────────────────────────────────────

/** Upsert a single team (insert or update). */
export async function upsertTeamInDB(team) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase
    .from('teams')
    .upsert(
      { id: team.id, name: team.name, score: team.score ?? 0 },
      { onConflict: 'id' }
    );
  if (error) {
    console.warn('[supabaseSync] upsertTeam error:', error.message);
  }
}

/** Upsert many teams at once (used by releaseScores). */
export async function upsertTeamsInDB(teams) {
  if (!isSupabaseConfigured || !supabase || !teams?.length) return;
  const rows = teams.map((t) => ({
    id: t.id,
    name: t.name,
    score: t.score ?? 0,
  }));
  const { error } = await supabase
    .from('teams')
    .upsert(rows, { onConflict: 'id' });
  if (error) {
    console.warn('[supabaseSync] upsertTeams error:', error.message);
  }
}

/** Delete a team by id. */
export async function deleteTeamFromDB(teamId) {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.from('teams').delete().eq('id', teamId);
  if (error) {
    console.warn('[supabaseSync] deleteTeam error:', error.message);
  }
}

/** Delete all teams (used by resetDemo). */
export async function deleteAllTeamsFromDB() {
  if (!isSupabaseConfigured || !supabase) return;
  // Delete every row — neq filters to match all rows
  const { error } = await supabase.from('teams').delete().neq('id', '');
  if (error) {
    console.warn('[supabaseSync] deleteAllTeams error:', error.message);
  }
}

/** Sync the full team list: upsert current teams + delete stale ones. */
export async function syncAllTeamsToDB(teams) {
  if (!isSupabaseConfigured || !supabase || !teams) return;

  // 1. Upsert all current teams
  await upsertTeamsInDB(teams);

  // 2. Delete teams in DB that are no longer in the local list
  const currentIds = new Set(teams.map((t) => t.id));
  const existing = await fetchTeamsFromDB();
  if (existing) {
    const staleIds = existing.filter((t) => !currentIds.has(t.id)).map((t) => t.id);
    if (staleIds.length > 0) {
      const { error } = await supabase.from('teams').delete().in('id', staleIds);
      if (error) {
        console.warn('[supabaseSync] cleanup stale teams error:', error.message);
      }
    }
  }
}
