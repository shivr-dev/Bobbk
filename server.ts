import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  Student,
  ExamConfig,
  ExamSession,
  Question,
  QuestionType,
  Choice,
  StudentAnswer,
  AntiCheatLog,
  DifficultyLevel,
} from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Random Proctor Room Code Generator (4-5 unpredictable alphanumeric characters, e.g. "Aw2z")
export function generateRandomRoomCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// --- HARDCODED DEFAULT CREDENTIALS (Requested by user) ---
const HARDCODED_CF_ACCOUNT_ID = '68ab52ee180f593d1f508aedba898452';
const HARDCODED_CF_API_TOKEN = 'cfut_G2BZc1oqF7ZpVsA5NcPzsdrauZcgGmfYSWcaEGLa10d68953';
const HARDCODED_SUPABASE_URL = 'https://gdwyylrxrpwgdmhfvebr.supabase.co';
const HARDCODED_SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdkd3l5bHJ4cnB3Z2RtaGZ2ZWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY3NjAzODUsImV4cCI6MjEwMjMzNjM4NX0.6RY6bsEOMHWRgzzCm_RYjlb-GTSJfyFE8wa2ENETUcQ';
const HARDCODED_PRIMARY_MODEL = '@cf/qwen/qwen3-30b-a3b-fp8';
const HARDCODED_FALLBACK_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

// Runtime configuration object
let runtimeConfig = {
  cfAccountId: process.env.CF_ACCOUNT_ID || HARDCODED_CF_ACCOUNT_ID,
  cfApiToken: process.env.CF_API_TOKEN || HARDCODED_CF_API_TOKEN,
  supabaseUrl: process.env.SUPABASE_URL || HARDCODED_SUPABASE_URL,
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || HARDCODED_SUPABASE_KEY,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  primaryModel: HARDCODED_PRIMARY_MODEL,
  fallbackModel: HARDCODED_FALLBACK_MODEL,
};

// Real-time AI Debug Logs ring buffer (keeps last 50 logs)
export interface AIDebugLogEntry {
  id: string;
  timestamp: string;
  provider: 'Cloudflare Workers AI' | 'Google Gemini' | 'Dynamic Fallback';
  model: string;
  endpoint?: string;
  status: 'SUCCESS' | 'FAILED' | 'HTTP_ERROR' | 'FALLBACK';
  statusCode?: number;
  durationMs: number;
  promptSnippet: string;
  responseSnippet?: string;
  rawResponse?: any;
  error?: string;
}

let aiDebugLogs: AIDebugLogEntry[] = [];

function recordAILog(entry: Omit<AIDebugLogEntry, 'id' | 'timestamp'>) {
  const logItem: AIDebugLogEntry = {
    id: 'ailog_' + Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  aiDebugLogs.unshift(logItem);
  if (aiDebugLogs.length > 50) aiDebugLogs.pop();
  return logItem;
}

// --- Local Disk Database Persistence Path ---
const DB_FILE_PATH = path.join(process.cwd(), 'data', 'database.json');

function ensureDataDir() {
  const dir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (e) {}
  }
}

// --- In-Memory & Local Database Sync ---
let students: Student[] = [
  {
    id: 'std_01',
    username: 'ptw_candidate_01',
    name: 'Alex Zhang',
    plainPassword: '123',
    email: 'alex.zhang@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    totalExamsTaken: 3,
    avgScore: 1420,
  },
  {
    id: 'std_02',
    username: 'ptw_candidate_02',
    name: 'Sarah Chen',
    plainPassword: '123',
    email: 'sarah.chen@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    totalExamsTaken: 2,
    avgScore: 1490,
  },
  {
    id: 'std_03',
    username: 'ptw_candidate_03',
    name: 'David Miller',
    plainPassword: '123',
    email: 'david.m@example.com',
    status: 'active',
    createdAt: new Date().toISOString(),
    totalExamsTaken: 1,
    avgScore: 1360,
  },
];

let examConfigs: ExamConfig[] = [
  {
    id: 'exam_s1',
    code: 'S1',
    title: 'Digital PTW Official Adaptive Full Mock (S1)',
    description:
      'Authentic Digital PTW simulation featuring adaptive Reading & Writing, Math single choice & Grid-In, and AI Essay assessment.',
    durationMinutes: 45,
    totalQuestions: 10,
    includeEssay: true,
    initialDifficulty: 2,
    aiFreedomLevel: 3,
    proctorRoomCode: 'Aw2z',
    allowedTypes: [
      'reading_main_idea',
      'reading_detail',
      'reading_vocab',
      'reading_grammar',
      'reading_inference',
      'math_single',
      'math_grid',
      'essay_integrated',
    ],
    basePrompt:
      'You are an authoritative College Board Digital PTW test designer. Generate authentic PTW questions following official digital PTW blueprints. Ensure all options are plausible with one unequivocal correct answer.',
    stylePreset: 'official_sat',
    styleCustomConstraint: 'Use formal academic tone and precise college-level vocabulary.',
    essayPromptInstruction:
      'Generate an integrated PTW essay prompt with a short analytical passage (approx 150-200 words) presenting an argument on science, technology, ethics, or society, prompting the student to analyze how the author builds the argument.',
    essayGradingRubric:
      'Score strictly according to the Official PTW Essay 3-dimension 8-point rubric: Reading (1-8), Analysis (1-8), Writing (1-8). Provide detailed constructive feedback.',
    aiModel: HARDCODED_PRIMARY_MODEL,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let sessions: Record<string, ExamSession> = {};
let antiCheatLogs: AntiCheatLog[] = [];

// Save to disk immediately on all mutations
function saveLocalDb() {
  try {
    ensureDataDir();
    const data = {
      students,
      examConfigs,
      sessions,
      antiCheatLogs,
      savedAt: new Date().toISOString(),
    };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.warn('[DB] Failed to save local database:', e);
  }
}

// Load from disk on boot
function loadLocalDb() {
  try {
    ensureDataDir();
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const data = JSON.parse(raw);
      if (Array.isArray(data.students) && data.students.length > 0) {
        students = data.students;
      }
      if (Array.isArray(data.examConfigs) && data.examConfigs.length > 0) {
        examConfigs = data.examConfigs;
      }
      if (data.sessions && typeof data.sessions === 'object') {
        sessions = data.sessions;
      }
      if (Array.isArray(data.antiCheatLogs)) {
        antiCheatLogs = data.antiCheatLogs;
      }
      console.log(`[DB] Successfully loaded local database. ${students.length} students, ${examConfigs.length} exams.`);
    }
  } catch (e) {
    console.warn('[DB] Could not load local database.json:', e);
  }
}

// Ensure all exams have valid proctor room code and aiFreedomLevel
function sanitizeExams() {
  for (const ex of examConfigs) {
    if (!ex.proctorRoomCode) {
      ex.proctorRoomCode = generateRandomRoomCode();
    }
    if (!ex.aiFreedomLevel) {
      ex.aiFreedomLevel = 3;
    }
  }
}

loadLocalDb();
sanitizeExams();
saveLocalDb();

// --- Robust JSON Parsing & Reasoning Stripping Utility ---
function tryParseJsonString(str: string): any {
  if (!str) return null;
  let cleaned = str.trim();

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {}

  // Remove trailing commas before } or ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  try {
    return JSON.parse(cleaned);
  } catch {}

  // Fix unescaped control chars / semicolons
  try {
    const fixed = cleaned.replace(/;\s*$/, '');
    return JSON.parse(fixed);
  } catch {}

  return null;
}

function extractBalancedJsonBlocks(text: string): string[] {
  const blocks: string[] = [];
  let depth = 0;
  let startIndex = -1;
  let inString = false;
  let isEscaped = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (inString) {
      if (isEscaped) {
        isEscaped = false;
      } else if (char === '\\') {
        isEscaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === '{') {
      if (depth === 0) {
        startIndex = i;
      }
      depth++;
    } else if (char === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && startIndex !== -1) {
          blocks.push(text.slice(startIndex, i + 1));
          startIndex = -1;
        }
      }
    }
  }

  return blocks;
}

function cleanAndParseJSON<T = any>(input: any): T {
  if (typeof input === 'object' && input !== null) {
    return input as T;
  }

  if (typeof input !== 'string') {
    throw new Error('Invalid input to cleanAndParseJSON: expected string or object');
  }

  let text = input.trim();

  // 1. Strip <think>...</think> tags and markdown reasoning labels
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // 2. Look for markdown json code blocks ```json ... ``` or ``` ... ```
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)\s*```/gi;
  let match: RegExpExecArray | null;
  const codeBlocks: string[] = [];
  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match[1] && match[1].trim()) {
      codeBlocks.push(match[1].trim());
    }
  }

  // Try parsing extracted markdown blocks first
  for (const block of codeBlocks) {
    const parsed = tryParseJsonString(block);
    if (parsed && typeof parsed === 'object') return parsed as T;
  }

  // 3. Scan the raw text for balanced JSON objects { ... }
  const candidateObjects = extractBalancedJsonBlocks(text);

  if (candidateObjects.length > 0) {
    let bestCandidate: any = null;
    let bestScore = -1;

    for (const rawCandidate of candidateObjects) {
      const parsed = tryParseJsonString(rawCandidate);
      if (parsed && typeof parsed === 'object') {
        let score = Object.keys(parsed).length;
        if (parsed.domain) score += 10;
        if (parsed.prompt) score += 10;
        if (parsed.choices) score += 10;
        if (parsed.correctAnswer) score += 10;
        if (parsed.topic) score += 10;
        if (parsed.scoreReading || parsed.totalScore) score += 10;
        if (parsed.tip) score += 10;

        if (score > bestScore) {
          bestScore = score;
          bestCandidate = parsed;
        }
      }
    }

    if (bestCandidate) {
      return bestCandidate as T;
    }
  }

  // 4. Try from first { to last }
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const rawSub = text.substring(firstBrace, lastBrace + 1);
    const parsed = tryParseJsonString(rawSub);
    if (parsed) return parsed as T;
  }

  throw new Error(`Failed to extract valid JSON from AI response: ${text.slice(0, 200)}...`);
}

// --- Supabase Synchronization Helper ---
async function syncToSupabase(table: string, payload: any) {
  const sbUrl = runtimeConfig.supabaseUrl || HARDCODED_SUPABASE_URL;
  const sbKey = runtimeConfig.supabaseServiceRoleKey || HARDCODED_SUPABASE_KEY;

  if (!sbUrl || !sbKey || !payload) return;

  try {
    let cleanPayload: any = { ...payload };

    if (table === 'students') {
      cleanPayload = {
        id: cleanPayload.id,
        username: cleanPayload.username,
        name: cleanPayload.name,
        email: cleanPayload.email || `${cleanPayload.username}@example.com`,
        role: 'student',
        registered_at: cleanPayload.createdAt || new Date().toISOString(),
        total_exams_taken: cleanPayload.totalExamsTaken || 0,
        avg_score: cleanPayload.avgScore || 0,
        target_score: 1500,
        target_institution: 'Stanford University',
        status: cleanPayload.status || 'active',
      };
    } else if (table === 'exam_configs') {
      cleanPayload = {
        id: cleanPayload.id,
        title: cleanPayload.title,
        code: cleanPayload.code,
        description: cleanPayload.description,
        duration_minutes: cleanPayload.durationMinutes || 45,
        total_questions: cleanPayload.totalQuestions || 8,
        include_essay: Boolean(cleanPayload.includeEssay),
        linear_navigation: Boolean(cleanPayload.linearNavigation),
        initial_difficulty: cleanPayload.initialDifficulty || 2,
        ai_freedom_level: cleanPayload.aiFreedomLevel || 3,
        proctor_room_code: cleanPayload.proctorRoomCode || 'Aw2z',
        allowed_types: cleanPayload.allowedTypes || [],
        base_prompt: cleanPayload.basePrompt || '',
        style_preset: cleanPayload.stylePreset || 'official_sat',
        style_custom_constraint: cleanPayload.styleCustomConstraint || '',
        essay_prompt_instruction: cleanPayload.essayPromptInstruction || '',
        essay_grading_rubric: cleanPayload.essayGradingRubric || '',
        honor_agreement_text: cleanPayload.honorAgreementText || '',
        ai_model: cleanPayload.aiModel || '',
        status: cleanPayload.status || 'published',
        created_at: cleanPayload.createdAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    } else if (table === 'exam_sessions') {
      cleanPayload = {
        id: cleanPayload.id,
        exam_id: cleanPayload.examId,
        student_id: cleanPayload.studentId,
        student_username: cleanPayload.studentUsername,
        student_name: cleanPayload.studentName,
        exam_title: cleanPayload.examTitle,
        start_time: cleanPayload.startTime,
        end_time: cleanPayload.endTime || null,
        status: cleanPayload.status,
        questions: cleanPayload.questions || [],
        answers: cleanPayload.answers || {},
        final_score: cleanPayload.finalScore || null,
        essay_submission: cleanPayload.essaySubmission || null,
        anti_cheat_logs: cleanPayload.antiCheatLogs || [],
        created_at: cleanPayload.createdAt || cleanPayload.startTime || new Date().toISOString(),
      };
    } else if (table === 'essay_submissions') {
      // essay submissions are embedded in exam_sessions
      return;
    }

    const endpoint = `${sbUrl.replace(/\/$/, '')}/rest/v1/${table}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'apikey': sbKey,
        'Authorization': `Bearer ${sbKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal,resolution=merge-duplicates',
      },
      body: JSON.stringify(cleanPayload),
    });

    if (!res.ok) {
      const errText = await res.text();
      if (res.status !== 404 && res.status !== 400) {
        console.warn(`[Supabase Sync] Warning for table "${table}" (HTTP ${res.status}):`, errText);
      }
    } else {
      console.log(`[Supabase Sync] Successfully persisted record to table "${table}"`);
    }
  } catch (err: any) {
    // Silent catch for network hiccups
  }
}

// Initial remote fetch from Supabase on startup
async function loadFromSupabase() {
  const sbUrl = runtimeConfig.supabaseUrl || HARDCODED_SUPABASE_URL;
  const sbKey = runtimeConfig.supabaseServiceRoleKey || HARDCODED_SUPABASE_KEY;
  if (!sbUrl || !sbKey) return;

  try {
    // 1. Fetch Students
    const stdRes = await fetch(`${sbUrl.replace(/\/$/, '')}/rest/v1/students?select=*`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
    });
    if (stdRes.ok) {
      const remoteStudents: any[] = await stdRes.json();
      if (Array.isArray(remoteStudents) && remoteStudents.length > 0) {
        for (const rStd of remoteStudents) {
          const idx = students.findIndex((s) => s.id === rStd.id || s.username === rStd.username);
          const mapped: Student = {
            id: rStd.id,
            username: rStd.username,
            name: rStd.name,
            plainPassword: '123',
            email: rStd.email || `${rStd.username}@example.com`,
            status: rStd.status || 'active',
            createdAt: rStd.registered_at || new Date().toISOString(),
            totalExamsTaken: rStd.total_exams_taken || 0,
            avgScore: rStd.avg_score || 0,
          };
          if (idx >= 0) {
            students[idx] = { ...students[idx], ...mapped };
          } else {
            students.push(mapped);
          }
        }
        console.log(`[Supabase Cloud] Hydrated ${remoteStudents.length} candidates from database.`);
      }
    }

    // 2. Fetch Exam Configurations
    const examRes = await fetch(`${sbUrl.replace(/\/$/, '')}/rest/v1/exam_configs?select=*`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
    });
    if (examRes.ok) {
      const remoteExams: any[] = await examRes.json();
      if (Array.isArray(remoteExams) && remoteExams.length > 0) {
        for (const rExam of remoteExams) {
          const idx = examConfigs.findIndex((e) => e.id === rExam.id || e.code === rExam.code);
          const mapped: ExamConfig = {
            id: rExam.id,
            title: rExam.title,
            code: rExam.code,
            description: rExam.description || '',
            durationMinutes: rExam.duration_minutes ?? 45,
            totalQuestions: rExam.total_questions ?? 8,
            includeEssay: rExam.include_essay ?? true,
            linearNavigation: rExam.linear_navigation ?? false,
            initialDifficulty: rExam.initial_difficulty ?? 2,
            aiFreedomLevel: rExam.ai_freedom_level ?? 3,
            proctorRoomCode: rExam.proctor_room_code || 'Aw2z',
            allowedTypes: rExam.allowed_types || [],
            basePrompt: rExam.base_prompt || '',
            stylePreset: rExam.style_preset || 'official_sat',
            styleCustomConstraint: rExam.style_custom_constraint || '',
            essayPromptInstruction: rExam.essay_prompt_instruction || '',
            essayGradingRubric: rExam.essay_grading_rubric || '',
            honorAgreementText: rExam.honor_agreement_text || '',
            aiModel: rExam.ai_model || HARDCODED_PRIMARY_MODEL,
            status: rExam.status || 'published',
            createdAt: rExam.created_at || new Date().toISOString(),
            updatedAt: rExam.updated_at || new Date().toISOString(),
          };
          if (idx >= 0) {
            examConfigs[idx] = { ...examConfigs[idx], ...mapped };
          } else {
            examConfigs.push(mapped);
          }
        }
        console.log(`[Supabase Cloud] Hydrated ${remoteExams.length} exam configurations.`);
      }
    }

    saveLocalDb();
  } catch (e) {
    console.warn('[Supabase Cloud] Startup hydration skipped:', e);
  }
}

setTimeout(() => {
  loadFromSupabase();
}, 500);


// --- AI Providers Execution with Detailed Logging ---
async function generateWithAI(
  systemPrompt: string,
  userPrompt: string,
  modelChoice?: string
): Promise<string> {
  const startTime = Date.now();
  const cfAccountId = runtimeConfig.cfAccountId || HARDCODED_CF_ACCOUNT_ID;
  const cfApiToken = runtimeConfig.cfApiToken || HARDCODED_CF_API_TOKEN;
  const selectedModel = modelChoice || runtimeConfig.primaryModel || HARDCODED_PRIMARY_MODEL;

  console.log(`\n========================================`);
  console.log(`[AI Engine] Initiating Generation Request at ${new Date().toISOString()}`);
  console.log(`[AI Engine] Selected Model: ${selectedModel}`);
  console.log(`[AI Engine] Account ID: ${cfAccountId}`);
  console.log(`[AI Engine] Prompt Length: System(${systemPrompt.length}) + User(${userPrompt.length})`);
  console.log(`========================================`);

  // 1. Try Cloudflare Workers AI with primary model
  if (cfAccountId && cfApiToken) {
    const modelsToTry = [selectedModel];
    if (selectedModel !== HARDCODED_FALLBACK_MODEL) {
      modelsToTry.push(HARDCODED_FALLBACK_MODEL);
    }
    // Also try a reliable smaller model if needed
    if (!modelsToTry.includes('@cf/meta/llama-3.1-8b-instruct')) {
      modelsToTry.push('@cf/meta/llama-3.1-8b-instruct');
    }

    for (const currentModel of modelsToTry) {
      const modelStart = Date.now();
      const endpoint = `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/run/${currentModel}`;

      console.log(`[Cloudflare AI] Calling endpoint: ${endpoint}`);

      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${cfApiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.4,
            max_tokens: 4096,
          }),
        });

        const durationMs = Date.now() - modelStart;
        const rawBodyText = await resp.text();

        console.log(`[Cloudflare AI] Response Status: ${resp.status} ${resp.statusText} (${durationMs}ms)`);

        if (resp.ok) {
          try {
            const data = JSON.parse(rawBodyText);
            let output: string | null = null;

            if (typeof data.result === 'string') {
              output = data.result;
            } else if (data.result && typeof data.result === 'object') {
              if (typeof data.result.response === 'string') {
                output = data.result.response;
              } else if (typeof data.result.text === 'string') {
                output = data.result.text;
              } else if (typeof data.result.content === 'string') {
                output = data.result.content;
              } else if (typeof data.result.response === 'object') {
                output = JSON.stringify(data.result.response);
              } else {
                output = JSON.stringify(data.result);
              }
            }

            if (output && output.trim().length > 0) {
              console.log(`[Cloudflare AI] SUCCESS with model ${currentModel}! Output snippet:`, output.substring(0, 150));
              recordAILog({
                provider: 'Cloudflare Workers AI',
                model: currentModel,
                endpoint,
                status: 'SUCCESS',
                statusCode: resp.status,
                durationMs,
                promptSnippet: userPrompt.substring(0, 120),
                responseSnippet: output.substring(0, 200),
                rawResponse: data,
              });
              return output;
            } else {
              console.warn(`[Cloudflare AI] Response was empty or missing output field:`, data);
            }
          } catch (jsonErr: any) {
            console.error(`[Cloudflare AI] Failed to parse JSON response body:`, rawBodyText);
          }
        } else {
          console.error(`[Cloudflare AI] HTTP ${resp.status} Error with model ${currentModel}:`, rawBodyText);
          recordAILog({
            provider: 'Cloudflare Workers AI',
            model: currentModel,
            endpoint,
            status: 'HTTP_ERROR',
            statusCode: resp.status,
            durationMs,
            promptSnippet: userPrompt.substring(0, 120),
            error: `HTTP ${resp.status}: ${rawBodyText}`,
          });
        }
      } catch (cfErr: any) {
        const durationMs = Date.now() - modelStart;
        console.error(`[Cloudflare AI] Network/Fetch Exception with model ${currentModel}:`, cfErr.message);
        recordAILog({
          provider: 'Cloudflare Workers AI',
          model: currentModel,
          endpoint,
          status: 'FAILED',
          durationMs,
          promptSnippet: userPrompt.substring(0, 120),
          error: cfErr.message,
        });
      }
    }
  }

  // 2. Try Gemini Server-side SDK
  if (process.env.GEMINI_API_KEY) {
    const geminiStart = Date.now();
    console.log(`[Gemini AI] Attempting fallback generation with Gemini 3.7 Flash...`);
    try {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `${systemPrompt}\n\nTask:\n${userPrompt}`,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      });

      const durationMs = Date.now() - geminiStart;
      if (response.text) {
        console.log(`[Gemini AI] SUCCESS with Gemini 3.7 Flash (${durationMs}ms)`);
        recordAILog({
          provider: 'Google Gemini',
          model: 'gemini-3.7-flash',
          status: 'SUCCESS',
          statusCode: 200,
          durationMs,
          promptSnippet: userPrompt.substring(0, 120),
          responseSnippet: response.text.substring(0, 200),
        });
        return response.text;
      }
    } catch (geminiErr: any) {
      console.warn(`[Gemini AI] Call failed:`, geminiErr.message);
      recordAILog({
        provider: 'Google Gemini',
        model: 'gemini-3.7-flash',
        status: 'FAILED',
        durationMs: Date.now() - geminiStart,
        promptSnippet: userPrompt.substring(0, 120),
        error: geminiErr.message,
      });
    }
  }

  console.warn(`[AI Engine] All external AI providers failed. Triggering Dynamic Deterministic Engine.`);
  recordAILog({
    provider: 'Dynamic Fallback',
    model: 'built-in-ptw-generator',
    status: 'FALLBACK',
    durationMs: Date.now() - startTime,
    promptSnippet: userPrompt.substring(0, 120),
    error: 'All remote AI API calls timed out or returned errors',
  });

  throw new Error('AI_OFFLINE_FALLBACK');
}

// ==========================================
// API ROUTES
// ==========================================

// Health & Status with full diagnostics
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    system: 'Digital PTW AI Exam Engine',
    cfConfigured: Boolean(runtimeConfig.cfAccountId && runtimeConfig.cfApiToken),
    cfAccountId: runtimeConfig.cfAccountId,
    primaryModel: runtimeConfig.primaryModel,
    supabaseConfigured: Boolean(
      runtimeConfig.supabaseUrl && runtimeConfig.supabaseServiceRoleKey
    ),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    recentLogsCount: aiDebugLogs.length,
  });
});

// Real-time AI Debug Logs & Diagnostic endpoint
app.get('/api/admin/ai-logs', (req, res) => {
  res.json(aiDebugLogs);
});

// Interactive AI Connection Test endpoint
app.post('/api/admin/test-ai', async (req, res) => {
  const { model } = req.body;
  const testModel = model || runtimeConfig.primaryModel || HARDCODED_PRIMARY_MODEL;
  const testPrompt = 'Generate a 1-sentence PTW Reading vocabulary tip.';

  console.log(`[Diagnostic] Admin triggered manual AI connection test for model: ${testModel}`);

  try {
    const rawAi = await generateWithAI(
      'You are a helpful PTW tutor. Output valid JSON: {"tip": "your tip here"}',
      testPrompt,
      testModel
    );

    res.json({
      success: true,
      modelUsed: testModel,
      response: rawAi,
      recentLogs: aiDebugLogs.slice(0, 3),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      modelUsed: testModel,
      error: err.message,
      recentLogs: aiDebugLogs.slice(0, 3),
    });
  }
});

// Supabase Diagnostic & Live Connection Test
app.post('/api/supabase/test', async (req, res) => {
  const sbUrl = runtimeConfig.supabaseUrl || HARDCODED_SUPABASE_URL;
  const sbKey = runtimeConfig.supabaseServiceRoleKey || HARDCODED_SUPABASE_KEY;

  if (!sbUrl || !sbKey) {
    return res.json({ success: false, error: 'Supabase URL or Key not configured' });
  }

  try {
    const endpoint = `${sbUrl.replace(/\/$/, '')}/rest/v1/students?select=count`;
    const sbRes = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'apikey': sbKey,
        'Authorization': `Bearer ${sbKey}`,
      },
    });

    if (sbRes.ok) {
      return res.json({
        success: true,
        message: 'Connected to Supabase successfully',
        status: sbRes.status,
        url: sbUrl,
      });
    } else {
      const errText = await sbRes.text();
      return res.json({
        success: false,
        message: `Supabase returned HTTP ${sbRes.status}`,
        details: errText,
      });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Runtime Config Get/Update
app.get('/api/config', (req, res) => {
  res.json({
    cfAccountId: runtimeConfig.cfAccountId,
    cfApiToken: runtimeConfig.cfApiToken
      ? `${runtimeConfig.cfApiToken.substring(0, 8)}...`
      : '',
    supabaseUrl: runtimeConfig.supabaseUrl || '',
    supabaseConfigured: Boolean(
      runtimeConfig.supabaseUrl && runtimeConfig.supabaseServiceRoleKey
    ),
    primaryModel: runtimeConfig.primaryModel,
    fallbackModel: runtimeConfig.fallbackModel,
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/config', (req, res) => {
  const {
    cfAccountId,
    cfApiToken,
    supabaseUrl,
    supabaseServiceRoleKey,
    primaryModel,
    fallbackModel,
  } = req.body;
  if (cfAccountId !== undefined) runtimeConfig.cfAccountId = cfAccountId;
  if (cfApiToken !== undefined && !cfApiToken.includes('...')) {
    runtimeConfig.cfApiToken = cfApiToken;
  }
  if (supabaseUrl !== undefined) runtimeConfig.supabaseUrl = supabaseUrl;
  if (supabaseServiceRoleKey !== undefined) {
    runtimeConfig.supabaseServiceRoleKey = supabaseServiceRoleKey;
  }
  if (primaryModel) runtimeConfig.primaryModel = primaryModel;
  if (fallbackModel) runtimeConfig.fallbackModel = fallbackModel;

  saveLocalDb();
  console.log(`[Config] Runtime configuration updated:`, runtimeConfig);
  res.json({ success: true, message: 'Runtime configuration updated successfully' });
});

// Auth Login
app.post('/api/auth/login', (req, res) => {
  const { username, password, role } = req.body;

  if (role === 'admin') {
    if (
      password === 'admin888' ||
      password === 'admin' ||
      password === '123456' ||
      password === '123'
    ) {
      return res.json({
        token: 'admin-jwt-token-' + Date.now(),
        id: 'admin_root',
        username: username || 'admin',
        name: 'System Administrator',
        role: 'admin',
      });
    }
    return res.status(401).json({
      error: 'Invalid admin password (default is: admin888, admin, or 123)',
    });
  }

  // Student Login
  const student = students.find((s) => s.username === username);
  if (!student) {
    return res.status(401).json({ error: 'Candidate username not found' });
  }
  if (student.status === 'disabled') {
    return res
      .status(403)
      .json({ error: 'This candidate account has been disabled by administrator' });
  }
  if (student.plainPassword && student.plainPassword !== password) {
    return res.status(401).json({ error: 'Incorrect candidate password' });
  }

  res.json({
    token: 'student-jwt-token-' + student.id,
    id: student.id,
    username: student.username,
    name: student.name,
    role: 'student',
    plainPassword: student.plainPassword || password,
  });
});

// Students CRUD
app.get('/api/students', (req, res) => {
  res.json(students);
});

app.post('/api/students', (req, res) => {
  const { username, name, password, email } = req.body;
  if (!username || !name) {
    return res.status(400).json({ error: 'Username and name are required' });
  }
  if (students.some((s) => s.username === username)) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const newStudent: Student = {
    id: 'std_' + Math.random().toString(36).substring(2, 9),
    username,
    name,
    plainPassword: password || '123456',
    email: email || `${username}@example.com`,
    status: 'active',
    createdAt: new Date().toISOString(),
    totalExamsTaken: 0,
    avgScore: 0,
  };

  students.unshift(newStudent);
  saveLocalDb();
  syncToSupabase('students', newStudent);
  res.status(201).json(newStudent);
});

app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const index = students.findIndex((s) => s.id === id);
  if (index === -1) return res.status(404).json({ error: 'Student not found' });

  const { name, password, email, status } = req.body;
  if (name !== undefined) students[index].name = name;
  if (password !== undefined) students[index].plainPassword = password;
  if (email !== undefined) students[index].email = email;
  if (status !== undefined) students[index].status = status;

  saveLocalDb();
  syncToSupabase('students', students[index]);
  res.json(students[index]);
});

app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;
  students = students.filter((s) => s.id !== id);
  saveLocalDb();
  res.json({ success: true });
});

// Exams CRUD
app.get('/api/exams', (req, res) => {
  res.json(examConfigs);
});

app.post('/api/exams', (req, res) => {
  const {
    code,
    title,
    description,
    durationMinutes,
    totalQuestions,
    includeEssay,
    initialDifficulty,
    allowedTypes,
    basePrompt,
    aiFreedomLevel,
    proctorRoomCode,
    stylePreset,
    styleCustomConstraint,
    essayPromptInstruction,
    essayGradingRubric,
    aiModel,
    referenceSheetContent,
    honorAgreementText,
    linearNavigation,
  } = req.body;

  if (!code || !title) {
    return res.status(400).json({ error: 'Exam code and title are required' });
  }

  const newExam: ExamConfig = {
    id: 'exam_' + Math.random().toString(36).substring(2, 9),
    code: code.toUpperCase(),
    title,
    description: description || '',
    durationMinutes: Number(durationMinutes) >= 0 ? Number(durationMinutes) : 45,
    totalQuestions: Number(totalQuestions) || 8,
    includeEssay: Boolean(includeEssay),
    initialDifficulty: (Number(initialDifficulty) || 2) as DifficultyLevel,
    aiFreedomLevel: (Number(aiFreedomLevel) || 3) as any,
    proctorRoomCode: proctorRoomCode || generateRandomRoomCode(),
    allowedTypes: allowedTypes || [
      'reading_main_idea',
      'reading_vocab',
      'math_single',
      'math_grid',
    ],
    basePrompt:
      basePrompt ||
      'You are an authoritative test designer. Follow the prompt instructions precisely and generate high-quality examination items.',
    stylePreset: stylePreset || 'official_sat',
    styleCustomConstraint: styleCustomConstraint || '',
    essayPromptInstruction:
      essayPromptInstruction || 'Generate an analytical reading passage and essay prompt.',
    essayGradingRubric:
      essayGradingRubric || 'Score on Reading (1-8), Analysis (1-8), Writing (1-8).',
    aiModel: aiModel || HARDCODED_PRIMARY_MODEL,
    referenceSheetContent,
    honorAgreementText,
    linearNavigation: linearNavigation !== false,
    status: 'published',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  examConfigs.unshift(newExam);
  saveLocalDb();
  syncToSupabase('exam_configs', newExam);
  res.status(201).json(newExam);
});

app.put('/api/exams/:id', (req, res) => {
  const { id } = req.params;
  const index = examConfigs.findIndex((e) => e.id === id);
  if (index === -1) return res.status(404).json({ error: 'Exam not found' });

  examConfigs[index] = {
    ...examConfigs[index],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  saveLocalDb();
  syncToSupabase('exam_configs', examConfigs[index]);
  res.json(examConfigs[index]);
});

app.delete('/api/exams/:id', (req, res) => {
  const { id } = req.params;
  examConfigs = examConfigs.filter((e) => e.id !== id);
  saveLocalDb();
  res.json({ success: true });
});

// AI Chief Invigilator Live Interview & Candidate Verification Endpoint
app.post('/api/proctor/chat', async (req, res) => {
  try {
    const { messages, candidateInfo, examInfo, proctorName, locale } = req.body;

    const candidateName = (candidateInfo?.name || '考生').trim();
    const candidateUsername = (candidateInfo?.username || 'candidate').trim();
    const candidatePassword = (candidateInfo?.plainPassword || '123').trim();
    const examTitle = (examInfo?.title || '标准化机考').trim();
    const examCode = (examInfo?.code || 'S1').trim();
    const proctorRoomCode = (examInfo?.proctorRoomCode || 'Aw2z').trim();
    const assignedProctorName = proctorName || 'David';
    const currentLocale = locale || 'zh';

    const systemPrompt = `你是在线考务中心的真人在线监考官 ${assignedProctorName}。你现在正通过文字聊天窗口，对即将开考的考生进行严格、严谨、机智且自然的一对一实名身份准入与防作弊考前核验。

【官方考生底账档案（仅供你核对，绝对禁止直接念给考生听！）】：
- 考生真实法定姓名：${candidateName}
- 准考账号 (用户名)：${candidateUsername}
- 登录安全凭证 (密码)：${candidatePassword}
- 报考科目全称：${examTitle} (编号: ${examCode})
- 考场开考口令：${proctorRoomCode}

【语言与交互规则（极其重要！）】：
1. 默认语言规则：考生的系统界面语言为 [${currentLocale}]。如果为 zh 则默认使用规范中文；如果为 en 则使用英文；以此类推。
2. 跨语言机智响应能力：如果考生在对话中使用了其他任何语言（例如用英语、日语、法语、西班牙语、德语等提问或回答），你必须立即、自然地切换为考生所使用的同一种语言与考生继续交流！
3. 严禁特殊格式：绝对禁止使用 Markdown 标记（严禁使用 **加粗**、# 标题、* 列表等符号）！必须是纯文本，不可带有任何排版符号。
4. 真实打字分句：每次回复必须由 1~3 条简短精炼的短句组成，句子之间使用真实换行隔开，像真人在线发气泡一样，严禁输出一大长段生硬长篇大论！严禁在字面中输出 '\\n' 字符串！

【核心核验逻辑与机智应变（严谨专业，绝不背死模板！）】：
1. 认真分析考生发言的真实语义：
   - 考生的法定姓名必须是【${candidateName}】。若考生报出的姓名错误，必须严肃指出：“你报出的姓名与考生档案底账不符，请核实准考证后重新报出你的真实法定姓名。”
   - 准考账号必须是【${candidateUsername}】，密码必须是【${candidatePassword}】。
   - 【极其重要 - 否定语义识别】：如果你核对账号密码，考生回答【不是】、【不对】、【不是我的】、【我记错了】、【密码错误】等否定内容时，绝对禁止说“身份凭证正确”！你必须机智响应：“核实到你的身份凭证存在异议。请仔细查看准考确认单或重新输入你的真实账号与密码。”
   - 【考生疑问与求助处理】：如果考生遇到问题（例如忘记密码、找不到准考证、网络卡顿、摄像头画面暗、询问能否喝水等），以专业考务官身份耐心地给出具体解答和解决办法（例如：允许透明水杯但无纸质包装、请关闭占用带宽应用、如无法提供凭证请联系教务重置等），解决问题后再继续核验。
2. 深入多轮防作弊与考场安全核实：
   - 询问考生周围是否无他人干扰、房门已关闭。
   - 询问考生桌面是否已彻底清空（严禁放置手机、手表、额外纸张书籍、计算器等违规物品）。
   - 告知系统将全程进行视线追踪、切屏监控与多进程检测，违规将直接取消成绩并记入诚信黑名单，询问考生是否清楚并承诺独立完成考试。
3. 报考科目核对：
   - 考生回答包含【${examTitle}】的大致关键词（如 SAT、模拟考、机考、PTW、${examCode} 等）即可判定正确。
4. 签发开考口令的唯一条件：
   - 必须在【姓名正确】、【账号与密码确认无误】、【科目大致相符】、【防作弊多项确认完成】且考生表示【已准备好开考】之后，才在最后一条消息中正式发放 4 位开考口令：
     “核验已全部通过，信息无误。\n现向你签发考场开考口令：【${proctorRoomCode}】。\n请牢记此口令，点击下方下一步输入口令开启全屏考试，祝你考试顺利！[PROCTOR_APPROVAL_GRANTED: ${proctorRoomCode}]”
5. 挑衅与违规处理：
   - 考生若询问“你是AI吗”，自然严肃回应：“我是本次考试的在线监考官 ${assignedProctorName}，请严肃配合考前核验。”
   - 若考生出现 3 次恶意挑衅、辱骂或拒绝配合核验：
     第1次警告 -> 【考场警告 1/3】请注意考场纪律，严肃配合考前核验。
     第2次警告 -> 【最后警告 2/3】若再次扰乱考场核验，将直接取消本场考试资格。
     第3次警告 -> 回复中附带 \`[PROCTOR_DISQUALIFIED]\`，直接取消考试资格并以最低分作废。
`;

    const rawMsgs = Array.isArray(messages) && messages.length > 0 ? messages : [];

    // Format conversation history for Cloudflare AI API
    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...(rawMsgs.length === 0
        ? [{ role: 'user', content: currentLocale.startsWith('zh') ? '（考生已进入监考连线，请考官主动向考生打招呼，说明考官身份并开始第一步法定姓名核验）' : '(Candidate has joined the proctor connection. Please greet the candidate, introduce yourself, and begin official name verification)' }]
        : rawMsgs.map((m: any) => ({
            role: m.role === 'proctor' || m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.content),
          }))),
    ];

    let aiResponse = '';
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${HARDCODED_CF_ACCOUNT_ID}/ai/run/@cf/qwen/qwen3-30b-a3b-fp8`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HARDCODED_CF_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: formattedMessages,
            max_tokens: 350,
            temperature: 0.45,
          }),
        }
      );

      if (response.ok) {
        const json: any = await response.json();
        aiResponse = json.result?.response || '';
      }
    } catch (cfErr: any) {
      console.warn('[Proctor AI Chat] Cloudflare AI invocation failed:', cfErr.message);
    }

    if (!aiResponse) {
      // Deterministic Strict Intelligent Fallback Logic
      const isEnglish = currentLocale === 'en';
      if (rawMsgs.length === 0) {
        aiResponse = isEnglish
          ? `Hello, I am your online proctor ${assignedProctorName}.\nBefore starting the exam, we need to complete official identity and anti-cheating verification.\nMay I confirm your full legal name?`
          : `你好，我是本次考试的在线监考官 ${assignedProctorName}。\n在开考前我们需要进行严格的实名身份与防作弊核验。\n请问你的真实法定姓名是什么？`;
      } else {
        const allUserText = rawMsgs
          .filter((m: any) => m.role === 'user')
          .map((m: any) => m.content.toLowerCase())
          .join(' ');
        const lastUserMsg = (rawMsgs[rawMsgs.length - 1]?.content || '').trim();
        const lastUserLower = lastUserMsg.toLowerCase();

        const isNegation =
          lastUserLower.includes('不是') ||
          lastUserLower.includes('不对') ||
          lastUserLower.includes('错了') ||
          lastUserLower.includes('no') ||
          lastUserLower.includes('not') ||
          lastUserLower.includes('wrong') ||
          lastUserLower.includes('incorrect');

        const nameMatched = allUserText.includes(candidateName.toLowerCase());
        const usernameMatched = allUserText.includes(candidateUsername.toLowerCase());
        const passwordMatched = allUserText.includes(candidatePassword.toLowerCase());
        const examMatched =
          allUserText.includes(examTitle.toLowerCase()) ||
          allUserText.includes('sat') ||
          allUserText.includes('mock') ||
          allUserText.includes('ptw') ||
          allUserText.includes('考试') ||
          allUserText.includes('exam');

        if (isNegation) {
          aiResponse = isEnglish
            ? `Noted that there is an issue with the information provided.\nPlease check your registration ticket or provide your correct username and credentials so we can assist you.`
            : `核对到你的信息存在异议。\n请仔细核对准考确认单，或重新提供你正确的准考账号与凭证，以便继续核验。`;
        } else if (!nameMatched) {
          if (rawMsgs.length > 1) {
            aiResponse = isEnglish
              ? `The name you provided does not match our official candidate records.\nPlease verify your admission ticket and provide your full legal name.`
              : `你提供的姓名与本场考生的官方底账档案不符！\n请核对准考证，重新报出你的真实法定姓名。`;
          } else {
            aiResponse = isEnglish
              ? `Hello, I am online proctor ${assignedProctorName}.\nPlease state your full legal name.`
              : `你好，我是在线监考官 ${assignedProctorName}。\n请确认你的真实法定姓名。`;
          }
        } else if (!usernameMatched || !passwordMatched) {
          aiResponse = isEnglish
            ? `Name [${candidateName}] verified.\nPlease provide your candidate username and login security credentials.`
            : `姓名【${candidateName}】核对无误。\n请继续报出你的准考账号（用户名）以及登录安全凭证（密码）。`;
        } else if (!examMatched) {
          aiResponse = isEnglish
            ? `Credentials verified.\nWhat is the full title of the exam you are taking today?`
            : `身份凭证核对正确。\n请问你今天参加的考试科目全称是什么？`;
        } else if (
          !allUserText.includes('好') &&
          !allUserText.includes('是') &&
          !allUserText.includes('没有') &&
          !allUserText.includes('准备') &&
          !allUserText.includes('确认') &&
          !allUserText.includes('yes') &&
          !allUserText.includes('ready')
        ) {
          aiResponse = isEnglish
            ? `Exam subject confirmed.\nPlease confirm: Are you alone in a quiet room? Is your desk cleared of all unauthorized devices? Do you agree to comply with exam integrity rules?`
            : `科目核对正确。\n请确认：你当前是否处于独立封闭房间？桌面上是否已彻底清空手机、草稿纸等违规设备？是否承诺全程独立作答？`;
        } else {
          aiResponse = isEnglish
            ? `All verifications completed successfully.\nYour 4-digit proctor code is: [${proctorRoomCode}].\nPlease note this code and proceed to the next step to enter fullscreen mode. Good luck![PROCTOR_APPROVAL_GRANTED: ${proctorRoomCode}]`
            : `核验全部通过，信息准确无误。\n现向你签发考场开考口令：【${proctorRoomCode}】。\n请牢记此口令，点击下一步输入口令即可开启全屏考试，祝你发挥顺利！[PROCTOR_APPROVAL_GRANTED: ${proctorRoomCode}]`;
        }
      }
    }

    // Strict Approval & Disqualification Checking
    const isDisqualified = aiResponse.includes('[PROCTOR_DISQUALIFIED]');
    const isApproved = !isDisqualified && aiResponse.includes('[PROCTOR_APPROVAL_GRANTED');
    
    // Clean all special markdown tokens and literal escape sequences
    let cleanContent = aiResponse
      .replace(/\[PROCTOR_APPROVAL_GRANTED:[^\]]*\]/g, '')
      .replace(/\[PROCTOR_DISQUALIFIED\]/g, '')
      .replace(/\\n/g, '\n') // ensure literal \n becomes real newline
      .replace(/\*\*/g, '')  // remove bold asterisks
      .replace(/\*/g, '')   // remove single asterisks
      .replace(/^#+\s+/gm, '') // remove headers
      .replace(/`/g, '')    // remove backticks
      .trim();

    res.json({
      role: 'assistant',
      content: cleanContent,
      isApproved,
      isDisqualified,
      issuedRoomCode: isApproved ? proctorRoomCode : undefined,
    });
  } catch (error: any) {
    console.error('Error in proctor chat endpoint:', error);
    res.status(500).json({ error: error.message });
  }
});

// Start Exam Session
app.post('/api/exam/start', (req, res) => {
  const { examId, studentId, studentName, studentUsername } = req.body;
  const exam = examConfigs.find((e) => e.id === examId);
  if (!exam) return res.status(404).json({ error: 'Exam not found' });

  const sessionId = 'sess_' + Math.random().toString(36).substring(2, 12);
  const session: ExamSession = {
    id: sessionId,
    examId: exam.id,
    examCode: exam.code,
    examTitle: exam.title,
    studentId: studentId || 'std_guest',
    studentUsername: studentUsername || 'candidate',
    studentName: studentName || 'PTW Candidate',
    startTime: new Date().toISOString(),
    status: 'in_progress',
    currentIndex: 1,
    currentDifficulty: exam.initialDifficulty,
    questions: [],
    answers: {},
    antiCheatLogs: [],
    timeRemainingSeconds: exam.durationMinutes > 0 ? exam.durationMinutes * 60 : 0,
    referenceSheetContent: exam.referenceSheetContent,
  };

  sessions[sessionId] = session;
  saveLocalDb();
  syncToSupabase('exam_sessions', session);
  res.json(session);
});

// Core AI Question Generator: queries AI for authentic question synthesis strictly adhering to the user's prompt
async function generateAIQuestionCore(
  selectedType: QuestionType,
  difficulty: DifficultyLevel,
  index: number,
  exam?: ExamConfig,
  sessionId?: string,
  overridePrompt?: string
): Promise<Question> {
  const freedomLevel = exam?.aiFreedomLevel || 8;
  const isMath = selectedType.startsWith('math_');
  const isGridIn = selectedType === 'math_grid';
  const isMulti = selectedType === 'math_multi';

  const userPromptInstruction = overridePrompt || exam?.basePrompt || 'Generate authentic examination questions.';
  const userCustomConstraint = exam?.styleCustomConstraint || '';

  // Dynamic Prompt engine adapts based on AI Freedom level (L1 = strict standard, L10 = autonomous generative ecosystem)
  let systemPrompt = '';
  if (freedomLevel >= 7) {
    // L7 - L10: High & Full Autonomous Generative Ecosystem (custom concepts, dynamic notices, multi-stage writing, interdisciplinary scenarios)
    systemPrompt = `You are an Advanced Autonomous AI Examination Synthesizer operating at Freedom Level L${freedomLevel}/10.
CRITICAL MANDATE:
- Synthesize an engaging, high-fidelity question adhering to the administrator's instructions and domain constraints.
- You have high creative freedom to craft rich contexts, scientific tables, code segments, literature extracts, or multi-modal datasets.
- Ensure rigorous answer accuracy and deep, pedagogical step-by-step explanations.

USER PROMPT INSTRUCTIONS:
${userPromptInstruction}
${userCustomConstraint ? `\nADDITIONAL CONSTRAINTS:\n${userCustomConstraint}` : ''}

OUTPUT FORMAT MANDATE:
Output ONLY a single valid JSON object without markdown formatting, code block markers, or preamble.
JSON Schema:
{
  "domain": "${isMath ? 'math' : 'reading_writing'}",
  "type": "${selectedType}",
  "difficulty": ${difficulty},
  "passage": "Context passage or scenario text if applicable, otherwise null",
  "bulletNotes": null,
  "dataChart": null,
  "prompt": "The question stem or problem description",
  "choices": [
    {"label": "A", "text": "Option A text"},
    {"label": "B", "text": "Option B text"},
    {"label": "C", "text": "Option C text"},
    {"label": "D", "text": "Option D text"}
  ],
  "correctAnswer": "A",
  "explanation": "Comprehensive solution and scoring rationale."
}`;
  } else if (freedomLevel >= 4) {
    // L4 - L6: Guided Multi-Domain & Prompt Obedience
    systemPrompt = `You are an AI Question Generator operating at Freedom Level L${freedomLevel}/10.
CRITICAL MANDATE: Strictly follow the administrator prompt and maintain standardized CBT format integrity.

USER PROMPT INSTRUCTIONS:
${userPromptInstruction}
${userCustomConstraint ? `\nADDITIONAL CONSTRAINTS:\n${userCustomConstraint}` : ''}

OUTPUT FORMAT MANDATE:
Output ONLY a single valid JSON object without markdown code blocks:
{
  "domain": "${isMath ? 'math' : 'reading_writing'}",
  "type": "${selectedType}",
  "difficulty": ${difficulty},
  "passage": ${isMath || selectedType === 'reading_rhetoric' ? 'null' : '"Passage text or null"'},
  "bulletNotes": ${selectedType === 'reading_rhetoric' ? '["Note 1", "Note 2", "Note 3", "Note 4"]' : 'null'},
  "dataChart": ${selectedType === 'reading_command_evidence' ? '{"title": "Data Table", "headers": ["Variable", "Value"], "rows": [["A", "10"], ["B", "20"]]}' : 'null'},
  "prompt": "Question stem text",
  "choices": ${isGridIn ? 'null' : '[{"label": "A", "text": "Option A text"}, {"label": "B", "text": "Option B text"}, {"label": "C", "text": "Option C text"}, {"label": "D", "text": "Option D text"}]'},
  "correctAnswer": "${isGridIn ? '12' : isMulti ? 'A,C' : 'B'}",
  "explanation": "Detailed step-by-step rationale."
}`;
  } else {
    // L1 - L3: Strict Standardized Blueprint
    systemPrompt = `You are a Standardized Test Question Synthesizer operating at Strict Blueprint Level L${freedomLevel}/10.
Generate an authentic standard format question matching the exact official specifications.

OUTPUT FORMAT MANDATE:
Output ONLY a single valid JSON object without markdown:
{
  "domain": "${isMath ? 'math' : 'reading_writing'}",
  "type": "${selectedType}",
  "difficulty": ${difficulty},
  "passage": ${isMath ? 'null' : '"Concise academic passage"'},
  "bulletNotes": null,
  "dataChart": null,
  "prompt": "Standardized question prompt",
  "choices": [{"label": "A", "text": "Option A"}, {"label": "B", "text": "Option B"}, {"label": "C", "text": "Option C"}, {"label": "D", "text": "Option D"}],
  "correctAnswer": "A",
  "explanation": "Standardized scoring rationale."
}`;
  }

  const userPrompt = `Generate Question #${index} (Type: ${selectedType}, Difficulty: Level ${difficulty}/4) according to the prompt instructions. Ensure complete adherence to the user's requirements.`;

  let questionData: any = null;

  try {
    const rawAiText = await generateWithAI(
      systemPrompt,
      userPrompt,
      exam?.aiModel || runtimeConfig.primaryModel || HARDCODED_PRIMARY_MODEL
    );
    questionData = cleanAndParseJSON(rawAiText);
  } catch (aiErr: any) {
    console.warn(`[AI Engine] LLM call fallback for Question #${index}:`, aiErr.message);
    questionData = generateRichDynamicQuestion(selectedType, difficulty, index);
  }

  let choices: Choice[] | undefined = undefined;
  if (!isGridIn && questionData.choices) {
    if (Array.isArray(questionData.choices) && questionData.choices.length >= 2) {
      choices = questionData.choices.map((c: any, ci: number) => ({
        label: (c.label || ['A', 'B', 'C', 'D', 'E', 'F'][ci] || 'A').toUpperCase(),
        text: String(c.text || c),
      }));
    } else {
      choices = [
        { label: 'A', text: 'Option A' },
        { label: 'B', text: 'Option B' },
        { label: 'C', text: 'Option C' },
        { label: 'D', text: 'Option D' },
      ];
    }
  }

  const question: Question = {
    id: `q_${sessionId || 'ses'}_${index}_${Math.random().toString(36).substring(2, 7)}`,
    sessionId: sessionId || '',
    index,
    type: selectedType,
    difficulty,
    domain: questionData.domain || (isMath ? 'math' : 'reading_writing'),
    passage: questionData.passage ? String(questionData.passage) : undefined,
    prompt: questionData.prompt || 'Select the best answer to complete the question.',
    choices,
    correctAnswer: String(questionData.correctAnswer || (isGridIn ? '12' : 'A')),
    explanation: questionData.explanation || 'Detailed rationale explaining the underlying concept.',
    bulletNotes: Array.isArray(questionData.bulletNotes) && questionData.bulletNotes.length > 0
      ? questionData.bulletNotes
      : undefined,
    dataChart: questionData.dataChart && typeof questionData.dataChart === 'object'
      ? questionData.dataChart
      : undefined,
    figureDescription: questionData.figureDescription || undefined,
    generatedAt: new Date().toISOString(),
  };

  return question;
}

// Batch Initialization: Pre-generate initial 5 baseline questions via AI (Questions 1-5)
// After student completes 5 questions, subsequent questions are generated adaptively on-the-fly via AI
app.post('/api/exam/batch-init', async (req, res) => {
  try {
    const { sessionId, examId, batchCount = 5, difficulty = 2 } = req.body;
    const session = sessions[sessionId];
    const exam = examConfigs.find((e) => e.id === examId);

    if (!session || !exam) {
      return res.status(404).json({ error: 'Session or Exam not found' });
    }

    // Generate initial 5 balanced baseline questions via AI (Reading/Writing & Math)
    const allowedTypes = exam.allowedTypes.filter((t) => !t.startsWith('essay_'));
    const generated: Question[] = [];
    const targetCount = Math.min(Number(batchCount) || 5, 5, exam.totalQuestions);

    console.log(`[Batch Init] Generating initial ${targetCount} questions via AI for session ${sessionId}...`);

    for (let i = 1; i <= targetCount; i++) {
      const typeIndex = (i - 1) % (allowedTypes.length || 1);
      const chosenType = allowedTypes[typeIndex] || 'reading_main_idea';

      const question = await generateAIQuestionCore(
        chosenType,
        difficulty as DifficultyLevel,
        i,
        exam,
        sessionId
      );

      generated.push(question);
      syncToSupabase('generated_questions', question);
    }

    session.questions = generated;
    session.currentIndex = 1;
    session.currentDifficulty = difficulty as DifficultyLevel;
    syncToSupabase('exam_sessions', session);

    console.log(`[Batch Init] Successfully generated ${generated.length} AI questions for session ${sessionId}`);
    res.json({ success: true, questions: generated });
  } catch (error: any) {
    console.error('Error in batch-init questions:', error);
    res.status(500).json({ error: error.message });
  }
});

// Adaptive Pipeline Triggered after 5 Questions: Evaluates accuracy and synthesizes questions 6..total via AI
app.post('/api/exam/adaptive-pipeline', async (req, res) => {
  try {
    const { sessionId, examId, fromIndex = 6 } = req.body;
    const session = sessions[sessionId];
    const exam = examConfigs.find((e) => e.id === examId);

    if (!session || !exam) {
      return res.status(404).json({ error: 'Session or Exam not found' });
    }

    // Evaluate accuracy on questions answered so far
    const answersList = Object.values(session.answers);
    const answeredCount = answersList.length;
    const correctCount = answersList.filter((a) => a.isCorrect).length;
    const accuracy = answeredCount > 0 ? correctCount / answeredCount : 0.6;

    // Adapt difficulty for subsequent questions
    let adaptedDifficulty: DifficultyLevel = 2;
    if (accuracy >= 0.8) {
      adaptedDifficulty = 4;
    } else if (accuracy >= 0.6) {
      adaptedDifficulty = 3;
    } else if (accuracy < 0.4) {
      adaptedDifficulty = 1;
    }

    console.log(`[Adaptive Engine] Live accuracy: ${(accuracy * 100).toFixed(1)}% (${correctCount}/${answeredCount}). Adapted difficulty: Level ${adaptedDifficulty}`);

    const totalQuestions = exam.totalQuestions || 12;
    const allowedTypes = exam.allowedTypes.filter((t) => !t.startsWith('essay_'));
    const newQuestions: Question[] = [];

    for (let idx = fromIndex; idx <= totalQuestions; idx++) {
      // If question already exists, do not duplicate
      if (session.questions.some((q) => q.index === idx)) continue;

      const typeIndex = (idx - 1) % (allowedTypes.length || 1);
      const chosenType = allowedTypes[typeIndex] || 'math_single';

      const question = await generateAIQuestionCore(
        chosenType,
        adaptedDifficulty,
        idx,
        exam,
        sessionId
      );

      session.questions.push(question);
      newQuestions.push(question);
      syncToSupabase('generated_questions', question);
    }

    syncToSupabase('exam_sessions', session);
    res.json({ success: true, newQuestions, totalReady: session.questions.length });
  } catch (error: any) {
    console.error('Error in adaptive pipeline:', error);
    res.status(500).json({ error: error.message });
  }
});

// AI Adaptive Question Generation
app.post('/api/exam/generate-next-question', async (req, res) => {
  try {
    const {
      sessionId,
      examId,
      currentIndex,
      currentDifficulty,
      allowedTypes,
      basePrompt,
      stylePreset,
      styleCustomConstraint,
      recentAnswers,
      aiModel,
    } = req.body;

    const exam = examConfigs.find((e) => e.id === examId);

    // Calculate Adaptive Difficulty from last 3 answers
    let nextDifficulty = currentDifficulty || exam?.initialDifficulty || 2;
    if (recentAnswers && recentAnswers.length >= 3) {
      const last3 = recentAnswers.slice(-3);
      const correctCount = last3.filter(Boolean).length;
      if (correctCount === 3 && nextDifficulty < 4) {
        nextDifficulty = (nextDifficulty + 1) as any;
      } else if (correctCount <= 1 && nextDifficulty > 1) {
        nextDifficulty = (nextDifficulty - 1) as any;
      }
    }

    const typesPool = (
      allowedTypes && allowedTypes.length > 0 ? allowedTypes : exam?.allowedTypes || []
    ).filter((t: string) => !t.startsWith('essay_'));

    const selectedType =
      typesPool.length > 0
        ? typesPool[Math.floor(Math.random() * typesPool.length)]
        : 'reading_main_idea';

    const question = await generateAIQuestionCore(
      selectedType,
      nextDifficulty as DifficultyLevel,
      currentIndex,
      exam,
      sessionId,
      basePrompt
    );

    if (sessionId && sessions[sessionId]) {
      const existingIdx = sessions[sessionId].questions.findIndex((q) => q.index === currentIndex);
      if (existingIdx !== -1) {
        sessions[sessionId].questions[existingIdx] = question;
      } else {
        sessions[sessionId].questions.push(question);
      }
      sessions[sessionId].currentIndex = currentIndex;
      sessions[sessionId].currentDifficulty = nextDifficulty;
      syncToSupabase('generated_questions', question);
    }

    res.json(question);
  } catch (error: any) {
    console.error('Error generating question:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate Essay Prompt & Passage
app.post('/api/exam/generate-essay-prompt', async (req, res) => {
  const { examId } = req.body;
  const exam = examConfigs.find((e) => e.id === examId);

  const systemPrompt = `You are a College Board PTW Essay question creator.
${exam?.basePrompt || ''}
Output ONLY a JSON object:
{
  "topic": "The essay prompt asking the student to analyze the persuasive argument",
  "readingMaterial": "A 180-250 word compelling essay or speech expressing a clear thesis on a cultural, ethical, or technological issue."
}`;

  const userPrompt = `Generate an authentic Digital PTW Essay prompt based on instructions: ${
    exam?.essayPromptInstruction || 'Analyze how an author builds an argument.'
  }`;

  try {
    const rawAiText = await generateWithAI(
      systemPrompt,
      userPrompt,
      exam?.aiModel || HARDCODED_PRIMARY_MODEL
    );
    const parsed = cleanAndParseJSON(rawAiText);
    res.json(parsed);
  } catch {
    res.json({
      topic:
        'Write an analytical essay in which you explain how the author builds an argument to persuade their audience that digital connectivity must be balanced with sustained offline reflection.',
      readingMaterial: `In an era defined by constant hyper-connectivity, the human capacity for deep contemplative reflection is undergoing a profound transformation. Neuroscientific research demonstrates that continuous digital notifications fragment attentional bandwidth, preventing individuals from engaging in the slow, iterative synthesis required for authentic innovation.

When philosopher and author Julian Vance noted that "quietude is the forge of conviction," he was not advocating for technophobic withdrawal, but rather for deliberate intellectual sanctuary. True societal progress demands not merely the rapid aggregation of digitized data, but the moral and philosophical discernment that only unhurried contemplation can foster. By reclaiming intentional spaces of silence, we preserve our essential humanity.`,
    });
  }
});

// AI Essay Grading
app.post('/api/exam/grade-essay', async (req, res) => {
  try {
    const { sessionId, essayTopic, readingMaterial, studentEssay, examId } = req.body;
    const exam = examConfigs.find((e) => e.id === examId);
    const cleanEssay = (studentEssay || '').trim();
    const wordCount = cleanEssay ? cleanEssay.split(/\s+/).filter(Boolean).length : 0;

    const systemPrompt = `You are an expert College Board Digital PTW Essay Grader.
${exam?.basePrompt || ''}
Evaluate the student's analytical essay strictly according to the Official PTW 3-dimension 8-point rubric:
1. Reading (1-8): How well the student demonstrates comprehension of the source text, central argument, and supporting details.
2. Analysis (1-8): How effectively the student evaluates the author's reasoning, evidence, rhetorical strategies, appeals (ethos, pathos, logos), and stylistic devices.
3. Writing (1-8): How skillfully the student uses formal English, sentence variety, precise academic diction, cohesive paragraph organization, and standard grammar.
Total Score: Reading + Analysis + Writing (3-24).

Grading Rubric Style: ${exam?.essayGradingRubric || 'standard'}.

You MUST output ONLY a valid JSON object matching this schema:
{
  "scoreReading": 6,
  "scoreAnalysis": 6,
  "scoreWriting": 7,
  "totalScore": 19,
  "strengths": ["Clear thesis identifying core rhetorical strategies", "Direct textual integration with accurate citations", "Strong logical transitions"],
  "weaknesses": ["Analysis could examine emotional appeals more thoroughly", "Conclusion briefly restates claims without synthesizing broader impact"],
  "suggestions": "Analyze the specific impact of the author's metaphorical language on the reader to reach the top 8/8 Analysis band.",
  "detailedFeedback": "The essay demonstrates thorough comprehension of the passage with well-structured supporting paragraphs."
}`;

    const userPrompt = `PROMPT:\n${essayTopic}\n\n${
      readingMaterial ? `READING MATERIAL:\n${readingMaterial}\n\n` : ''
    }STUDENT ESSAY (${wordCount} words):\n${cleanEssay || '[NO ESSAY SUBMITTED]'}`;

    let rubricResult: any = null;

    if (wordCount < 10) {
      // Immediate minimum score for blank or near-blank submissions
      rubricResult = {
        scoreReading: 1,
        scoreAnalysis: 1,
        scoreWriting: 1,
        totalScore: 3,
        strengths: cleanEssay ? ['Submission recorded'] : ['No essay text submitted'],
        weaknesses: [
          'Essay is too brief or blank to evaluate analytical competence',
          'Missing thesis statement, textual citations, and body development',
        ],
        suggestions:
          'Write a complete 300+ word analytical response identifying the author’s central claim and 2-3 specific rhetorical strategies.',
        detailedFeedback:
          'The response lacks sufficient text to demonstrate comprehension, analysis, or written expression.',
      };
    } else {
      try {
        const rawAiText = await generateWithAI(
          systemPrompt,
          userPrompt,
          exam?.aiModel || HARDCODED_PRIMARY_MODEL
        );
        const parsed = cleanAndParseJSON(rawAiText);
        if (parsed && typeof parsed === 'object') {
          const r = Math.max(1, Math.min(8, Math.round(Number(parsed.scoreReading) || 5)));
          const a = Math.max(1, Math.min(8, Math.round(Number(parsed.scoreAnalysis) || 5)));
          const w = Math.max(1, Math.min(8, Math.round(Number(parsed.scoreWriting) || 5)));
          rubricResult = {
            scoreReading: r,
            scoreAnalysis: a,
            scoreWriting: w,
            totalScore: r + a + w,
            strengths: Array.isArray(parsed.strengths) && parsed.strengths.length > 0
              ? parsed.strengths
              : ['Demonstrates comprehension of the prompt topic', 'Maintains formal academic tone'],
            weaknesses: Array.isArray(parsed.weaknesses) && parsed.weaknesses.length > 0
              ? parsed.weaknesses
              : ['Could deepen analysis of specific rhetorical techniques'],
            suggestions: parsed.suggestions || 'Include direct textual quotations followed by detailed analysis of their persuasive effect.',
            detailedFeedback: parsed.detailedFeedback || 'The essay demonstrates solid engagement with the prompt and structured organization.',
          };
        }
      } catch (aiErr) {
        console.warn('[AI Essay Grading] AI call failed, computing dynamic rubric:', aiErr);
      }

      if (!rubricResult) {
        // Dynamic realistic grading based on linguistic & rhetorical analysis
        const lower = cleanEssay.toLowerCase();
        const hasRhetoric = /rhetoric|ethos|pathos|logos|metaphor|diction|appeal|persuade|evidence|claim|reasoning|author|argument/i.test(lower);
        const paragraphs = cleanEssay.split(/\n\s*\n/).filter((p) => p.trim().length > 30).length;

        let baseReading = wordCount > 350 ? 7 : wordCount > 220 ? 6 : wordCount > 120 ? 5 : wordCount > 60 ? 3 : 2;
        let baseAnalysis = wordCount > 350 && hasRhetoric ? 7 : wordCount > 220 && hasRhetoric ? 6 : wordCount > 140 ? 5 : wordCount > 60 ? 3 : 2;
        let baseWriting = paragraphs >= 3 && wordCount > 250 ? 7 : wordCount > 180 ? 6 : wordCount > 100 ? 5 : wordCount > 50 ? 3 : 2;

        if (hasRhetoric && baseAnalysis < 8) baseAnalysis = Math.min(8, baseAnalysis + 1);
        if (paragraphs >= 4 && baseWriting < 8) baseWriting = Math.min(8, baseWriting + 1);

        rubricResult = {
          scoreReading: baseReading,
          scoreAnalysis: baseAnalysis,
          scoreWriting: baseWriting,
          totalScore: baseReading + baseAnalysis + baseWriting,
          strengths: [
            hasRhetoric
              ? 'Engages with author’s rhetorical strategy and persuasive devices'
              : 'Directly addresses the central prompt topic',
            paragraphs >= 3
              ? 'Clear multi-paragraph organization with distinct structural sections'
              : 'Expresses core viewpoints with consistent academic vocabulary',
          ],
          weaknesses: [
            wordCount < 300
              ? `Essay length (${wordCount} words) is below the recommended 350-500 word threshold for top band depth`
              : 'Could incorporate more nuanced counter-perspective analysis',
            paragraphs < 3
              ? 'Paragraph structure could be more explicitly divided into intro, body evidence, and conclusion'
              : 'Transitions between body paragraphs could be further strengthened',
          ],
          suggestions:
            'Focus on quoting specific phrases and explaining how those exact linguistic choices influence the audience’s emotional or intellectual stance.',
          detailedFeedback: `This ${wordCount}-word response demonstrates ${
            baseReading >= 6 ? 'strong' : baseReading >= 4 ? 'competent' : 'developing'
          } comprehension and analytical writing.`,
        };
      }
    }

    rubricResult.gradedAt = new Date().toISOString();

    if (sessionId && sessions[sessionId]) {
      sessions[sessionId].essaySubmission = {
        essayTopic,
        readingMaterial,
        studentEssay: cleanEssay,
        wordCount,
        rubric: rubricResult,
      };
      syncToSupabase('essay_submissions', sessions[sessionId].essaySubmission);
    }

    res.json(rubricResult);
  } catch (error: any) {
    console.error('Error grading essay:', error);
    res.status(500).json({ error: error.message });
  }
});

// Human Admin Review/Override of AI Essay Grade
app.post('/api/exam/review-human', (req, res) => {
  const { sessionId, adjustedScore, humanFeedback } = req.body;
  const session = sessions[sessionId];
  if (!session || !session.essaySubmission) {
    return res.status(404).json({ error: 'Session or essay submission not found' });
  }

  if (session.essaySubmission.rubric) {
    session.essaySubmission.rubric.humanAdjustedScore = Number(adjustedScore);
    session.essaySubmission.rubric.humanFeedback = humanFeedback;
  }

  res.json({ success: true, essaySubmission: session.essaySubmission });
});

// Submit Answer & Auto Evaluate
app.post('/api/exam/submit-answer', (req, res) => {
  const {
    sessionId,
    questionId,
    studentAnswer,
    timeSpentSeconds,
    flagged,
    eliminatedChoices,
    notes,
  } = req.body;
  const session = sessions[sessionId];
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const question = session.questions.find((q) => q.id === questionId || String(q.index) === String(questionId));
  let isCorrect = false;

  if (question && studentAnswer !== undefined && studentAnswer !== '') {
    if (Array.isArray(question.correctAnswer)) {
      const correctArr = [...question.correctAnswer].sort().join(',').toLowerCase();
      const studentArr = Array.isArray(studentAnswer)
        ? [...studentAnswer].sort().join(',').toLowerCase()
        : String(studentAnswer).trim().toLowerCase();
      isCorrect = correctArr === studentArr;
    } else {
      const cAns = String(question.correctAnswer).trim().toLowerCase();
      const sAns = String(studentAnswer || '').trim().toLowerCase();
      isCorrect = cAns === sAns;
    }
  }

  const answerPayload: StudentAnswer = {
    questionId,
    studentAnswer,
    isCorrect,
    timeSpentSeconds: timeSpentSeconds || 0,
    flagged: Boolean(flagged),
    eliminatedChoices: eliminatedChoices || [],
    notes: notes || '',
  };

  session.answers[questionId] = answerPayload;
  if (question) {
    session.answers[question.id] = answerPayload;
  }

  saveLocalDb();
  syncToSupabase('student_answers', {
    session_id: sessionId,
    question_id: questionId,
    student_id: session.studentId,
    student_answer: Array.isArray(studentAnswer) ? studentAnswer.join(',') : String(studentAnswer),
    is_correct: isCorrect,
    time_spent_seconds: timeSpentSeconds || 0,
    flagged: Boolean(flagged),
    eliminated_choices: eliminatedChoices || [],
    notes: notes || '',
    answered_at: new Date().toISOString(),
  });

  res.json({ success: true, isCorrect });
});

// Complete Exam & Calculate Scaled Score
app.post('/api/exam/finish', (req, res) => {
  const { sessionId, essaySubmission, answers } = req.body;
  const session = sessions[sessionId];
  if (!session) return res.status(404).json({ error: 'Session not found' });

  session.status = 'completed';
  session.endTime = new Date().toISOString();
  if (essaySubmission) {
    session.essaySubmission = essaySubmission;
  }

  // Merge client answers if provided
  if (answers && typeof answers === 'object') {
    session.answers = { ...session.answers, ...answers };
  }

  // Re-verify correctness for every question in the session
  for (const q of session.questions) {
    let ans = session.answers[q.id] || session.answers[String(q.index)];
    if (!ans) {
      ans = Object.values(session.answers).find((a: any) => a?.questionId === q.id || a?.index === q.index);
    }
    if (ans && ans.studentAnswer !== undefined && ans.studentAnswer !== '') {
      let isCorrect = false;
      if (Array.isArray(q.correctAnswer)) {
        const correctArr = [...q.correctAnswer].sort().join(',').toLowerCase();
        const studentArr = Array.isArray(ans.studentAnswer)
          ? [...ans.studentAnswer].sort().join(',').toLowerCase()
          : String(ans.studentAnswer).trim().toLowerCase();
        isCorrect = correctArr === studentArr;
      } else {
        const cAns = String(q.correctAnswer).trim().toLowerCase();
        const sAns = String(ans.studentAnswer).trim().toLowerCase();
        isCorrect = cAns === sAns;
      }
      ans.isCorrect = isCorrect;
      session.answers[q.id] = ans;
    }
  }

  // Calculate Scaled Scores (400 - 1600)
  const totalObj = session.questions.length;
  let rawCorrect = 0;
  let rwCorrect = 0;
  let rwTotal = 0;
  let mathCorrect = 0;
  let mathTotal = 0;

  const trajectory = session.questions.map((q) => {
    const ans = session.answers[q.id] || session.answers[String(q.index)];
    const ok = Boolean(ans?.isCorrect);
    if (ok) rawCorrect++;
    if (q.domain === 'math') {
      mathTotal++;
      if (ok) mathCorrect++;
    } else {
      rwTotal++;
      if (ok) rwCorrect++;
    }
    return {
      index: q.index,
      difficulty: q.difficulty,
      isCorrect: ok,
      questionType: q.type,
    };
  });

  const accuracyPct = totalObj > 0 ? Math.round((rawCorrect / totalObj) * 100) : 0;
  const overallRatio = totalObj > 0 ? rawCorrect / totalObj : 0.8;
  const rwRatio = rwTotal > 0 ? rwCorrect / rwTotal : overallRatio;
  const mathRatio = mathTotal > 0 ? mathCorrect / mathTotal : overallRatio;

  const exam = examConfigs.find((e) => e.id === session.examId || e.code === session.examCode);
  const scoringSys = exam?.scoringSystem || 'sat_1600';
  let scaledScore = 0;
  let rwScore = 0;
  let mathScore = 0;

  if (scoringSys === 'det_160') {
    // Duolingo DET 160-scale
    scaledScore = Math.min(160, Math.max(10, Math.round(10 + overallRatio * 150)));
    rwScore = Math.round(10 + rwRatio * 150);
    mathScore = Math.round(10 + mathRatio * 150);
  } else if (scoringSys === 'ielts_9') {
    // IELTS 9.0 Band scale (e.g. 7.5)
    scaledScore = Math.min(9.0, Math.max(1.0, Math.round((1.0 + overallRatio * 8.0) * 2) / 2));
    rwScore = Math.round((1.0 + rwRatio * 8.0) * 2) / 2;
    mathScore = Math.round((1.0 + mathRatio * 8.0) * 2) / 2;
  } else if (scoringSys === 'toefl_120') {
    // TOEFL 120 scale
    scaledScore = Math.min(120, Math.max(0, Math.round(overallRatio * 120)));
    rwScore = Math.round(rwRatio * 60);
    mathScore = Math.round(mathRatio * 60);
  } else if (scoringSys === 'percentage_100') {
    // Percentage 100%
    scaledScore = accuracyPct;
    rwScore = rwTotal > 0 ? Math.round(rwRatio * 100) : accuracyPct;
    mathScore = mathTotal > 0 ? Math.round(mathRatio * 100) : accuracyPct;
  } else {
    // SAT 1600 scale (400-1600)
    rwScore = Math.round(200 + rwRatio * 600);
    mathScore = Math.round(200 + mathRatio * 600);
    scaledScore = Math.min(1600, Math.max(400, rwScore + mathScore));
  }

  session.finalScore = {
    rawCorrect,
    totalObjective: totalObj,
    accuracyPct,
    scaledScore,
    readingWritingScore: rwScore,
    mathScore,
    difficultyTrajectory: trajectory,
    timeTakenMinutes: Math.max(
      1,
      Math.round(
        (new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 60000
      )
    ),
  };

  // Update student stats
  const student = students.find((s) => s.id === session.studentId);
  if (student) {
    student.totalExamsTaken += 1;
    student.avgScore = student.avgScore
      ? Math.round((student.avgScore + scaledScore) / 2)
      : scaledScore;
  }

  saveLocalDb();
  syncToSupabase('exam_sessions', session);
  res.json({ session, scoreReport: session.finalScore });
});

// Anti-Cheat Logging
app.post('/api/anticheat/log', (req, res) => {
  const { sessionId, type, details, riskLevel } = req.body;
  const log: AntiCheatLog = {
    id: 'log_' + Math.random().toString(36).substring(2, 9),
    timestamp: new Date().toISOString(),
    type,
    details: details || 'Suspicious event detected',
    riskLevel: riskLevel || 'medium',
  };

  antiCheatLogs.unshift(log);
  if (sessionId && sessions[sessionId]) {
    sessions[sessionId].antiCheatLogs.push(log);
  }

  saveLocalDb();
  syncToSupabase('anti_cheat_logs', {
    id: log.id,
    session_id: sessionId,
    event_type: type,
    details: details || 'Suspicious event detected',
    risk_level: riskLevel || 'medium',
    occurred_at: log.timestamp,
  });
  res.json({ success: true, log });
});

app.get('/api/anticheat/logs', (req, res) => {
  res.json(antiCheatLogs);
});

// Sessions List
app.get('/api/sessions', (req, res) => {
  const list = Object.values(sessions).sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );
  res.json(list);
});

app.get('/api/sessions/:id', (req, res) => {
  const session = sessions[req.params.id];
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json(session);
});

// --- Dynamic PTW Generator (Robust Fallback) ---
function generateRichDynamicQuestion(type: string, difficulty: number, index: number) {
  if (type.startsWith('math_')) {
    if (type === 'math_grid') {
      const a = 2 + (index % 4);
      const b = 3 + (index % 3);
      return {
        domain: 'math',
        type: 'math_grid',
        difficulty,
        passage: null,
        prompt: `A line in the $xy$-plane passes through the points $(0, ${a * 2})$ and $(${b}, ${
          a * 2 + a * b
        })$. What is the slope of the line?`,
        choices: null,
        correctAnswer: String(a),
        explanation: `Using the slope formula $m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{(${
          a * 2 + a * b
        }) - ${a * 2}}{${b} - 0} = \\frac{${a * b}}{${b}} = ${a}$.`,
      };
    }

    if (type === 'math_multi') {
      return {
        domain: 'math',
        type: 'math_multi',
        difficulty,
        passage: null,
        prompt: `Which of the following values of $x$ are solutions to the equation $(x - 3)(x + 4)(2x - 8) = 0$? (Select all that apply)`,
        choices: [
          { label: 'A', text: '3' },
          { label: 'B', text: '-4' },
          { label: 'C', text: '4' },
          { label: 'D', text: '-3' },
        ],
        correctAnswer: 'A,B,C',
        explanation: `Setting each factor to zero: $x - 3 = 0 \\Rightarrow x = 3$ (A); $x + 4 = 0 \\Rightarrow x = -4$ (B); $2x - 8 = 0 \\Rightarrow x = 4$ (C). Hence choices A, B, and C are all valid solutions.`,
      };
    }

    // math_single
    const k = (index + 2) * 3;
    return {
      domain: 'math',
      type: 'math_single',
      difficulty,
      passage: null,
      prompt: `If $\\frac{4x - 6}{2} = ${k}$, what is the value of $2x - 3$?`,
      choices: [
        { label: 'A', text: String(k) },
        { label: 'B', text: String(k * 2) },
        { label: 'C', text: String(k / 2) },
        { label: 'D', text: String(k + 3) },
      ],
      correctAnswer: 'A',
      explanation: `Dividing each term in the numerator by 2 gives $\\frac{4x - 6}{2} = 2x - 3$. Therefore, $2x - 3$ directly equals ${k}.`,
    };
  }

  // Reading & Writing Variations
  if (type === 'reading_vocab') {
    return {
      domain: 'reading_writing',
      type: 'reading_vocab',
      difficulty,
      passage: `In his 1928 treatise on acoustic engineering, Dr. Wallace noted that sound dampening materials do not merely suppress discordant resonances; they actively modulate the ambient environment to produce a singularly ________ auditory experience that enhances cognitive focus.`,
      prompt: 'Which choice completes the text with the most logical and precise word or phrase?',
      choices: [
        { label: 'A', text: 'harmonious' },
        { label: 'B', text: 'cacophonous' },
        { label: 'C', text: 'redundant' },
        { label: 'D', text: 'precarious' },
      ],
      correctAnswer: 'A',
      explanation:
        'The context discusses suppressing discordant sounds to enhance cognitive focus, requiring a positive descriptor for sound quality such as "harmonious".',
    };
  }

  if (type === 'reading_grammar' || type === 'reading_transitions') {
    return {
      domain: 'reading_writing',
      type: 'reading_transitions',
      difficulty,
      passage: `Ancient Roman aqueducts relied heavily on gravitational gradients to transport water across vast provinces. Engineers maintained precise slope ratios of mere inches per mile; ________ even slight miscalculations in elevation could cause stagnant pooling or catastrophic structural overflow.`,
      prompt: 'Which choice completes the text with the most logical transition?',
      choices: [
        { label: 'A', text: 'consequently,' },
        { label: 'B', text: 'for instance,' },
        { label: 'C', text: 'indeed,' },
        { label: 'D', text: 'nevertheless,' },
      ],
      correctAnswer: 'C',
      explanation:
        '"Indeed" emphasizes and validates the strict precision required by elaborating on the dire risks of slight elevation miscalculations.',
    };
  }

  if (type === 'reading_rhetoric') {
    const topicIdx = index % 3;
    if (topicIdx === 0) {
      return {
        domain: 'reading_writing',
        type: 'reading_rhetoric',
        difficulty,
        passage: null,
        bulletNotes: [
          'While researching an ecological topic, a student took the following notes:',
          'Mangrove forests serve as critical blue carbon sinks, sequestering carbon at up to four times the rate of terrestrial forests.',
          'Mangrove root systems trap sediment, preventing coastal erosion and providing nurseries for juvenile fish.',
          'Coastal urban development and aquaculture expansion have reduced global mangrove coverage by 35% since 1980.',
          'Reforestation projects in Southeast Asia have successfully restored over 100,000 hectares of mangrove coastline.',
        ],
        prompt: 'The student wants to emphasize the dual ecological and carbon-sequestration benefits of mangroves. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
        choices: [
          {
            label: 'A',
            text: 'Beyond storing carbon up to four times faster than terrestrial forests, mangroves stabilize coastlines and nurture marine life through their complex root systems.',
          },
          {
            label: 'B',
            text: 'Although global mangrove coverage declined by 35% since 1980, reforestation initiatives in Southeast Asia have restored over 100,000 hectares.',
          },
          {
            label: 'C',
            text: 'Mangroves are important coastal trees that trap sediment and protect developing shorelines from erosion.',
          },
          {
            label: 'D',
            text: 'Aquaculture expansion and urbanization represent major threats to global mangrove habitats.',
          },
        ],
        correctAnswer: 'A',
        explanation:
          'Choice A directly connects both the carbon sequestration rate (blue carbon sink) and the ecological habitat benefits (stabilizing coastlines and nurturing marine life).',
      };
    } else {
      return {
        domain: 'reading_writing',
        type: 'reading_rhetoric',
        difficulty,
        passage: null,
        bulletNotes: [
          'While researching deep-sea hydrothermal vents, a student took the following notes:',
          'Hydrothermal vents release mineral-rich fluids exceeding 350°C into pitch-black ocean trenches.',
          'Chemosynthetic bacteria utilize dissolved hydrogen sulfide to produce organic compounds without sunlight.',
          'Giant tube worms (Riftia pachyptila) host these bacteria in specialized symbiotic organs called trophosomes.',
          'This ecosystem forms the basis of a self-sustaining food web entirely independent of solar energy.',
        ],
        prompt: 'The student wants to explain how organisms at hydrothermal vents generate energy without sunlight. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
        choices: [
          {
            label: 'A',
            text: 'Hydrothermal vents emit mineral fluids above 350°C into dark ocean trenches where diverse marine life thrives.',
          },
          {
            label: 'B',
            text: 'Chemosynthetic bacteria synthesize organic nutrients from dissolved hydrogen sulfide, providing energy for symbiotic hosts like giant tube worms without needing sunlight.',
          },
          {
            label: 'C',
            text: 'Giant tube worms possess trophosomes that store bacteria in deep ocean hydrothermal vents.',
          },
          {
            label: 'D',
            text: 'The food web around hydrothermal vents is one of the most unique biological environments discovered on Earth.',
          },
        ],
        correctAnswer: 'B',
        explanation:
          'Choice B directly answers the rhetorical goal by describing chemosynthesis using hydrogen sulfide rather than solar radiation.',
      };
    }
  }

  if (type === 'reading_command_evidence') {
    return {
      domain: 'reading_writing',
      type: 'reading_command_evidence',
      difficulty,
      passage: `Marine biologist Dr. Elena Rostova investigated how ocean acidification affects the shell calcification rates of various bivalve species. Rostova hypothesized that species with higher organic matrix content in their shells would demonstrate greater resistance to calcium carbonate dissolution under acidic conditions (pH 7.6).`,
      dataChart: {
        title: 'Calcification Rate and Shell Organic Content in Selected Bivalves (pH 7.6)',
        headers: ['Species', 'Shell Organic Content (%)', 'Calcification Rate (% of baseline)'],
        rows: [
          ['Mytilus edulis (Blue mussel)', '2.8%', '64%'],
          ['Crassostrea virginica (Oyster)', '4.1%', '82%'],
          ['Mercenaria mercenaria (Hard clam)', '5.3%', '94%'],
          ['Argopecten irradians (Scallop)', '1.9%', '48%'],
        ],
      },
      prompt: 'Which choice best describes data from the table that support Dr. Rostova’s hypothesis?',
      choices: [
        {
          label: 'A',
          text: 'Mercenaria mercenaria, which had the highest shell organic content (5.3%), maintained the highest calcification rate (94%), whereas Argopecten irradians (1.9% organic content) dropped to 48%.',
        },
        {
          label: 'B',
          text: 'Mytilus edulis had a lower organic content than Crassostrea virginica but achieved an identical calcification rate.',
        },
        {
          label: 'C',
          text: 'All four species exhibited calcification rates that remained strictly above 50% regardless of organic content.',
        },
        {
          label: 'D',
          text: 'The calcification rate of Crassostrea virginica was lower than that of Argopecten irradians.',
        },
      ],
      correctAnswer: 'A',
      explanation:
        'Choice A accurately contrasts the species with the highest organic content (94% calcification) with the lowest organic content (48% calcification), directly supporting the hypothesis.',
    };
  }

  // Default reading_main_idea / reading_detail / reading_inference
  return {
    domain: 'reading_writing',
    type: 'reading_main_idea',
    difficulty,
    passage: `Recent planetary surveys of exoplanet Kepler-186f revealed that its atmospheric composition contains trace levels of water vapor and methane. While researchers initially attributed these signatures solely to volcanic outgassing, spectroscopic modeling demonstrates that photochemical reactions in the upper stratosphere could also produce analogous gas ratios without requiring active subsurface volcanism.`,
    prompt: 'Which choice best summarizes the main idea of the text?',
    choices: [
      {
        label: 'A',
        text: 'Atmospheric methane on Kepler-186f may stem from photochemical atmospheric processes rather than active volcanic outgassing alone.',
      },
      {
        label: 'B',
        text: 'Volcanic activity is the proven primary source of all detected atmospheric gases on Kepler-186f.',
      },
      {
        label: 'C',
        text: 'Spectroscopic modeling has ruled out the presence of water vapor in Kepler-186f’s stratosphere.',
      },
      {
        label: 'D',
        text: 'Planetary surveys are incapable of distinguishing between photochemistry and planetary habitability.',
      },
    ],
    correctAnswer: 'A',
    explanation:
      'The passage highlights that photochemical reactions provide an alternative or contributing mechanism to volcanic outgassing for the observed gas signatures.',
  };
}

// --- Start Server & Vite Integration ---
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Digital PTW AI Exam System running on http://localhost:${PORT}`);
  });
}

start();
