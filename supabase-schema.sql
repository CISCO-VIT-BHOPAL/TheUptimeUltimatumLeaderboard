-- ============================================================
-- Uptime Ultimatum – Supabase SQL Schema
-- Run this ENTIRE script in the Supabase SQL Editor (once).
-- Safe to re-run on an existing database.
-- ============================================================

-- 1. Teams table (stores the RELEASED leaderboard teams & scores)
CREATE TABLE IF NOT EXISTS public.teams (
  id     TEXT PRIMARY KEY,
  name   TEXT NOT NULL,
  score  INTEGER NOT NULL DEFAULT 0
);

-- 2. Leaderboard state table (stores active game, live triggers & release metadata)
CREATE TABLE IF NOT EXISTS public.leaderboard_state (
  id                  TEXT PRIMARY KEY DEFAULT 'main',
  game_number         INTEGER NOT NULL DEFAULT 1,
  games               JSONB NOT NULL DEFAULT '[]'::jsonb,
  top3_duration_sec   INTEGER NOT NULL DEFAULT 4,
  released_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_release        JSONB,
  spotlight_trigger   JSONB,
  game_banner_trigger JSONB,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add the game catalog to existing installations without replacing saved scores.
ALTER TABLE public.leaderboard_state
  ADD COLUMN IF NOT EXISTS games JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Seed default 'main' row if not present
INSERT INTO public.leaderboard_state (id, game_number, top3_duration_sec)
VALUES ('main', 1, 4)
ON CONFLICT (id) DO NOTHING;

-- 3. Admins table
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 4. Row-Level Security
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read own row" ON public.admins;
CREATE POLICY "Admins can read own row"
  ON public.admins FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Teams are publicly readable" ON public.teams;
CREATE POLICY "Teams are publicly readable"
  ON public.teams FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can insert teams" ON public.teams;
CREATE POLICY "Admins can insert teams"
  ON public.teams FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins can update teams" ON public.teams;
CREATE POLICY "Admins can update teams"
  ON public.teams FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins can delete teams" ON public.teams;
CREATE POLICY "Admins can delete teams"
  ON public.teams FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Leaderboard state is publicly readable" ON public.leaderboard_state;
CREATE POLICY "Leaderboard state is publicly readable"
  ON public.leaderboard_state FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins can insert leaderboard state" ON public.leaderboard_state;
CREATE POLICY "Admins can insert leaderboard state"
  ON public.leaderboard_state FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Admins can update leaderboard state" ON public.leaderboard_state;
CREATE POLICY "Admins can update leaderboard state"
  ON public.leaderboard_state FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- 5. Grants
GRANT SELECT ON public.teams TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT SELECT ON public.leaderboard_state TO anon, authenticated;
GRANT INSERT, UPDATE ON public.leaderboard_state TO authenticated;
REVOKE ALL ON public.admins FROM anon;
GRANT SELECT ON public.admins TO authenticated;

-- 6. Enable Realtime for cross-device live updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'teams'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.teams;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'leaderboard_state'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.leaderboard_state;
  END IF;
END $$;
