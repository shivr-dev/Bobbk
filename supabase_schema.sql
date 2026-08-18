-- =========================================================================
-- Digital SAT AI Adaptive Exam System - Supabase PostgreSQL Schema
-- Tables: students, exam_configs, exam_sessions, generated_questions, student_answers, anti_cheat_logs
-- =========================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Students Table (学员表)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    plain_password VARCHAR(255),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Exam Configs Table (考试配置表 - S1, S2, S3...)
CREATE TABLE IF NOT EXISTS public.exam_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL, -- S1, S2, S3, etc.
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration_minutes INTEGER DEFAULT 64,
    total_questions INTEGER DEFAULT 12,
    include_essay BOOLEAN DEFAULT TRUE,
    initial_difficulty INTEGER DEFAULT 2 CHECK (initial_difficulty BETWEEN 1 AND 4),
    allowed_types JSONB NOT NULL DEFAULT '["reading_main_idea","reading_detail","reading_vocab","reading_grammar","math_single","math_grid","essay_independent"]'::jsonb,
    base_prompt TEXT NOT NULL,
    style_preset VARCHAR(50) DEFAULT 'official_sat',
    style_custom_constraint TEXT,
    essay_prompt_instruction TEXT,
    essay_grading_rubric TEXT,
    ai_model VARCHAR(100) DEFAULT '@cf/qwen/qwen2.5-7b-instruct-awq',
    status VARCHAR(20) DEFAULT 'published' CHECK (status IN ('published', 'draft')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Exam Sessions Table (考试会话表)
CREATE TABLE IF NOT EXISTS public.exam_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES public.exam_configs(id) ON DELETE CASCADE,
    exam_code VARCHAR(50) NOT NULL,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    student_username VARCHAR(100) NOT NULL,
    student_name VARCHAR(150) NOT NULL,
    status VARCHAR(30) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'terminated')),
    start_time TIMESTAMPTZ DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    current_index INTEGER DEFAULT 1,
    current_difficulty INTEGER DEFAULT 2,
    time_remaining_seconds INTEGER,
    raw_correct INTEGER DEFAULT 0,
    total_objective INTEGER DEFAULT 0,
    scaled_score INTEGER DEFAULT 0,
    reading_writing_score INTEGER DEFAULT 0,
    math_score INTEGER DEFAULT 0,
    essay_topic TEXT,
    essay_reading_material TEXT,
    student_essay TEXT,
    essay_word_count INTEGER DEFAULT 0,
    essay_score_reading INTEGER DEFAULT 0,
    essay_score_analysis INTEGER DEFAULT 0,
    essay_score_writing INTEGER DEFAULT 0,
    essay_total_score INTEGER DEFAULT 0,
    essay_strengths JSONB DEFAULT '[]'::jsonb,
    essay_weaknesses JSONB DEFAULT '[]'::jsonb,
    essay_suggestions TEXT,
    essay_human_adjusted_score INTEGER,
    essay_human_feedback TEXT,
    difficulty_trajectory JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. AI Generated Questions Table (AI生成题目表)
CREATE TABLE IF NOT EXISTS public.generated_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
    exam_id UUID REFERENCES public.exam_configs(id) ON DELETE CASCADE,
    index_number INTEGER NOT NULL,
    domain VARCHAR(50) NOT NULL, -- 'reading_writing', 'math', 'essay'
    type VARCHAR(50) NOT NULL,
    difficulty INTEGER NOT NULL CHECK (difficulty BETWEEN 1 AND 4),
    passage TEXT,
    prompt TEXT NOT NULL,
    choices JSONB, -- Array of {label, text}
    correct_answer TEXT NOT NULL, -- JSON string or single answer
    explanation TEXT,
    generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Student Answers Table (学员作答记录表)
CREATE TABLE IF NOT EXISTS public.student_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES public.generated_questions(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    student_answer TEXT,
    is_correct BOOLEAN DEFAULT FALSE,
    time_spent_seconds INTEGER DEFAULT 0,
    flagged BOOLEAN DEFAULT FALSE,
    eliminated_choices JSONB DEFAULT '[]'::jsonb,
    notes TEXT,
    answered_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Anti-Cheat Risk Logs Table (反作弊风控记录表)
CREATE TABLE IF NOT EXISTS public.anti_cheat_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.exam_sessions(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.students(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL, -- 'tab_switch', 'copy_attempt', 'window_blur', 'fast_submit', 'devtools_attempt'
    details TEXT,
    risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
    occurred_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_sessions_student ON public.exam_sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_exam ON public.exam_sessions(exam_id);
CREATE INDEX IF NOT EXISTS idx_questions_session ON public.generated_questions(session_id);
CREATE INDEX IF NOT EXISTS idx_answers_session ON public.student_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_anticheat_session ON public.anti_cheat_logs(session_id);

-- Enable RLS
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anti_cheat_logs ENABLE ROW LEVEL SECURITY;

-- Allow Service Role / Public policies for API Gateway
CREATE POLICY "Allow public read of published exams" ON public.exam_configs FOR SELECT USING (status = 'published');
CREATE POLICY "Allow full access for service role" ON public.exam_configs FOR ALL USING (true);
CREATE POLICY "Allow full access for sessions" ON public.exam_sessions FOR ALL USING (true);
CREATE POLICY "Allow full access for questions" ON public.generated_questions FOR ALL USING (true);
CREATE POLICY "Allow full access for answers" ON public.student_answers FOR ALL USING (true);
CREATE POLICY "Allow full access for students" ON public.students FOR ALL USING (true);
CREATE POLICY "Allow full access for anticheat" ON public.anti_cheat_logs FOR ALL USING (true);

-- Initial Seed Data: Sample Students & S1/S2/S3 Exam Sets
INSERT INTO public.students (username, password_hash, plain_password, name, email, status)
VALUES 
('sat_candidate_01', '123456', '123456', 'Alex Zhang', 'alex.zhang@example.com', 'active'),
('sat_candidate_02', '123456', '123456', 'Sarah Chen', 'sarah.chen@example.com', 'active'),
('sat_candidate_03', '123456', '123456', 'David Miller', 'david.m@example.com', 'active')
ON CONFLICT (username) DO NOTHING;

INSERT INTO public.exam_configs (code, title, description, duration_minutes, total_questions, include_essay, initial_difficulty, allowed_types, base_prompt, style_preset, essay_prompt_instruction, essay_grading_rubric, ai_model)
VALUES 
(
  'S1',
  'Digital SAT Official Adaptive Full Mock (S1)',
  'Authentic College Board Digital SAT simulation featuring adaptive Reading & Writing, Math single choice & Grid-In, and AI Essay assessment.',
  60,
  10,
  true,
  2,
  '["reading_main_idea","reading_detail","reading_vocab","reading_grammar","reading_inference","math_single","math_grid","essay_integrated"]'::jsonb,
  'You are an authoritative College Board Digital SAT test designer. Generate authentic SAT questions following official digital SAT blueprints. Ensure all options are plausible with one unequivocal correct answer.',
  'official_sat',
  'Generate an integrated SAT essay prompt with a short analytical passage (approx 200 words) presenting an argument on technology, ethics, or society, prompting the student to analyze how the author builds the argument.',
  'Score strictly according to the Official SAT Essay 3-dimension 8-point rubric: Reading (1-8), Analysis (1-8), Writing (1-8). Provide detailed constructive feedback.',
  '@cf/qwen/qwen2.5-7b-instruct-awq'
),
(
  'S2',
  'SAT STEM & Advanced Math Accelerator (S2)',
  'High-yield mathematical reasoning test focusing on Algebra, Advanced Math, Problem Solving & Data Analysis, and Grid-in numerical inputs.',
  45,
  8,
  false,
  3,
  '["math_single","math_multi","math_grid"]'::jsonb,
  'Generate rigorous SAT Math questions testing deep algebraic manipulation, geometry, trigonometry, and statistical models. Provide step-by-step mathematical reasoning in explanations.',
  'stem_focus',
  '',
  '',
  '@cf/qwen/qwen2.5-7b-instruct-awq'
),
(
  'S3',
  'SAT Critical Reading & Analytical Essay Master (S3)',
  'Specialized test focusing on rhetoric, vocabulary in context, cross-text synthesis, grammatical transitions, and independent analytical writing.',
  50,
  8,
  true,
  2,
  '["reading_main_idea","reading_detail","reading_vocab","reading_rhetoric","reading_transitions","reading_grammar","essay_independent"]'::jsonb,
  'Focus on humanities, social science passages, and formal rhetorical structures. Include concise passages (50-120 words) with nuanced vocabulary and structural precision.',
  'academic_rigorous',
  'Generate a thought-provoking independent SAT analytical essay prompt on whether individual creativity or collaborative structure drives breakthrough human achievements.',
  'Evaluate thesis clarity, evidence synthesis, and stylistic variety.',
  '@cf/qwen/qwen2.5-7b-instruct-awq'
)
ON CONFLICT (code) DO NOTHING;
