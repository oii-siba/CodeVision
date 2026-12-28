import crypto from 'crypto';

const IS_DEV = process.env.NODE_ENV !== 'production';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const TTS_MODEL = 'eleven_v3';
const DEFAULT_FEMALE_VOICE_ID = 'cgSgspJ2msm6clMCkdW9'; // Jessica - Playful, Bright, Warm

const PREFERRED_VOICE_ORDER = [
  'cgSgspJ2msm6clMCkdW9',
  'hpp4J3VqNfWAUOO0d1Us',
  'Xb7hH8MSUJpSbSDYk0k2',
  'XrExE9yKIg1WjnnlVkGX',
  'EXAVITQu4vr4xnSDxMaL',
  'FGY2WhTYpPnrIDTdsKH5',
  'pFZP5JQG7iQjIQuC4Bku',
];

const rateBuckets = new Map();
const analysisCache = new Map();
const ttsCache = new Map();
let voicesCache = { data: null, fetchedAt: 0 };

let activeTtsRequests = 0;
const ttsQueue = [];
function acquireTtsSlot() {
  if (activeTtsRequests < 2) {
    activeTtsRequests++;
    return Promise.resolve();
  }
  return new Promise((resolve) => ttsQueue.push(resolve));
}
function releaseTtsSlot() {
  activeTtsRequests = Math.max(0, activeTtsRequests - 1);
  if (ttsQueue.length > 0 && activeTtsRequests < 2) {
    activeTtsRequests++;
    const next = ttsQueue.shift();
    next();
  }
}

function hashKey(obj) {
  return crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex');
}

export function checkRateLimit(req, res) {
  const ip = req.headers['x-forwarded-for'] || req.ip || 'local';
  const now = Date.now();
  const bucket = (rateBuckets.get(ip) || []).filter((ts) => now - ts < 60_000);
  if (bucket.length >= 35) {
    res.status(429).json({
      code: 'RATE_LIMIT_EXCEEDED',
      error: 'Too many requests. Please wait a few seconds and try again.',
    });
    return false;
  }
  bucket.push(now);
  rateBuckets.set(ip, bucket);
  return true;
}

function logDiagnostic(scope, code, message, extra = '', errObj = null) {
  if (!IS_DEV) return;
  const safeExtra = extra ? ` | body=${String(extra).slice(0, 300)}` : '';
  const errMeta = errObj
    ? ` | errName=${errObj.name} | errMsg=${errObj.message} | stack=${String(errObj.stack || '').split('\n').slice(0, 3).join(' <- ')}`
    : '';
  console.error(`[CodeVision:DIAG:${scope}] ${code}: ${message}${safeExtra}${errMeta}`);
}

function classifyUpstreamError(provider, status, bodyText) {
  const lower = (bodyText || '').toLowerCase();
  if (status === 401 || status === 403 || lower.includes('api_key_invalid') || lower.includes('unauthorized')) {
    return {
      httpStatus: status === 403 ? 403 : 401,
      code: 'INVALID_API_KEY',
      error: `${provider} authentication failed. Check server API key configuration.`,
    };
  }
  if (status === 404 || lower.includes('not_found') || lower.includes('model')) {
    return {
      httpStatus: 404,
      code: 'INVALID_MODEL',
      error: `${provider} model or endpoint not found.`,
    };
  }
  if (status === 429 || lower.includes('rate_limit') || lower.includes('quota') || lower.includes('concurrent_limit')) {
    return {
      httpStatus: 429,
      code: 'RATE_LIMIT_EXCEEDED',
      error: `${provider} rate limit or quota exceeded. Please wait briefly.`,
    };
  }
  if (status === 400 || status === 422) {
    const isVoiceOrLang = lower.includes('voice') || lower.includes('language');
    return {
      httpStatus: status,
      code: isVoiceOrLang ? 'UNSUPPORTED_VOICE_OR_LANGUAGE' : 'INVALID_REQUEST',
      error: `${provider} rejected the request (${status}).`,
    };
  }
  return {
    httpStatus: 502,
    code: 'UPSTREAM_SERVER_ERROR',
    error: `${provider} upstream error (${status}).`,
  };
}

export async function handleHealth(_req, res) {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  return res.status(200).json({
    ok: true,
    mode: IS_DEV ? 'development' : 'production',
    geminiConfigured: Boolean(geminiKey),
    geminiModel: GEMINI_MODEL,
    localTtsModel: 'Oomni/mithi-tiny',
  });
}

export async function handleVoices(_req, res) {
  const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();
  try {
    if (!elevenKey) {
      return res.status(503).json({
        code: 'MISSING_API_KEY',
        error: 'ELEVENLABS_API_KEY is not configured on the server.',
        voices: [],
      });
    }
    if (voicesCache.data && Date.now() - voicesCache.fetchedAt < 10 * 60_000) {
      return res.status(200).json({ voices: voicesCache.data });
    }

    const r = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': elevenKey },
    });
    if (!r.ok) {
      const txt = await r.text();
      const diag = classifyUpstreamError('ElevenLabs', r.status, txt);
      logDiagnostic('VOICES', diag.code, diag.error, txt);
      return res.status(diag.httpStatus).json({ code: diag.code, error: diag.error, voices: [] });
    }

    const json = await r.json();
    const femaleVoices = (json.voices || [])
      .filter((v) => v.labels?.gender === 'female')
      .map((v) => ({
        voice_id: v.voice_id,
        name: v.name,
        age: v.labels?.age || '',
        accent: v.labels?.accent || '',
        use_case: v.labels?.use_case || '',
        preview_url: v.preview_url || '',
      }))
      .sort((a, b) => {
        const ia = PREFERRED_VOICE_ORDER.indexOf(a.voice_id);
        const ib = PREFERRED_VOICE_ORDER.indexOf(b.voice_id);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });

    voicesCache = { data: femaleVoices, fetchedAt: Date.now() };
    return res.status(200).json({ voices: femaleVoices });
  } catch (err) {
    logDiagnostic('VOICES', 'UPSTREAM_CONNECTION_FAILED', err.message);
    return res.status(502).json({
      code: 'UPSTREAM_CONNECTION_FAILED',
      error: 'Could not reach ElevenLabs voice discovery service.',
      voices: [],
    });
  }
}

export async function handleAnalyzeTrace(req, res) {
  if (!checkRateLimit(req, res)) return;
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

  try {
    const {
      code,
      languageId,
      expLang = 'en',
      teachingMode = 'beginner',
      tracedSteps = [],
      totalStepsCount,
      finalOutput,
      timeComplexity,
      spaceComplexity,
    } = req.body || {};

    if (!code || !Array.isArray(tracedSteps) || tracedSteps.length === 0) {
      return res.status(400).json({
        code: 'INVALID_REQUEST',
        error: 'Valid code and non-empty tracedSteps are required.',
      });
    }

    if (!geminiKey) {
      logDiagnostic('AI', 'MISSING_API_KEY', 'GEMINI_API_KEY environment variable is empty.');
      return res.status(503).json({
        code: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const cacheKey = hashKey({
      code,
      languageId,
      expLang,
      teachingMode,
      firstIdx: tracedSteps[0]?.stepIndex,
      stepsLen: tracedSteps.length,
    });
    if (analysisCache.has(cacheKey)) {
      return res.status(200).json({ cached: true, ...analysisCache.get(cacheKey) });
    }

    const targetLangInstruction =
      expLang === 'bn'
        ? `Natural, sweet, conversational Indian Bengali (বাংলা) like a friendly programming teacher talking to a beginner.
Example style: "এবার কোডটা একটু মন দিয়ে দেখো। প্রথমে i-এর মান শূন্য রাখা হয়েছে। এরপর লুপটা চালু হবে। প্রতিবার লুপ চলার সময় i-এর মান এক করে বাড়বে। যখন শর্তটা আর সত্যি থাকবে না, তখন লুপ বন্ধ হয়ে যাবে।"
Keep technical words like variable, loop, array, function, pointer, recursion, stack, linked list natural, use proper Bengali script, avoid stiff textbook translations, and use short clear sentences.`
        : expLang === 'hi'
          ? 'Natural conversational Indian Hindi (हिंदी) like a friendly programming teacher talking to a beginner. Avoid overly formal textbook Hindi.'
          : 'Clear, warm, conversational beginner-friendly English like a real programming teacher.';

    const compactSteps = tracedSteps.map((s) => ({
      stepIndex: s.stepIndex,
      lineNumber: s.lineNumber,
      codeLine: s.codeLine,
      operation: s.operation,
      targetVar: s.targetVar,
      resultValue: s.resultValue,
      loopIteration: s.loopIteration ?? null,
      conditionResult: s.conditionResult ?? null,
      activeArray: s.activeArray ?? null,
      activeIndex: s.activeIndex ?? null,
      variablesBefore: s.variablesBefore,
      variablesAfter: s.variables,
      outputSoFar: s.output,
    }));

    const modeInstruction =
      teachingMode === 'advanced'
        ? 'Advanced mode: discuss internal stack/heap behavior, pointer addresses, complexity, and language semantics.'
        : teachingMode === 'intermediate'
          ? 'Intermediate mode: focus on algorithmic reasoning, control flow, and state transitions concisely.'
          : 'Beginner mode: use very simple language, real-life analogies where helpful, and explain basic operators and common mistakes clearly.';

    const prompt = `You are a warm, sweet, patient female programming teacher explaining code step by step in a video tutorial.
Language & Tone: ${targetLangInstruction}
Teaching Level: ${modeInstruction}
Keep programming keywords, variable names, and numbers in their original form (e.g. a, b, i, arr, total, 3, 8, 5, 16).

STRICT RULES:
1. NEVER invent, change, or guess execution steps or variable values. Use ONLY the exact tracedSteps provided below (total program steps: ${totalStepsCount || tracedSteps.length}).
2. For EACH step in tracedSteps, explain:
   - WHAT the current code line does and WHY it is needed.
   - HOW the operation works internally (memory allocation, array index lookup, condition check, or function call/return).
   - Exact variable values BEFORE and AFTER execution.
   - A short Common Mistake or Next Step note when relevant.
3. Write in natural spoken teaching style with short, clear sentences (no markdown symbols like ** or #).

Source Language: ${languageId}
Final Output: ${finalOutput}
Time Complexity: ${timeComplexity}, Space Complexity: ${spaceComplexity}

Code:
${code}

Exact Traced Steps (use the exact stepIndex values):
${JSON.stringify(compactSteps)}

Return ONLY valid JSON with this exact schema:
{
  "stepExplanations": [
    {
      "stepIndex": 0,
      "title": "short clear step headline in target language",
      "detail": "detailed teacher explanation covering what, why, how, and before/after values",
      "commonMistake": "1-sentence beginner mistake to avoid (optional)",
      "subtitle": "concise 1-line subtitle for the video player",
      "narration": "natural spoken sentence(s) for female teacher voice narration"
    }
  ]
}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(geminiKey)}`;

    let apiRes;
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 22_000);
      try {
        apiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.35,
              maxOutputTokens: 8192,
            },
          }),
        });
        clearTimeout(timeout);
        if (apiRes.ok || apiRes.status < 500) break;
      } catch (e) {
        clearTimeout(timeout);
        if (attempt === 1) {
          const isTimeout = e.name === 'AbortError';
          const codeName = isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_CONNECTION_FAILED';
          const msg = isTimeout ? 'Gemini AI request timed out.' : 'Failed to connect to Gemini AI service.';
          logDiagnostic('AI', codeName, msg, e.message);
          return res.status(isTimeout ? 504 : 502).json({ code: codeName, error: msg });
        }
      }
    }

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      const reqId = apiRes.headers.get('x-request-id') || apiRes.headers.get('request-id') || 'none';
      const diag = classifyUpstreamError('Gemini AI', apiRes.status, errText);
      logDiagnostic('AI', diag.code, `${diag.error} (upstreamStatus=${apiRes.status}, reqId=${reqId})`, errText);
      return res.status(diag.httpStatus).json({
        code: diag.code,
        error: diag.error,
        ...(IS_DEV ? { detail: errText.slice(0, 260) } : {}),
      });
    }

    const data = await apiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      logDiagnostic('AI', 'MALFORMED_AI_RESPONSE', 'Gemini returned non-JSON output.', rawText);
      return res.status(502).json({
        code: 'MALFORMED_AI_RESPONSE',
        error: 'Gemini returned a malformed JSON response.',
      });
    }

    if (!Array.isArray(parsed.stepExplanations)) {
      logDiagnostic('AI', 'MALFORMED_AI_RESPONSE', 'Missing stepExplanations array.');
      return res.status(502).json({
        code: 'MALFORMED_AI_RESPONSE',
        error: 'Gemini response did not include stepExplanations.',
      });
    }

    analysisCache.set(cacheKey, parsed);
    return res.status(200).json({ cached: false, ...parsed });
  } catch (err) {
    logDiagnostic('AI', 'UPSTREAM_SERVER_ERROR', err.message, '', err);
    return res.status(502).json({
      code: 'UPSTREAM_SERVER_ERROR',
      error: err.message || 'Unexpected AI analysis failure.',
    });
  }
}

export async function handleTts(req, res) {
  if (!checkRateLimit(req, res)) return;
  const elevenKey = (process.env.ELEVENLABS_API_KEY || '').trim();

  try {
    const { text, expLang = 'en', voiceId } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim() || text.length > 1000) {
      return res.status(400).json({
        code: 'INVALID_TTS_REQUEST',
        error: 'Text (1-1000 characters) is required for voice synthesis.',
      });
    }

    if (!elevenKey) {
      logDiagnostic('TTS', 'MISSING_API_KEY', 'ELEVENLABS_API_KEY environment variable is empty.');
      return res.status(503).json({
        code: 'MISSING_API_KEY',
        error: 'ELEVENLABS_API_KEY is not configured on the server.',
      });
    }

    const chosenVoiceId = voiceId || DEFAULT_FEMALE_VOICE_ID;
    const cacheKey = hashKey({ text, expLang, chosenVoiceId, modelId: TTS_MODEL });
    if (ttsCache.has(cacheKey)) {
      res.setHeader('Content-Type', 'audio/mpeg');
      return res.status(200).send(ttsCache.get(cacheKey));
    }

    await acquireTtsSlot();
    let ttsRes;
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 18_000);
        try {
          ttsRes = await fetch(
            `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(chosenVoiceId)}`,
            {
              method: 'POST',
              headers: {
                'xi-api-key': elevenKey,
                'Content-Type': 'application/json; charset=utf-8',
                Accept: 'audio/mpeg',
              },
              signal: controller.signal,
              body: JSON.stringify({
                text,
                model_id: TTS_MODEL,
                voice_settings: {
                  stability: 0.45,
                  similarity_boost: 0.78,
                  style: 0.3,
                  use_speaker_boost: true,
                },
              }),
            }
          );
          clearTimeout(timeout);
          if (ttsRes.ok || ttsRes.status < 500) break;
        } catch (e) {
          clearTimeout(timeout);
          if (attempt === 1) {
            const isTimeout = e.name === 'AbortError';
            const codeName = isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_CONNECTION_FAILED';
            const msg = isTimeout ? 'ElevenLabs TTS request timed out.' : 'Failed to connect to ElevenLabs TTS.';
            logDiagnostic('TTS', codeName, msg, e.message);
            return res.status(isTimeout ? 504 : 502).json({ code: codeName, error: msg });
          }
        }
      }
    } finally {
      releaseTtsSlot();
    }

    if (!ttsRes.ok) {
      const errText = await ttsRes.text();
      const diag = classifyUpstreamError('ElevenLabs', ttsRes.status, errText);
      const reqId = ttsRes.headers.get('request-id') || 'none';
      logDiagnostic('TTS', diag.code, `${diag.error} (upstreamStatus=${ttsRes.status}, reqId=${reqId})`, errText);
      return res.status(diag.httpStatus).json({
        code: diag.code,
        error: diag.error,
        ...(IS_DEV ? { detail: errText.slice(0, 260) } : {}),
      });
    }

    const arrayBuf = await ttsRes.arrayBuffer();
    const audioBuf = Buffer.from(arrayBuf);
    ttsCache.set(cacheKey, audioBuf);

    res.setHeader('Content-Type', 'audio/mpeg');
    return res.status(200).send(audioBuf);
  } catch (err) {
    logDiagnostic('TTS', 'UPSTREAM_SERVER_ERROR', err.message, '', err);
    return res.status(502).json({
      code: 'UPSTREAM_SERVER_ERROR',
      error: err.message || 'TTS generation failed.',
    });
  }
}
