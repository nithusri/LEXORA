import { NextRequest, NextResponse } from "next/server";
import { UserRepository } from "@/lib/server/repositories/user-repository";

export async function POST(req: NextRequest) {
  try {
    const user = await req.json();

    if (!user || !user.email) {
      return NextResponse.json({ error: "Invalid user data" }, { status: 400 });
    }

    const dbUser = await UserRepository.upsert({
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      practice: user.practiceType ?? user.practice,
    });

    return NextResponse.json({ success: true, dbUser });
  } catch (error: unknown) {
    console.error("Sync user error:", error);
    return NextResponse.json({ error: "Failed to sync user" }, { status: 500 });
  }
}
