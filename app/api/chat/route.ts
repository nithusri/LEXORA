import { NextRequest } from "next/server";
import { streamGemini } from "@/lib/server/gemini";

import { prisma } from "@/lib/server/prisma";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, userId } = body;

    let ragContext = "";

    // If userId is provided, fetch their documents for RAG context
    if (userId) {
      const docs = await prisma.document.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5, // use latest 5 docs
      });

      if (docs.length > 0) {
        ragContext = docs.map((d: any) => `Document Name: ${d.name}\nContent:\n${d.content}`).join("\n\n---\n\n");
      }
    }

    // Prepend system-level instruction to enforce RAG citation formatting if context is available
    const finalMessages = [...(messages || [])];
    if (ragContext) {
      finalMessages.unshift({
        role: "user",
        content: `[SYSTEM INSTRUCTION] You have access to the user's uploaded legal documents. When answering questions that relate to these documents, you MUST cite the source document name using the format: "[Document: filename.pdf]". If the user asks about something not mentioned in the documents, answer generally but state that the uploaded documents do not contain this information.`
      });
    }

    const responseStream = await streamGemini(finalMessages, ragContext);

    // Convert Gemini stream to OpenAI-compatible SSE stream for the frontend
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream) {
            const text = chunk.text;
            if (text) {
              const payload = { choices: [{ delta: { content: text } }] };
              controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(payload)}\n\n`));
            }
          }
          controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          console.error("Stream generation error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API Error:", error);

    return new Response(
      JSON.stringify({
        error: "Failed to connect to AI service",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}