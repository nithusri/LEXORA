import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { title, content, type, court, userId } = data;

    if (!userId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const draft = await prisma.draft.create({
      data: {
        title: title || "Untitled Draft",
        content,
        type: type || "General",
        court: court || "N/A",
        userId,
      },
    });

    return NextResponse.json({ success: true, draft });
  } catch (error) {
    console.error("Save draft error:", error);
    return NextResponse.json({ error: "Failed to save draft" }, { status: 500 });
  }
}
