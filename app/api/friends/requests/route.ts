import { NextResponse } from "next/server";
import { MOCK_PENDING_REQUESTS } from "@/lib/mock";

export async function GET() {
  return NextResponse.json({ requests: MOCK_PENDING_REQUESTS });
}

export async function PATCH() {
  return NextResponse.json({ ok: true });
}
