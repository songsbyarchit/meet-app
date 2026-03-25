import { NextResponse } from "next/server";
import { getMockAvailabilityForEvent } from "@/lib/mock";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("event_id") ?? "";
  return NextResponse.json({
    availability: getMockAvailabilityForEvent(eventId),
    currentUserFree: true,
  });
}
