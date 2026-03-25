import { NextResponse } from "next/server";

export async function POST() {
  // Mock: pretend the calendar invite was created
  return NextResponse.json({ ok: true, calendar_event_id: "mock-cal-event-123" });
}
