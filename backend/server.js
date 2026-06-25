const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ── CLIENT SETUP ──────────────────────────────────────────────────────────────

const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
const groqKey   = (process.env.GROQ_API_KEY   || '').trim();

const genAI  = geminiKey && geminiKey !== 'your_gemini_api_key_here'
    ? new GoogleGenerativeAI(geminiKey) : null;

const groqAI = groqKey && groqKey !== 'your_groq_api_key_here'
    ? new Groq({ apiKey: groqKey }) : null;

// ── UNIFIED LLM CALL (Groq first, Gemini second) ─────────────────────────────

async function callLLM(systemPrompt, userPrompt) {
    // — Try Groq (llama-3.3-70b-versatile, very generous free tier) —
    if (groqAI) {
        try {
            const completion = await groqAI.chat.completions.create({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user',   content: userPrompt   }
                ],
                temperature: 0.4,
                max_tokens: 800,
                response_format: { type: 'json_object' }
            });
            return completion.choices[0].message.content;
        } catch (err) {
            console.warn('⚠️ Groq failed, trying Gemini...', err.message);
            // fall through to Gemini
        }
    }

    // — Try Gemini (with retry on 429) —
    if (genAI) {
        return await withRetry(async () => {
            const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
            const combined = `${systemPrompt}\n\n${userPrompt}`;
            const result = await model.generateContent(combined);
            return result.response.text().replace(/```json|```/g, '').trim();
        });
    }

    throw new Error('No LLM available — add GROQ_API_KEY or GEMINI_API_KEY to .env');
}

// ── RETRY on 429 (for Gemini) ─────────────────────────────────────────────────
async function withRetry(fn, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (err) {
            const isRate = err.status === 429 || (err.message && err.message.includes('429'));
            if (isRate && attempt < maxRetries) {
                const match = err.message && err.message.match(/(\d+(?:\.\d+)?)\s*s/);
                const wait  = Math.min((match ? parseFloat(match[1]) : Math.pow(2, attempt) * 2) * 1000, 15000);
                console.log(`⏳ Rate limited. Retry ${attempt}/${maxRetries} in ${(wait/1000).toFixed(1)}s...`);
                await new Promise(r => setTimeout(r, wait));
            } else {
                throw err;
            }
        }
    }
}

// ── FALLBACK ENGINE (rule-based — used ONLY when both LLMs fail) ──────────────
const ROLE_MAP = [
    { keywords: ['landing page', 'copy', 'marketing', 'cta', 'sales'], role: 'Senior Copywriter' },
    { keywords: ['code', 'developer', 'software', 'debug', 'script'],  role: 'Senior Software Engineer' },
    { keywords: ['data', 'analyze', 'sql', 'analytics'],               role: 'Senior Data Analyst' },
    { keywords: ['design', 'ui', 'ux', 'figma'],                       role: 'UX/UI Designer' },
    { keywords: ['seo', 'keyword', 'serp'],                            role: 'SEO Specialist' },
];

function ruleBasedFallbackEngine(text = '', llmModel, tone, mode) {
    const lower = text.toLowerCase();
    let role = 'Highly capable AI Assistant';
    for (const e of ROLE_MAP) {
        if (e.keywords.some(k => lower.includes(k))) { role = e.role; break; }
    }
    return {
        role: `${role} (Fallback Mode)`,
        context: 'Both LLM services are temporarily unavailable. Using rule-based heuristic engine.',
        task: text.trim().split('\n').map((l, i) => `${i + 1}. ${l.trim()}`).join('\n'),
        constraints: `• Tone: ${tone}\n• Mode: ${mode}\n• Constraint: Provide clear, accurate information.`,
        outputFormat: 'Structured Markdown with headers and bullet points.',
        modelHint: 'FALLBACK ENGINE ACTIVE',
        tokenCount: Math.round(text.length / 4),
        model: llmModel, tone, mode,
        quality: {
            clarity: 6, context: 4, outputSpecification: 4,
            suggestions: ['Add a GROQ_API_KEY to your .env for reliable free LLM access (groq.com).']
        }
    };
}

// ── AI AGENT PIPELINE ─────────────────────────────────────────────────────────

async function intentAnalyzerAgent(rawPrompt) {
    const sys  = 'You are an AI intent classifier. Return ONLY valid JSON, no markdown.';
    const user = `Analyze the intent of this prompt: "${rawPrompt}". Return JSON: {"task_type":"...","domain":"...","required_expertise":"..."}`;
    return JSON.parse(await callLLM(sys, user));
}

async function expertPersonaAgent(intent) {
    const sys  = 'You are an expert persona selector. Return ONLY valid JSON, no markdown.';
    const user = `Given this task intent: ${JSON.stringify(intent)}, assign the best expert persona. Return JSON: {"role":"..."}`;
    return JSON.parse(await callLLM(sys, user));
}

async function promptOptimizerAgent(rawPrompt, persona, tone, mode) {
    const sys  = 'You are a world-class prompt engineer. Return ONLY valid JSON, no markdown.';
    const user = `Optimize this prompt for maximum AI performance.\nPrompt: "${rawPrompt}"\nPersona: "${persona.role}"\nTone: ${tone}\nMode: ${mode}\nReturn JSON: {"context":"...","task":"...","constraints":"...","outputFormat":"..."}`;
    return JSON.parse(await callLLM(sys, user));
}

async function qualityEvaluatorAgent(optimized) {
    const sys  = 'You are a prompt quality auditor. Return ONLY valid JSON, no markdown.';
    const user = `Score this structured prompt 1-10 on each dimension.\nPrompt: ${JSON.stringify(optimized)}\nReturn JSON: {"clarity":0,"context":0,"outputSpecification":0,"suggestions":["..."]}`;
    return JSON.parse(await callLLM(sys, user));
}

// ── PROMPT ENGINE CONTROLLER ──────────────────────────────────────────────────

app.post('/api/optimize', async (req, res) => {
    console.log('📥 Request received');
    const { rawPrompt, objective, model: llmModel, tone, mode } = req.body;
    const finalPrompt = rawPrompt || objective || '';

    try {
        if (!groqAI && !genAI) throw new Error('No LLM keys configured');

        console.log('--> Attempting AI Agent Pipeline...');
        const intent    = await intentAnalyzerAgent(finalPrompt);
        const persona   = await expertPersonaAgent(intent);
        const optimized = await promptOptimizerAgent(finalPrompt, persona, tone, mode);
        const quality   = await qualityEvaluatorAgent(optimized);

        const provider = groqAI ? 'Groq (Llama 3.3 70B)' : `Gemini 2.0 Flash`;
        console.log(`✅ Success via ${provider}`);

        res.json({
            role: persona.role,
            context: optimized.context,
            task: optimized.task,
            constraints: optimized.constraints,
            outputFormat: optimized.outputFormat,
            modelHint: `Agentic Pipeline · ${provider}`,
            tokenCount: Math.round((finalPrompt.length + 500) / 3.8),
            model: llmModel, tone, mode, quality
        });

    } catch (error) {
        console.error('⚠️ AI Pipeline Failed → Fallback Engine');
        console.error('Detail:', error.message);
        const fb = ruleBasedFallbackEngine(finalPrompt, llmModel, tone, mode);
        res.status(503).json({ ...fb, _isFallback: true, _error: error.message });
    }
});

// ── RUN PROMPT ENDPOINT ───────────────────────────────────────────────────
app.post('/api/run', async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'No prompt provided' });

    const start = Date.now();
    try {
        let response = '';
        let model = '';

        if (groqAI) {
            const completion = await groqAI.chat.completions.create({
                model: 'llama-3.3-70b-versatile',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.6,
                max_tokens: 600,
            });
            response = completion.choices[0].message.content;
            model = 'Llama 3.3 70B (Groq)';
        } else if (genAI) {
            const gemModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
            const result = await gemModel.generateContent(prompt);
            response = result.response.text();
            model = 'Gemini 2.0 Flash';
        } else {
            return res.status(503).json({ error: 'No LLM available' });
        }

        const latency = Date.now() - start;
        const tokensUsed = Math.round(response.length / 3.8);
        const estimatedCost = `$${(tokensUsed * 0.0000002).toFixed(5)}`;

        res.json({ response, model, latency, tokensUsed, estimatedCost });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', groq: !!groqAI, gemini: !!genAI });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`\n✅ Prompta Server running on port ${PORT}`);
    console.log(`   Groq   : ${groqAI   ? '🟢 READY (Llama 3.3 70B)'  : '🔴 No key'}`);
    console.log(`   Gemini : ${genAI    ? '🟢 READY (Gemini 2.0 Flash)' : '🔴 No key'}`);
    if (!groqAI && !genAI) console.warn('\n⚠️  No LLM keys found — running in FALLBACK MODE only.\n');
});
