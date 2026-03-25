import { google } from "googleapis";
import { CalendarBusySlot } from "@/types";

/**
 * Build an OAuth2 client from a provider token obtained via Supabase Google auth.
 * The token must have the https://www.googleapis.com/auth/calendar scope.
 */
export function getOAuthClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({ access_token: accessToken });
  return oauth2Client;
}

/**
 * Fetch busy time slots for a user during a window around an event.
 * Returns opaque busy slots — we never expose event titles to respect privacy.
 */
export async function getBusySlots(
  accessToken: string,
  windowStart: string,
  windowEnd: string
): Promise<CalendarBusySlot[]> {
  const auth = getOAuthClient(accessToken);
  const calendar = google.calendar({ version: "v3", auth });

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin: windowStart,
      timeMax: windowEnd,
      items: [{ id: "primary" }],
    },
  });

  const busy = response.data.calendars?.primary?.busy ?? [];
  return busy.map((slot) => ({
    start: slot.start!,
    end: slot.end!,
  }));
}

/**
 * Check if a user is free during an event's time window.
 */
export function isFreeForEvent(
  busySlots: CalendarBusySlot[],
  eventStart: string,
  eventEnd: string
): boolean {
  const start = new Date(eventStart).getTime();
  const end = new Date(eventEnd).getTime();

  return !busySlots.some((slot) => {
    const busyStart = new Date(slot.start).getTime();
    const busyEnd = new Date(slot.end).getTime();
    return busyStart < end && busyEnd > start;
  });
}

/**
 * Create a Google Calendar event and invite attendees.
 */
export async function createCalendarEvent(
  accessToken: string,
  event: {
    title: string;
    description: string;
    location: string;
    start: string;
    end: string;
    attendeeEmails: string[];
  }
) {
  const auth = getOAuthClient(accessToken);
  const calendar = google.calendar({ version: "v3", auth });

  const response = await calendar.events.insert({
    calendarId: "primary",
    sendUpdates: "all",
    requestBody: {
      summary: event.title,
      description: event.description,
      location: event.location,
      start: { dateTime: event.start, timeZone: "America/Los_Angeles" },
      end: { dateTime: event.end, timeZone: "America/Los_Angeles" },
      attendees: event.attendeeEmails.map((email) => ({ email })),
      source: {
        title: "Meet App",
        url: process.env.NEXT_PUBLIC_APP_URL ?? "https://meetapp.co",
      },
    },
  });

  return response.data;
}

/**
 * List events on the user's primary calendar for a time range.
 */
export async function listCalendarEvents(
  accessToken: string,
  timeMin: string,
  timeMax: string
) {
  const auth = getOAuthClient(accessToken);
  const calendar = google.calendar({ version: "v3", auth });

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
  });

  return response.data.items ?? [];
}
