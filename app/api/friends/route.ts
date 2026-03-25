import { NextResponse } from "next/server";
import { MOCK_FRIENDS } from "@/lib/mock";

export async function GET() {
  const friends = MOCK_FRIENDS.map((f) => ({
    id: f.id,
    status: f.status,
    friend_profile: f.friend_profile,
  }));
  return NextResponse.json({ friends });
}

export async function POST(request: Request) {
  const { email } = await request.json();
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });
  // Mock: pretend request was sent
  return NextResponse.json({ ok: true });
}
