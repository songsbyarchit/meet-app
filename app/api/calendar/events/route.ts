import { NextResponse } from "next/server";
import { getMockCalendarEvents } from "@/lib/mock";

export async function GET() {
  return NextResponse.json({ events: getMockCalendarEvents() });
}
