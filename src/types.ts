export type DifficultyLevel = 1 | 2 | 3 | 4; // 1: Easy, 2: Medium, 3: Hard, 4: Advanced

export type QuestionType =
  // Core Standardized Question Formats
  | 'single_choice'
  | 'multiple_choice'
  | 'multiple_select'
  | 'true_false'
  | 'fill_blank'
  | 'calculation'
  | 'ordering'
  | 'matching'
  | 'code_analysis'
  | 'hotspot'
  | 'cloze'
  | 'open_short_answer'
  | 'essay'
  // Legacy / Specialized Type Aliases for Backward Compatibility
  | 'reading_main_idea'
  | 'reading_detail'
  | 'reading_inference'
  | 'reading_command_evidence'
  | 'reading_command_evidence_text'
  | 'reading_command_evidence_data'
  | 'reading_vocab'
  | 'reading_rhetoric'
  | 'reading_text_structure'
  | 'reading_cross_text'
  | 'reading_transitions'
  | 'writing_transitions'
  | 'writing_rhetoric_synthesis'
  | 'writing_conventions_boundaries'
  | 'writing_conventions_agreement'
  | 'writing_conventions_modifiers'
  | 'reading_grammar'
  | 'math_algebra'
  | 'math_advanced'
  | 'math_single'
  | 'math_function_analysis'
  | 'math_problem_solving'
  | 'math_word_problem'
  | 'math_statistics'
  | 'math_geometry'
  | 'math_trig'
  | 'math_geometry_trig'
  | 'math_multi'
  | 'math_grid'
  | 'essay_independent'
  | 'essay_integrated';

export interface Choice {
  label: 'A' | 'B' | 'C' | 'D' | string;
  text: string;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface OrderingItem {
  id: string;
  text: string;
}

export interface DataChartInfo {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  caption?: string;
}

export interface Question {
  id: string;
  sessionId: string;
  index: number;
  type: QuestionType;
  difficulty: DifficultyLevel;
  domain: 'reading_writing' | 'math' | 'essay' | 'general';
  passage?: string;
  prompt: string;
  choices?: Choice[];
  matchingPairs?: MatchingPair[];
  orderingItems?: OrderingItem[];
  hotspotEvidence?: string[];
  correctAnswer: string | string[] | Record<string, string>; // e.g. "B" or ["A","C"] or "12.5"
  explanation: string;
  generatedAt: string;
  // Rich question assets
  dataChart?: DataChartInfo;
  bulletNotes?: string[];
  targetWord?: string;
  figureDescription?: string;
  subCategory?: string;
}

export interface StudentAnswer {
  questionId: string;
  studentAnswer: string | string[] | Record<string, string>;
  isCorrect?: boolean;
  timeSpentSeconds: number;
  flagged: boolean;
  notes?: string;
  eliminatedChoices?: string[];
}

export interface EssayRubricScore {
  scoreReading: number; // 1 - 8
  scoreAnalysis: number; // 1 - 8
  scoreWriting: number; // 1 - 8
  totalScore: number; // 3 - 24
  strengths: string[];
  weaknesses: string[];
  suggestions: string;
  detailedFeedback?: string;
  humanAdjustedScore?: number;
  humanFeedback?: string;
  gradedAt: string;
}

export interface EssaySubmission {
  essayTopic: string;
  readingMaterial?: string;
  studentEssay: string;
  wordCount: number;
  rubric?: EssayRubricScore;
}

export interface AntiCheatLog {
  id: string;
  timestamp: string;
  type: 'tab_switch' | 'copy_attempt' | 'window_blur' | 'fast_submit' | 'devtools_attempt' | 'screen_resize';
  details: string;
  riskLevel: 'low' | 'medium' | 'high';
  studentId?: string;
  sessionId?: string;
}

export interface DifficultyStep {
  index: number;
  difficulty: DifficultyLevel;
  isCorrect: boolean;
  questionType: QuestionType;
}

export interface FinalScoreReport {
  rawCorrect: number;
  totalObjective: number;
  accuracyPct: number;
  scaledScore: number; // 400 - 1600 scale calculation
  readingWritingScore: number; // 200 - 800
  mathScore: number; // 200 - 800
  difficultyTrajectory: DifficultyStep[];
  timeTakenMinutes: number;
  strengths?: string[];
  weaknesses?: string[];
  aiFeedback?: string;
  percentile?: number;
  verificationCode?: string;
  testCenterId?: string;
  candidateName?: string;
  candidateId?: string;
}

export type SessionStatus = 'in_progress' | 'completed' | 'terminated';

export interface ExamSession {
  id: string;
  examId: string;
  examCode: string;
  examTitle: string;
  studentId: string;
  studentUsername: string;
  studentName: string;
  startTime: string;
  endTime?: string;
  status: SessionStatus;
  currentIndex: number;
  currentDifficulty: DifficultyLevel;
  questions: Question[];
  answers: Record<string, StudentAnswer>;
  essaySubmission?: EssaySubmission;
  essay?: EssaySubmission;
  finalScore?: FinalScoreReport;
  score?: FinalScoreReport;
  scoreSummary?: FinalScoreReport;
  antiCheatLogs: AntiCheatLog[];
  timeRemainingSeconds: number;
  referenceSheetContent?: string;
  verificationCode?: string;
  honorSignedAt?: string;
  biometricStatus?: 'verified' | 'skipped' | 'flagged';
  proctorToken?: string;
}

export interface Student {
  id: string;
  username: string;
  name: string;
  passwordHash?: string;
  plainPassword?: string; // For administrative viewing if required
  email?: string;
  status: 'active' | 'disabled';
  createdAt: string;
  totalExamsTaken: number;
  avgScore?: number;
}

export type AIFreedomLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface ExamConfig {
  id: string;
  code: string; // e.g. "S1", "S2", "S3", "M1"
  title: string;
  description: string;
  durationMinutes: number; // 0 = Untimed / No time limit
  totalQuestions: number; // Number of adaptive objective questions before essay
  includeEssay: boolean;
  essayCount?: number; // Number of essay sections (1-3 for L7-L10)
  scoringSystem?: 'sat_1600' | 'det_160' | 'ielts_9' | 'toefl_120' | 'percentage_100' | 'custom_rubric';
  initialDifficulty: DifficultyLevel;
  allowedTypes: QuestionType[];
  basePrompt: string;
  aiFreedomLevel?: AIFreedomLevel; // L1 to L10
  proctorRoomCode?: string; // Random 4-5 char code (e.g. "Aw2z")
  stylePreset: 'official_ptw' | 'official_sat' | 'academic_rigorous' | 'creative_fun' | 'stem_focus' | 'custom';
  styleCustomConstraint?: string;
  essayPromptInstruction: string;
  essayGradingRubric: string; // strict, standard, lenient, or custom
  aiModel: string; // e.g. '@cf/qwen/qwen3-30b-a3b-fp8'
  referenceSheetContent?: string;
  honorAgreementText?: string; // Customizable Test Integrity Agreement
  dynamicNotice?: string; // Adaptive exam instructions & warnings
  linearNavigation?: boolean; // Default true: Forward-only, no going back or jumping
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface UserAuth {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'student';
  token: string;
  plainPassword?: string;
}

export interface SystemConfig {
  cfAccountId: string;
  cfApiToken: string;
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  primaryModel: string;
  fallbackModel: string;
}
