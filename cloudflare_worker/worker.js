/**
 * AP Microeconomics FRQ AI Grader — Cloudflare Worker
 * Zero npm dependencies. Deploy via `wrangler deploy` or Cloudflare Dashboard.
 *
 * Environment Secrets (set in Cloudflare Dashboard -> Settings -> Variables & Secrets):
 *   GEMINI_API_KEY   (required) Google AI Studio Gemini API key
 *   ACCESS_PASSCODE  (optional) Shared passcode checked against X-Passcode header
 */

const DEFAULT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash',
];

function corsHeaders(origin) {
  const allowed =
    !origin ||
    origin === 'null' ||
    origin.startsWith('http://localhost') ||
    origin.startsWith('http://127.0.0.1') ||
    origin.endsWith('.github.io');

  return {
    'Access-Control-Allow-Origin': allowed ? (origin || '*') : 'https://wendizhou0207.github.io',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Passcode',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin),
    },
  });
}

function buildGradingPrompt(payload) {
  const { exam_title, frq, student_responses } = payload;
  const partsDesc = (frq.parts || [])
    .map(
      (p) =>
        `Part (${p.part}) [${p.points || 1} pt(s)]: ${p.prompt}\n` +
        `Official Rubric: ${p.scoringGuidelines || 'Standard AP Microeconomics rubric'}\n` +
        `Student Answer: ${(student_responses && student_responses[p.part]) || '(blank)'}`
    )
    .join('\n\n');

  return `You are an official College Board AP Microeconomics Exam Reader.
Grade the student's Free-Response Question (FRQ) strictly against the official rubric and model answer.
Apply official AP Microeconomics Reader Scoring Rules:
- State & Explain: If a part asks to "explain", a correct conclusion without a valid economic explanation earns 0 pts for that point.
- Graph/Shift Descriptions: When graphing is required, verify the student explicitly states the curve(s), shift direction, new equilibrium P/Q, and shaded areas (profit/loss/DWL).
- Consistency Rule (Error Carried Forward): If a student makes an error in an earlier part, award full credit in subsequent parts if their reasoning/calculation is consistent with their earlier result.

Exam: ${exam_title || 'AP Microeconomics'}
Question: FRQ ${frq.number} — ${frq.title} (${frq.type}, ${frq.points} pts total)
Prompt Context:
${frq.promptIntro || ''}
${frq.promptBody || ''}

Official Model Answer:
${frq.modelAnswer || 'See rubric per part.'}

Student Responses by Part:
${partsDesc || `Full Response: ${(student_responses && student_responses.full) || '(blank)'}`}

Return ONLY valid JSON matching this exact schema:
{
  "total_earned": <number>,
  "total_max": ${Number(frq.points || 5)},
  "ap_band": "<e.g. 5 - Extremely Well Qualified | 4 - Well Qualified | 3 - Qualified | 2 - Possibly Qualified | 1 - No Recommendation>",
  "summary_zh": "<2-3 sentence Chinese summary of overall performance, strengths, and key errors>",
  "part_feedback": [
    {
      "part": "<a|b|c|...>",
      "earned": <number>,
      "max": <number>,
      "status": "<correct|partial|incorrect>",
      "student_quote": "<short quote or '(blank)'>",
      "rubric_rule": "<specific AP Micro rule or calculation requirement>",
      "explanation_en": "<why points were awarded or deducted>",
      "explanation_zh": "<concise Chinese explanation of right/wrong>",
      "expected_answer": "<concise correct answer / formula / graph shift>"
    }
  ],
  "top_fixes": ["<fix 1>", "<fix 2>", "<fix 3>"],
  "next_practice_focus": "<recommended Unit/topic to review next>"
}`;
}

async function callGemini(apiKey, prompt) {
  let lastErr = null;
  for (const model of DEFAULT_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return { model, report: JSON.parse(rawText) };
    }
    lastErr = `${model}: HTTP ${res.status} ${await res.text()}`;
  }
  throw new Error(lastErr || 'All Gemini models failed');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      return jsonResponse(
        {
          ok: true,
          service: 'ap-micro-grader',
          default_model: DEFAULT_MODELS[0],
          passcode_required: Boolean(env.ACCESS_PASSCODE),
          has_api_key: Boolean(env.GEMINI_API_KEY),
        },
        200,
        origin
      );
    }

    if (url.pathname === '/grade' && request.method === 'POST') {
      if (env.ACCESS_PASSCODE) {
        const provided = request.headers.get('X-Passcode') || '';
        if (provided !== env.ACCESS_PASSCODE) {
          return jsonResponse({ ok: false, error: 'Unauthorized: invalid passcode' }, 401, origin);
        }
      }
      if (!env.GEMINI_API_KEY) {
        return jsonResponse({ ok: false, error: 'Server missing GEMINI_API_KEY secret' }, 500, origin);
      }

      try {
        const payload = await request.json();
        const prompt = buildGradingPrompt(payload);
        const { model, report } = await callGemini(env.GEMINI_API_KEY, prompt);
        return jsonResponse({ ok: true, model_used: model, report }, 200, origin);
      } catch (err) {
        return jsonResponse({ ok: false, error: String(err.message || err) }, 500, origin);
      }
    }

    return jsonResponse({ ok: false, error: 'Not found' }, 404, origin);
  },
};
