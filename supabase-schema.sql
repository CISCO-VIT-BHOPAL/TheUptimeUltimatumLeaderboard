-- ============================================================
-- Uptime Ultimatum – Supabase SQL Schema
-- Run this ENTIRE script in the Supabase SQL Editor (once).
-- ============================================================

-- 1. Teams table
CREATE TABLE IF NOT EXISTS public.teams (
  id     TEXT PRIMARY KEY,
  name   TEXT NOT NULL,
  score  INTEGER NOT NULL DEFAULT 0
);

-- 2. Admins table (safe to re-run if it already exists)
CREATE TABLE IF NOT EXISTS public.admins (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);

-- 3. Row-Level Security

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teams are publicly readable"
  ON public.teams FOR SELECT USING (true);

CREATE POLICY "Admins can insert teams"
  ON public.teams FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

CREATE POLICY "Admins can update teams"
  ON public.teams FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

CREATE POLICY "Admins can delete teams"
  ON public.teams FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid()));

-- 4. Grants

GRANT SELECT ON public.teams TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT SELECT ON public.admins TO authenticated;
