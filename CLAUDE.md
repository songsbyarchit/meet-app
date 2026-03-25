# Meet App — Architecture Reference

## What this is
A social calendar web app that helps people meet in real life. No chat, no feed — just events, availability, and calendar invites.

## Tech stack
- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS v4** + **shadcn/ui** (Radix-based)
- **Supabase** — Postgres + Auth (Google OAuth)
- **Google Calendar API** — via `googleapis` npm package

## Project structure
```
app/
  (app)/               # Authenticated shell (Header + BottomNav)
    discover/          # Swipe deck — main event discovery UI
    friends/           # Add friends, accept requests, see list
    calendar/          # Week-view of user's Google Calendar
  api/
    auth/callback/     # Supabase OAuth callback + onboarding redirect
    events/interest/   # Record swipe (interested | skipped)
    friends/           # GET list, POST add by email
    friends/requests/  # GET incoming, PATCH accept/decline
    friends/availability/ # GET free/busy for event window
    calendar/events/   # GET week of Google Calendar events
    calendar/invite/   # POST create GCal invite + send to friends
    profile/           # PATCH update city, name, calendar_connected
  onboarding/          # City picker — shown on first login
  page.tsx             # Landing / sign-in (redirects if authed)

components/
  auth/auth-button.tsx         # Google sign-in button
  events/event-card.tsx        # Single card (image, meta, tags)
  events/swipe-deck.tsx        # Drag-to-swipe card stack
  events/event-detail-sheet.tsx # Bottom sheet: details + invite flow
  friends/friend-list.tsx      # Add / view / respond to friends
  calendar/week-view.tsx       # Week navigator + day event list
  layout/header.tsx            # App bar with logo + avatar
  layout/nav.tsx               # Bottom tab bar

lib/
  supabase/client.ts   # Browser Supabase client
  supabase/server.ts   # Server Supabase client (cookie-based)
  supabase/middleware.ts # Auth session refresh + route protection
  google-calendar.ts   # Calendar helpers (busy slots, create event, list)
  utils.ts             # cn(), date formatters, price/source helpers
  schema.sql           # Full DB schema — run in Supabase SQL editor

types/index.ts         # Shared TypeScript interfaces
data/events.json       # 12 realistic fixture events (SF-based)
middleware.ts          # Next.js middleware — delegates to lib/supabase/middleware
```

## Database schema (3 tables)
| Table | Key columns |
|---|---|
| `profiles` | `id` (= auth.users.id), `email`, `full_name`, `avatar_url`, `city`, `google_calendar_connected` |
| `friends` | `user_id`, `friend_id`, `status` (pending\|accepted) |
| `event_interests` | `user_id`, `event_id` (string), `status` (interested\|skipped) |

Row-level security is enabled on all tables. Run `lib/schema.sql` in the Supabase SQL editor to bootstrap.

## Fixture event data approach
Events live in `data/events.json` — 12 hand-crafted San Francisco events with realistic copy, Unsplash images, and proper ISO date strings. The `Event` type in `types/index.ts` defines the shape.

**To swap in a live API later:** replace the `import` in `app/(app)/discover/page.tsx` and `app/api/calendar/invite/route.ts` with a fetch to the real source, keeping the same `Event` shape.

## Google Calendar scope
The app requests `https://www.googleapis.com/auth/calendar` at sign-in so it can:
1. Read free/busy data for the current user (privacy-safe — no event titles exposed to friends)
2. Create Calendar events and send invites to attendees

**Important:** In Supabase > Auth > Providers > Google, set the additional scopes field to:
```
https://www.googleapis.com/auth/calendar
```
Also enable the Google Calendar API in your Google Cloud project.

## Environment variables
Copy `.env.local.example` → `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` (used server-side for token validation)
- `NEXT_PUBLIC_APP_URL`

## Friend availability (privacy model)
When a user views an event detail, the app calls `/api/friends/availability`. This uses the **freebusy** endpoint — it only checks whether a time slot is busy, never exposing event titles or details. Friends must have connected their Google Calendar for availability to show.

## What's NOT in the MVP
- Live event scraping (Luma, Eventbrite, Meetup)
- In-app messaging
- Push notifications
- Mobile app (web-responsive only)
- Payments
