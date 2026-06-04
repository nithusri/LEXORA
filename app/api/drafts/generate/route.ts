import { NextRequest, NextResponse } from "next/server";
import { streamGemini } from "@/lib/server/gemini";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const prompt = `Generate a formal legal draft based on the following details:\nType: ${data.caseType}\nCourt: ${data.court}\nClient: ${data.clientName}\nOpponent: ${data.opponentName}\nFacts: ${data.facts}\nRelief: ${data.relief}\n\nFormat the output purely as the text of the legal draft. Do not include introductory conversational text.`;

    const stream = await streamGemini([{ role: "user", content: prompt }]);
    let fullDraft = "";
    for await (const chunk of stream) {
        fullDraft += chunk.text;
    }

    return NextResponse.json({ success: true, content: fullDraft });
  } catch (error) {
    console.error("Generate draft error:", error);
    return NextResponse.json({ error: "Failed to generate draft" }, { status: 500 });
  }
}
