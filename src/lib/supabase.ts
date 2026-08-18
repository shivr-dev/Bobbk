import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Default Supabase project credentials (provided / configurable via environment)
export const DEFAULT_SUPABASE_URL =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_URL) ||
  'https://gdwyylrxrpwgdmhfvebr.supabase.co';

export const DEFAULT_SUPABASE_ANON_KEY =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SUPABASE_ANON_KEY) ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdkd3l5bHJ4cnB3Z2RtaGZ2ZWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3NjAzODUsImV4cCI6MjEwMjMzNjM4NX0.6RY6bsEOMHWRgzzCm_RYjlb-GTSJfyFE8wa2ENETUcQ';

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(
  customUrl?: string,
  customKey?: string
): SupabaseClient {
  const url = customUrl || DEFAULT_SUPABASE_URL;
  const key = customKey || DEFAULT_SUPABASE_ANON_KEY;

  if (!clientInstance || customUrl || customKey) {
    clientInstance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return clientInstance;
}

export async function testSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.from('exam_configs').select('count', { count: 'exact', head: true });
    if (error) {
      return {
        success: false,
        message: `Supabase Table check warning: ${error.message} (Please run the SQL Schema in Supabase SQL editor)`,
      };
    }
    return {
      success: true,
      message: 'Supabase Cloud Database Connected Successfully! Tables are live and synced.',
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Failed to connect: ${err.message}`,
    };
  }
}

// SQL Schema for Supabase Setup
export const SUPABASE_SQL_SCHEMA = `-- Boobk Standardized Testing System - Supabase Schema
-- Run this in your Supabase SQL Editor to enable complete cloud database storage

-- 1. Students / Candidates Table
CREATE TABLE IF NOT EXISTS public.students (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    role TEXT DEFAULT 'student',
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    total_exams_taken INTEGER DEFAULT 0,
    avg_score INTEGER DEFAULT 0,
    target_score INTEGER DEFAULT 1500,
    target_institution TEXT DEFAULT 'Stanford University',
    status TEXT DEFAULT 'active'
);

-- 2. Exam Configurations Table
CREATE TABLE IF NOT EXISTS public.exam_configs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    duration_minutes INTEGER DEFAULT 45,
    total_questions INTEGER DEFAULT 10,
    include_essay BOOLEAN DEFAULT TRUE,
    linear_navigation BOOLEAN DEFAULT FALSE,
    initial_difficulty INTEGER DEFAULT 2,
    ai_freedom_level INTEGER DEFAULT 3,
    proctor_room_code TEXT DEFAULT 'Aw2z',
    allowed_types JSONB DEFAULT '[]'::jsonb,
    base_prompt TEXT,
    style_preset TEXT DEFAULT 'official_sat',
    style_custom_constraint TEXT,
    essay_prompt_instruction TEXT,
    essay_grading_rubric TEXT,
    honor_agreement_text TEXT,
    ai_model TEXT,
    status TEXT DEFAULT 'published',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Exam Sessions Table
CREATE TABLE IF NOT EXISTS public.exam_sessions (
    id TEXT PRIMARY KEY,
    exam_id TEXT,
    student_id TEXT,
    student_username TEXT,
    student_name TEXT,
    exam_title TEXT,
    start_time TIMESTAMPTZ DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    status TEXT DEFAULT 'in_progress',
    questions JSONB DEFAULT '[]'::jsonb,
    answers JSONB DEFAULT '{}'::jsonb,
    final_score JSONB,
    essay_submission JSONB,
    anti_cheat_logs JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Individual Student Answers Table
CREATE TABLE IF NOT EXISTS public.student_answers (
    id TEXT PRIMARY KEY,
    session_id TEXT REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    student_id TEXT,
    student_answer TEXT,
    is_correct BOOLEAN DEFAULT FALSE,
    time_spent_seconds INTEGER DEFAULT 0,
    flagged BOOLEAN DEFAULT FALSE,
    eliminated_choices JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    answered_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Anti-Cheat Real-Time Security Logs Table
CREATE TABLE IF NOT EXISTS public.anti_cheat_logs (
    id TEXT PRIMARY KEY,
    session_id TEXT,
    student_id TEXT,
    event_type TEXT NOT NULL,
    details TEXT,
    risk_level TEXT DEFAULT 'medium',
    occurred_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. System Runtime Settings Table
CREATE TABLE IF NOT EXISTS public.app_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and Permissive Policies for CBT Examination Clients
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anti_cheat_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read/write with anon key for frictionless testing applet
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Students') THEN
        CREATE POLICY "Public Access Students" ON public.students FOR ALL USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Exam Configs') THEN
        CREATE POLICY "Public Access Exam Configs" ON public.exam_configs FOR ALL USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Exam Sessions') THEN
        CREATE POLICY "Public Access Exam Sessions" ON public.exam_sessions FOR ALL USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Student Answers') THEN
        CREATE POLICY "Public Access Student Answers" ON public.student_answers FOR ALL USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Anti-Cheat') THEN
        CREATE POLICY "Public Access Anti-Cheat" ON public.anti_cheat_logs FOR ALL USING (true) WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access App Settings') THEN
        CREATE POLICY "Public Access App Settings" ON public.app_settings FOR ALL USING (true) WITH CHECK (true);
    END IF;
END
$$;
`;
