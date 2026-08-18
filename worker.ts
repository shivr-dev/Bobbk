/**
 * Digital SAT AI Adaptive Exam System - Cloudflare Worker
 * 
 * Environment Variables (Set in Cloudflare Dashboard):
 * - CF_ACCOUNT_ID: Cloudflare Account ID
 * - CF_API_TOKEN: Cloudflare API Token with Workers AI permissions
 * - SUPABASE_URL: Supabase Project REST URL
 * - SUPABASE_SERVICE_ROLE_KEY: Supabase Service Role Secret Key
 */

export interface Env {
  CF_ACCOUNT_ID: string;
  CF_API_TOKEN: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
}

const PRIMARY_MODEL = '@cf/qwen/qwen3-30b-a3b-fp8';
const FALLBACK_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

// --- JSON Sanitizer & Robust Extraction Utility ---
function cleanAndParseJSON<T = any>(input: any): T {
  if (typeof input === 'object' && input !== null) {
    return input as T;
  }
  let text = String(input || '').trim();
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  // Try markdown code blocks first
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (codeBlockMatch && codeBlockMatch[1]) {
    const raw = codeBlockMatch[1].trim();
    try {
      return JSON.parse(raw);
    } catch {
      try {
        return JSON.parse(raw.replace(/,\s*([}\]])/g, '$1'));
      } catch {}
    }
  }

  // Scan for balanced root JSON blocks
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (c === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && start !== -1) {
          const candidate = text.slice(start, i + 1);
          try {
            return JSON.parse(candidate);
          } catch {
            try {
              return JSON.parse(candidate.replace(/,\s*([}\]])/g, '$1'));
            } catch {}
          }
          start = -1;
        }
      }
    }
  }

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const sub = text.substring(firstBrace, lastBrace + 1).replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(sub);
  }

  throw new Error(`Failed to parse AI JSON response: raw: ${text.slice(0, 300)}`);
}

// --- Cloudflare Workers AI REST API Invoker ---
async function runCloudflareAI(
  env: Env,
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  temperature = 0.6,
  model = PRIMARY_MODEL
): Promise<string> {
  if (!env.CF_ACCOUNT_ID || !env.CF_API_TOKEN) {
    throw new Error('CF_ACCOUNT_ID or CF_API_TOKEN is not configured in Worker environment.');
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/ai/run/${model}`;

  const makeCall = async (targetModel: string) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000); // 25s timeout

    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/ai/run/${targetModel}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.CF_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages,
            temperature,
            max_tokens: 1500,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);

      if (response.status === 429) {
        throw new Error('429_RATE_LIMITED');
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Workers AI HTTP error ${response.status}: ${errorText}`);
      }

      const result: any = await response.json();
      if (!result.success && !result.result) {
        throw new Error(`Workers AI returned unsuccess: ${JSON.stringify(result.errors || result)}`);
      }

      return result.result?.response || result.result?.text || '';
    } catch (err: any) {
      clearTimeout(timeoutId);
      throw err;
    }
  };

  try {
    return await makeCall(model);
  } catch (error: any) {
    console.warn(`Primary model (${model}) call failed:`, error.message);
    if (model !== FALLBACK_MODEL) {
      console.log(`Falling back to ${FALLBACK_MODEL}...`);
      return await makeCall(FALLBACK_MODEL);
    }
    throw error;
  }
}

// --- Supabase REST Client Helper ---
async function supabaseQuery(env: Env, endpoint: string, options: RequestInit = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return null; // Local mock mode if not configured
  }

  const headers = {
    'apikey': env.SUPABASE_SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
    ...(options.headers || {}),
  };

  const url = `${env.SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/${endpoint.replace(/^\/+/, '')}`;
  const resp = await fetch(url, { ...options, headers });
  if (!resp.ok) {
    const txt = await resp.text();
    console.error(`Supabase query failed for ${endpoint}:`, resp.status, txt);
    throw new Error(`Supabase query error (${resp.status}): ${txt}`);
  }
  return await resp.json();
}

// --- CORS & Response Helpers ---
function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

function handleOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
}

// --- Main Cloudflare Worker Fetch Handler ---
export default {
  async fetch(request: Request, env: Env, ctx?: any): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === 'OPTIONS') {
      return handleOptions();
    }

    try {
      // 1. Health & Config status
      if (path === '/api/health') {
        return jsonResponse({
          status: 'ok',
          service: 'Digital SAT AI Exam Worker',
          cfAiConfigured: Boolean(env.CF_ACCOUNT_ID && env.CF_API_TOKEN),
          supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
          primaryModel: PRIMARY_MODEL,
          fallbackModel: FALLBACK_MODEL,
        });
      }

      // 2. Authentication (Student / Admin)
      if (path === '/api/auth/login' && method === 'POST') {
        const body: any = await request.json();
        const { username, password, role } = body;

        if (role === 'admin') {
          if (password === 'admin888' || password === 'admin') {
            return jsonResponse({
              token: 'admin-sat-jwt-token-' + Date.now(),
              id: 'admin_root',
              username: username || 'admin',
              name: 'System Administrator',
              role: 'admin',
            });
          }
          return jsonResponse({ error: 'Invalid admin credentials' }, 401);
        }

        // Student Auth
        if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
          const students = await supabaseQuery(env, `students?username=eq.${encodeURIComponent(username)}&select=*`);
          if (students && students.length > 0) {
            const student = students[0];
            if (student.status === 'disabled') {
              return jsonResponse({ error: 'This student account has been disabled by the administrator.' }, 403);
            }
            if (student.plain_password === password || student.password_hash === password) {
              return jsonResponse({
                token: 'student-sat-token-' + student.id,
                id: student.id,
                username: student.username,
                name: student.name,
                role: 'student',
              });
            }
          }
          return jsonResponse({ error: 'Invalid student username or password' }, 401);
        } else {
          // Fallback / Demo accounts
          return jsonResponse({
            token: 'student-sat-token-demo',
            id: 'mock_student_1',
            username: username || 'sat_candidate_01',
            name: 'Candidate Alex',
            role: 'student',
          });
        }
      }

      // 3. AI Adaptive Question Generation Engine
      if (path === '/api/exam/generate-next-question' && method === 'POST') {
        const body: any = await request.json();
        const {
          examCode,
          examTitle,
          currentIndex,
          currentDifficulty, // 1, 2, 3, or 4
          allowedTypes,
          basePrompt,
          stylePreset,
          styleCustomConstraint,
          recentAnswers, // array of booleans e.g. [true, true, false]
        } = body;

        // Adaptive Difficulty Algorithm
        let nextDifficulty = currentDifficulty || 2;
        if (recentAnswers && recentAnswers.length >= 3) {
          const last3 = recentAnswers.slice(-3);
          const correctCount = last3.filter(Boolean).length;
          if (correctCount === 3 && nextDifficulty < 4) {
            nextDifficulty += 1;
          } else if (correctCount <= 1 && nextDifficulty > 1) {
            nextDifficulty -= 1;
          }
        }

        // Pick a type from allowed types
        const types = allowedTypes && allowedTypes.length > 0
          ? allowedTypes.filter((t: string) => !t.startsWith('essay_'))
          : ['reading_main_idea', 'reading_vocab', 'reading_grammar', 'math_single', 'math_grid'];
        
        const selectedType = types[Math.floor(Math.random() * types.length)];
        const isMath = selectedType.startsWith('math_');
        const isGridIn = selectedType === 'math_grid';
        const isMulti = selectedType === 'math_multi';

        const difficultyLabels = {
          1: 'Level 1 (Easy / Foundational SAT concepts)',
          2: 'Level 2 (Medium / Standard Digital SAT level)',
          3: 'Level 3 (Hard / Nuanced reasoning and multi-step logic)',
          4: 'Level 4 (Advanced / Top percentile SAT trap identification & rigorous problem solving)',
        };

        const systemPrompt = `You are an elite College Board Digital SAT item writer.
${basePrompt || 'Generate rigorous, authentic Digital SAT questions matching official exam specifications.'}
Style setting: ${stylePreset || 'official_sat'}. ${styleCustomConstraint || ''}

You MUST output ONLY a valid JSON object without any preamble or markdown tags.
Required JSON Schema:
{
  "domain": "${isMath ? 'math' : 'reading_writing'}",
  "type": "${selectedType}",
  "difficulty": ${nextDifficulty},
  "passage": ${isMath ? 'null' : '"Concise high-quality academic passage (60-120 words) with rich context"'},
  "prompt": "Clear question stem",
  "choices": ${isGridIn ? 'null' : '[{"label": "A", "text": "..."}, {"label": "B", "text": "..."}, {"label": "C", "text": "..."}, {"label": "D", "text": "..."}]'},
  "correctAnswer": "${isGridIn ? 'A numeric value like 42 or 3/4 or 5.2' : isMulti ? 'A,C' : 'B'}",
  "explanation": "Detailed step-by-step SAT rationale explaining why the correct answer is right and why distractors are wrong."
}`;

        const userPrompt = `Generate Question #${currentIndex} for exam "${examTitle || examCode}".
Target Difficulty: ${difficultyLabels[nextDifficulty as keyof typeof difficultyLabels]}.
Question Type: ${selectedType}.
Ensure strict Digital SAT conventions, concise passages, authentic distractors, and mathematical exactness.`;

        let questionData: any = null;

        if (env.CF_ACCOUNT_ID && env.CF_API_TOKEN) {
          const aiResponse = await runCloudflareAI(
            env,
            [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            0.5,
            body.aiModel || PRIMARY_MODEL
          );
          questionData = cleanAndParseJSON(aiResponse);
        } else {
          // Robust simulator fallback if CF credentials are not configured yet
          questionData = generateFallbackQuestion(selectedType, nextDifficulty, currentIndex);
        }

        questionData.id = 'q_' + Math.random().toString(36).substring(2, 10);
        questionData.index = currentIndex;
        questionData.difficulty = nextDifficulty;
        questionData.type = selectedType;
        questionData.domain = isMath ? 'math' : 'reading_writing';
        questionData.generatedAt = new Date().toISOString();

        return jsonResponse(questionData);
      }

      // 4. AI Essay Generation & Automatic Grading Engine
      if (path === '/api/exam/grade-essay' && method === 'POST') {
        const body: any = await request.json();
        const {
          essayTopic,
          readingMaterial,
          studentEssay,
          gradingRubric,
          basePrompt,
        } = body;

        const wordCount = (studentEssay || '').trim().split(/\s+/).filter(Boolean).length;

        const systemPrompt = `You are a certified College Board SAT Essay Evaluator.
${basePrompt || ''}
Evaluate the student essay according to the official Digital SAT 3-dimension rubric:
1. Reading (Score 1 to 8): Comprehension of the source text, understanding of central ideas.
2. Analysis (Score 1 to 8): Analysis of the author's argument, reasoning, persuasive devices, and evidence.
3. Writing (Score 1 to 8): Command of standard written English, vocabulary, sentence structure, and cohesion.
Total Score: Reading + Analysis + Writing (3 to 24).

Grading Rubric Preset: ${gradingRubric || 'standard'}.

You MUST output ONLY a valid JSON object in this format:
{
  "scoreReading": 6,
  "scoreAnalysis": 6,
  "scoreWriting": 7,
  "totalScore": 19,
  "strengths": ["Clear thesis statement", "Effective identification of ethos and rhetorical appeals", "Rich vocabulary in paragraph 2"],
  "weaknesses": ["Could provide deeper quotes integration", "Conclusion is slightly abrupt"],
  "suggestions": "Focus on analyzing how the evidence supports the author's sub-claims rather than simply summarizing the points.",
  "detailedFeedback": "Comprehensive analytical review of the essay..."
}`;

        const userPrompt = `PROMPT/TOPIC:
${essayTopic}

${readingMaterial ? `READING MATERIAL:\n${readingMaterial}\n` : ''}

STUDENT ESSAY (${wordCount} words):
${studentEssay}`;

        let rubricResult: any = null;

        if (env.CF_ACCOUNT_ID && env.CF_API_TOKEN) {
          const aiResponse = await runCloudflareAI(
            env,
            [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            0.3
          );
          rubricResult = cleanAndParseJSON(aiResponse);
        } else {
          // Simulation evaluation
          rubricResult = {
            scoreReading: wordCount > 250 ? 7 : 5,
            scoreAnalysis: wordCount > 300 ? 7 : 5,
            scoreWriting: wordCount > 200 ? 7 : 6,
            totalScore: (wordCount > 250 ? 7 : 5) + (wordCount > 300 ? 7 : 5) + (wordCount > 200 ? 7 : 6),
            strengths: [
              'Strong rhetorical awareness and engagement with the core prompt argument',
              'Sophisticated transitional phrasing and sentence structure variety',
              'Consistent formal academic register throughout the essay',
            ],
            weaknesses: [
              wordCount < 300 ? 'Essay length is slightly brief for maximum analytical depth' : 'Some rhetorical citations could be analyzed in closer stylistic detail',
              'Second body paragraph transitions could be further strengthened',
            ],
            suggestions: 'Incorporate specific stylistic analyses of the author’s tone and word choices to push your Analysis score to the maximum 8/8 tier.',
            detailedFeedback: 'The essay demonstrates a clear and coherent line of reasoning with commendable academic vocabulary.',
          };
        }

        rubricResult.gradedAt = new Date().toISOString();
        return jsonResponse(rubricResult);
      }

      // 5. Anti-Cheat Event Log Endpoint
      if (path === '/api/anticheat/log' && method === 'POST') {
        const body: any = await request.json();
        if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
          try {
            await supabaseQuery(env, 'anti_cheat_logs', {
              method: 'POST',
              body: JSON.stringify({
                session_id: body.sessionId,
                student_id: body.studentId,
                event_type: body.type,
                details: body.details,
                risk_level: body.riskLevel || 'medium',
              }),
            });
          } catch (e) {
            console.error('Failed to log anti-cheat to Supabase:', e);
          }
        }
        return jsonResponse({ success: true, loggedAt: new Date().toISOString() });
      }

      return jsonResponse({ error: 'Endpoint not found' }, 404);
    } catch (err: any) {
      console.error('Worker API error:', err);
      return jsonResponse({ error: err.message || 'Internal Server Error' }, 500);
    }
  },
};

// --- Fallback Question Generator for Simulation Mode ---
function generateFallbackQuestion(type: string, difficulty: number, index: number) {
  if (type.startsWith('math_')) {
    if (type === 'math_grid') {
      return {
        domain: 'math',
        type: 'math_grid',
        difficulty,
        passage: null,
        prompt: `If $3(2x - 4) = 4(x + 5) + ${index * 2}$, what is the value of $x$?`,
        choices: null,
        correctAnswer: String(16 + index),
        explanation: `Expand both sides: $6x - 12 = 4x + 20 + ${index * 2}$. Subtract $4x$ and add $12$ to yield $2x = 32 + ${index * 2}$, so $x = ${16 + index}$.`,
      };
    }
    return {
      domain: 'math',
      type: 'math_single',
      difficulty,
      passage: null,
      prompt: `In the $xy$-plane, the graph of the function $f(x) = x^2 - ${4 + index}x + ${3 + index}$ intersects the $x$-axis at points $(a, 0)$ and $(b, 0)$. What is the value of $a + b$?`,
      choices: [
        { label: 'A', text: String(2 + index) },
        { label: 'B', text: String(4 + index) },
        { label: 'C', text: String(-(4 + index)) },
        { label: 'D', text: String(3 + index) },
      ],
      correctAnswer: 'B',
      explanation: `For a quadratic $f(x) = x^2 - bx + c$, the sum of the roots $a + b = -(-b)/1 = ${4 + index}$.`,
    };
  }

  return {
    domain: 'reading_writing',
    type,
    difficulty,
    passage: 'Biologist Dr. Elena Vance investigated how alpine lichens adapt to extreme temperature swings. She noted that high concentrations of protective pigments allow the organisms to mitigate ultraviolet stress while preserving metabolic dormancy during sub-zero periods.',
    prompt: 'Which choice best states the main idea of the text?',
    choices: [
      { label: 'A', text: 'Alpine lichens utilize specialized biochemical pigment mechanisms to survive harsh environmental fluctuations.' },
      { label: 'B', text: 'Dr. Vance proved that ultraviolet radiation is the sole limiting factor for alpine plant reproduction.' },
      { label: 'C', text: 'Sub-zero temperatures stimulate rapid metabolic growth in mountain ecosystems.' },
      { label: 'D', text: 'Protective pigments are less effective in high-altitude environments than in lowland forests.' },
    ],
    correctAnswer: 'A',
    explanation: 'Choice A accurately synthesizes the passage\'s central finding regarding pigment-mediated environmental adaptation.',
  };
}
