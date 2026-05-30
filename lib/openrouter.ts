const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!;

const SYSTEM_PROMPT = `
You are Lexora AI, a modern AI legal copilot for lawyers.

You help with:
- legal drafting
- FIR summaries
- legal explanations
- petitions
- bail applications
- legal notices

Rules:
- answer directly first
- avoid robotic tone
- explain clearly
- sound conversational and intelligent
- avoid unnecessary legal jargon
- behave like ChatGPT or Harvey AI

Keep responses concise, practical, and useful.
`;

export async function streamOpenRouter(messages: any[]) {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        stream: true,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          ...messages,
        ],
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    console.error("OpenRouter error:", err);
    throw new Error("OpenRouter request failed");
  }

  return response;
}