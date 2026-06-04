import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
// @ts-ignore
import pdfParse from "pdf-parse";
import { streamGemini } from "@/lib/server/gemini";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const userId = formData.get("userId") as string;

    if (!file || !userId) {
      return NextResponse.json({ error: "Missing file or userId" }, { status: 400 });
    }

    // 1. File Size Validation (Max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File size exceeds the 10MB limit." }, { status: 400 });
    }

    // 2. Filename Sanitization
    const safeName = file.name
      .replace(/[/\\]/g, "") // prevent directory traversal
      .replace(/^\.+/, "") // prevent hidden file injection
      .trim();

    if (!safeName) {
      return NextResponse.json({ error: "Invalid file name." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";

    // Parse PDF
    if (safeName.toLowerCase().endsWith(".pdf")) {
      try {
        const data = await pdfParse(buffer);
        extractedText = data.text;
      } catch (pdfErr: any) {
        console.error("PDF parsing failed:", pdfErr);
        return NextResponse.json({ error: "Failed to parse PDF document. File may be corrupted." }, { status: 400 });
      }
    } else {
      // For txt files or docx if we add a parser later
      extractedText = buffer.toString("utf-8");
    }

    // 3. Extracted Text Safety Check
    if (!extractedText || extractedText.trim() === "") {
      return NextResponse.json({ error: "The uploaded file has no readable text content." }, { status: 400 });
    }

    // Use Gemini to generate a summary
    const summaryPrompt = `Analyze the following legal document and provide a markdown-formatted summary including key facts, legal issues, and recommended actions. Keep it professional and concise.\n\nDocument Text:\n${extractedText.substring(0, 30000)}`;
    
    let summary = "Summary generation failed.";
    try {
        const stream = await streamGemini([{ role: "user", content: summaryPrompt }]);
        summary = "";
        for await (const chunk of stream) {
            summary += chunk.text;
        }
    } catch (e) {
        console.error("Failed to generate summary with Gemini", e);
    }

    // Save to database
    const document = await prisma.document.create({
      data: {
        name: safeName,
        type: file.type || "application/pdf",
        size: file.size,
        content: extractedText,
        summary: summary,
        status: "analyzed",
        userId: userId,
      },
    });

    return NextResponse.json({ success: true, document });

  } catch (error) {
    console.error("Document upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
