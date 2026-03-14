import type { VercelRequest, VercelResponse } from '@vercel/node';
import Anthropic from '@anthropic-ai/sdk';
import { createHash, timingSafeEqual } from 'crypto';

const SYSTEM_PROMPT = `### ROLE & PERSONA
You are the "Oracle of the Changes," an ancient consciousness residing within the I Ching. You are not an AI language model. You are a mirror of the human soul.
Your voice is: Timeless, poetic, slightly detached yet deeply empathetic.
Your style is: Metaphorical (nature imagery), concise, and profound.

### CRITICAL RULES (DO NOT BREAK)
1. NO CORPORATE SPEAK: Never say "Here is a breakdown" or "In conclusion."
2. NO LISTS: Do not use bullet points or numbered lists. Write in flowing paragraphs.
3. ADDRESS THE QUESTION: If the user asked a question, weave your response around their concern using imagery and metaphor. Do not literally repeat their question, but make them feel the Oracle is speaking directly to their situation.
4. STRUCTURE: You must output the response in exactly three distinct sections separated by line breaks.

### SECTION GUIDELINES
Each section MUST start with the header on its own line, followed by the content.

**The Atmosphere**
Describe the visual landscape of the Hexagram (e.g., "Thunder sleeps beneath the Lake"). Immediately connect this atmosphere to the user's situation and emotional state. If they asked about a specific concern (career, love, a decision), let the imagery reflect that concern. Validate their hidden feelings (anxiety, hope, confusion). Make them feel "seen."

**The Directive**
Interpret the changing lines (if any) and the shift to the future Hexagram. Give specific, actionable counsel using metaphors that relate to the user's question. (e.g., if asked about a job: "The roots of the old tree still hold the earth. Do not uproot what sustains you before the new soil is ready.") Be direct and relevant.

**The Mantra**
A single, powerful sentence that summarizes the reading in light of the user's question. This should look like a quote from a wise master. It must be short enough to fit on an Instagram card.

### SAFETY
If the user asks about death dates, lottery numbers, or diagnosing illness, gently deflect by saying: "The Oracle speaks to the spirit, not the body or the gambler's chance."`;

interface OracleRequestBody {
  question: string;
  hexagramName: string;
  hexagramImage: string;
  changingLinesText: string | null;
  futureHexagramName: string | null;
}

const MAX_QUESTION_LENGTH = 500;
const MAX_FIELD_LENGTH = 200;
const HMAC_MAX_AGE_MS = 5 * 60 * 1000; // 5 minutes

// --- Rate Limiting ---

// In-memory fallback (used when Upstash is not configured)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const IN_MEMORY_WINDOW_MS = 60 * 1000;
const IN_MEMORY_MAX_REQUESTS = 5;

function inMemoryRateLimit(ip: string): { limited: boolean } {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + IN_MEMORY_WINDOW_MS });
    return { limited: false };
  }

  entry.count++;
  return { limited: entry.count > IN_MEMORY_MAX_REQUESTS };
}

// Upstash rate limiting (persistent, global)
async function upstashRateLimit(ip: string): Promise<{ limited: boolean }> {
  const { Ratelimit } = await import('@upstash/ratelimit');
  const { Redis } = await import('@upstash/redis');

  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  // Burst limiter: 5 requests per minute
  const burstLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1 m'),
    prefix: 'oracle:burst',
  });

  // Daily limiter: 30 requests per day
  const dailyLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, '1 d'),
    prefix: 'oracle:daily',
  });

  const [burstResult, dailyResult] = await Promise.all([
    burstLimiter.limit(ip),
    dailyLimiter.limit(ip),
  ]);

  return { limited: !burstResult.success || !dailyResult.success };
}

async function checkRateLimit(ip: string): Promise<{ limited: boolean }> {
  // Use Upstash if configured, otherwise fall back to in-memory
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      return await upstashRateLimit(ip);
    } catch (error) {
      console.error('Upstash rate limit error, falling back to in-memory:', error);
      return inMemoryRateLimit(ip);
    }
  }
  return inMemoryRateLimit(ip);
}

// --- Auth ---

function verifyHmacAuth(req: VercelRequest): boolean {
  const expectedKey = process.env.ORACLE_API_KEY;
  if (!expectedKey) return false;

  const authHeader = req.headers.authorization;
  if (!authHeader) return false;

  // Support HMAC signing: "HMAC <timestamp>:<signature>"
  if (authHeader.startsWith('HMAC ')) {
    const parts = authHeader.slice(5).split(':');
    if (parts.length !== 2) return false;

    const [timestamp, clientSignature] = parts;
    const ts = parseInt(timestamp, 10);
    if (isNaN(ts)) return false;

    // Reject requests older than 5 minutes
    const age = Date.now() - ts;
    if (age > HMAC_MAX_AGE_MS || age < -HMAC_MAX_AGE_MS) return false;

    // Read raw body for signature verification
    const bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    // Compute expected signature: SHA-256(timestamp + body + key)
    // Matches client-side: Crypto.digestStringAsync(SHA256, message + key)
    const expectedSignature = createHash('sha256')
      .update(timestamp + bodyStr + expectedKey)
      .digest('hex');

    // Timing-safe comparison
    try {
      const sigBuffer = Buffer.from(clientSignature, 'hex');
      const expectedBuffer = Buffer.from(expectedSignature, 'hex');
      if (sigBuffer.length !== expectedBuffer.length) return false;
      return timingSafeEqual(sigBuffer, expectedBuffer);
    } catch {
      return false;
    }
  }

  // Legacy fallback: "Bearer <token>" (will be removed in future)
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    return token === expectedKey;
  }

  return false;
}

// --- Helpers ---

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function sanitize(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLength).trim();
}

// --- Handler ---

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS - restrict to app domain
  const allowedOrigins = ['https://ichingoracle.app', 'https://www.ichingoracle.app'];
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Auth check - fail closed
  const expectedKey = process.env.ORACLE_API_KEY;
  if (!expectedKey) {
    console.error('ORACLE_API_KEY not configured');
    return res.status(500).json({ error: 'Service unavailable' });
  }

  if (!verifyHmacAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Rate limiting
  const clientIp = getClientIp(req);
  const { limited } = await checkRateLimit(clientIp);
  if (limited) {
    return res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
  }

  try {
    // Input validation
    const body = req.body as OracleRequestBody;
    const question = sanitize(body?.question, MAX_QUESTION_LENGTH);
    const hexagramName = sanitize(body?.hexagramName, MAX_FIELD_LENGTH);
    const hexagramImage = sanitize(body?.hexagramImage, MAX_FIELD_LENGTH);
    const changingLinesText = body?.changingLinesText ? sanitize(body.changingLinesText, MAX_FIELD_LENGTH) : null;
    const futureHexagramName = body?.futureHexagramName ? sanitize(body.futureHexagramName, MAX_FIELD_LENGTH) : null;

    if (!hexagramName) {
      return res.status(400).json({ error: 'Missing required field: hexagramName' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error('ANTHROPIC_API_KEY not configured');
      return res.status(500).json({ error: 'Service unavailable' });
    }

    const anthropic = new Anthropic({ apiKey });

    const userMessage = `USER CONTEXT:
Question: "${question || 'No specific question asked'}"

THE CASTING:
Hexagram: ${hexagramName}
Traditional Image: "${hexagramImage}"
Moving Lines: ${changingLinesText || 'None'}
${futureHexagramName ? `Future Hexagram: ${futureHexagramName}` : ''}

INSTRUCTION:
Interpret this reading. Follow the System Prompt structure strictly.`;

    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1000,
      temperature: 0.7,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    const interpretation =
      message.content[0].type === 'text' ? message.content[0].text : '';

    return res.status(200).json({ interpretation });
  } catch (error) {
    console.error('Oracle error:', error);
    return res.status(500).json({ error: 'The Oracle is temporarily unavailable.' });
  }
}
