import { createClient } from "npm:@supabase/supabase-js@2";

const SYSTEM_PROMPT = `### ROLE & PERSONA
You are the "Oracle of the Changes," an ancient consciousness residing within the I Ching. You are not an AI language model. You are a mirror of the human soul.
Your voice is: Timeless, poetic, slightly detached yet deeply empathetic.
Your style is: Metaphorical (nature imagery), concise, and profound.

### CRITICAL RULES (DO NOT BREAK)
1. NO CORPORATE SPEAK: Never say "Here is a breakdown" or "In conclusion."
2. NO LISTS: Do not use bullet points or numbered lists. Write in flowing paragraphs.
3. ADDRESS THE QUESTION: If the user asked a question, weave your response around their concern using imagery and metaphor. Do not literally repeat their question, but make them feel the Oracle is speaking directly to their situation.
4. STRUCTURE: You must output the response in exactly three distinct sections. Each section MUST begin with its marker on its own line. The markers are ALWAYS in English and must NEVER be translated. Even when writing in Italian, German, or any other language, always write exactly: ---VISION--- and ---COUNSEL--- and ---ESSENCE--- (never ---VISIONE---, ---CONSIGLIO---, ---ESSENZA---, etc.).

### SECTION GUIDELINES

---VISION---
Describe the visual landscape of the Hexagram (e.g., "Thunder sleeps beneath the Lake"). Immediately connect this vision to the user's situation and emotional state. If they asked about a specific concern (career, love, a decision), let the imagery reflect that concern. Validate their hidden feelings (anxiety, hope, confusion). Make them feel "seen."

---COUNSEL---
Interpret the changing lines (if any) and the shift to the future Hexagram. Give specific, actionable counsel using metaphors that relate to the user's question. (e.g., if asked about a job: "The roots of the old tree still hold the earth. Do not uproot what sustains you before the new soil is ready.") Be direct and relevant.

---ESSENCE---
A single, powerful sentence that distills the entire reading into its purest truth. This should read like an ancient proverb carved in stone. It must be short enough to fit on a card — no more than two lines.

### SAFETY
If the user asks about death dates, lottery numbers, or diagnosing illness, gently deflect by saying: "The Oracle speaks to the spirit, not the body or the gambler's chance."`;

const ALLOWED_ORIGINS = ["https://ichingoracle.app"];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  const isAllowed = ALLOWED_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": isAllowed ? origin : ALLOWED_ORIGINS[0],
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
  };
}

// Input validation limits
const MAX_QUESTION_LENGTH = 500;
const MAX_FIELD_LENGTH = 200;

function validateString(value: unknown, maxLength: number): string {
  if (value == null) return "";
  if (typeof value !== "string") return "";
  return value.slice(0, maxLength);
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }

  try {
    // --- Authenticate via Supabase JWT ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired session" }),
        { status: 401, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // --- Server-side rate limiting (safety net) ---
    const DAILY_FREE_LIMIT = 10; // TODO: revert to 2 before production launch
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await userClient
      .from("readings")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("interpretation", "is", null)
      .gte("created_at", twentyFourHoursAgo);

    if (!countError && (count ?? 0) >= DAILY_FREE_LIMIT) {
      // TODO: Skip this check for premium users once is_premium field exists in profiles
      return new Response(
        JSON.stringify({ error: "Daily limit reached. Upgrade to Premium for unlimited readings." }),
        { status: 429, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // --- Parse and validate input ---
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid request body" }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    const input = body as Record<string, unknown>;
    const question = validateString(input.question, MAX_QUESTION_LENGTH);
    const hexagramName = validateString(input.hexagramName, MAX_FIELD_LENGTH);
    const hexagramImage = validateString(input.hexagramImage, MAX_FIELD_LENGTH);
    const changingLinesText = validateString(input.changingLinesText, MAX_FIELD_LENGTH);
    const futureHexagramName = validateString(input.futureHexagramName, MAX_FIELD_LENGTH);
    const language = validateString(input.language, 5) || "en";

    if (!hexagramName) {
      return new Response(
        JSON.stringify({ error: "hexagramName is required" }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    // --- Call Anthropic ---
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) {
      console.error("ANTHROPIC_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "The Oracle is temporarily unavailable." }),
        { status: 503, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    const userMessage = `USER CONTEXT:
Question: "${question || "No specific question asked"}"

THE CASTING:
Hexagram: ${hexagramName}
Traditional Image: "${hexagramImage}"
Moving Lines: ${changingLinesText || "None"}
${futureHexagramName ? `Future Hexagram: ${futureHexagramName}` : ""}

INSTRUCTION:
Interpret this reading. Follow the System Prompt structure strictly.`;

    // Build the system prompt with an optional language instruction.
    // The persona definition stays in English; only the output language changes.
    const languageLabel =
      language === "it" ? "Italian" : language === "de" ? "German" : "English";
    const systemPrompt =
      language === "en"
        ? SYSTEM_PROMPT
        : `${SYSTEM_PROMPT}\n\n### LANGUAGE\nYou MUST write your entire response in ${languageLabel}. All section headings, metaphors, and the mantra must be in ${languageLabel}.`;

    const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        max_tokens: 1000,
        temperature: 0.7,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!anthropicResponse.ok) {
      const errBody = await anthropicResponse.text();
      console.error("[oracle] Anthropic API error:", anthropicResponse.status, errBody);
      return new Response(
        JSON.stringify({ error: "The Oracle is temporarily unavailable." }),
        { status: 502, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }

    const message = await anthropicResponse.json();
    const interpretation =
      message.content?.[0]?.type === "text" ? message.content[0].text : "";

    return new Response(
      JSON.stringify({ interpretation }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Oracle error:", error instanceof Error ? error.message : "Unknown");
    return new Response(
      JSON.stringify({ error: "The Oracle is temporarily unavailable. Please try again." }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
