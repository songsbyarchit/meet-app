/**
 * Mock data for local development — no Supabase or Google required.
 * Replace these imports with real Supabase/GCal calls when adding integrations.
 */

import { UserProfile, Friend, FriendAvailability, BucketListMatch, Event } from "@/types";

export const MOCK_USER: UserProfile = {
  id: "mock-user-1",
  email: "alex@example.com",
  full_name: "Alex Rivera",
  avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
  city: "San Francisco",
  google_calendar_connected: true,
  created_at: new Date().toISOString(),
};

export const MOCK_FRIENDS: Friend[] = [
  {
    id: "fr-1",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-2",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-2",
      email: "priya@example.com",
      full_name: "Priya Nair",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=priya",
      city: "San Francisco",
      google_calendar_connected: true,
      created_at: new Date().toISOString(),
    },
  },
  {
    id: "fr-2",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-3",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-3",
      email: "james@example.com",
      full_name: "James Okafor",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=james",
      city: "San Francisco",
      google_calendar_connected: true,
      created_at: new Date().toISOString(),
    },
  },
  {
    id: "fr-3",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-4",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-4",
      email: "sofia@example.com",
      full_name: "Sofia Mendes",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=sofia",
      city: "San Francisco",
      google_calendar_connected: false,
      created_at: new Date().toISOString(),
    },
  },
  {
    id: "fr-4",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-6",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-6",
      email: "yuki@example.com",
      full_name: "Yuki Tanaka",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=yuki",
      city: "San Francisco",
      google_calendar_connected: true,
      created_at: new Date().toISOString(),
    },
  },
  {
    id: "fr-5",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-7",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-7",
      email: "marcus@example.com",
      full_name: "Marcus Webb",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=marcus",
      city: "San Francisco",
      google_calendar_connected: true,
      created_at: new Date().toISOString(),
    },
  },
  {
    id: "fr-6",
    user_id: MOCK_USER.id,
    friend_id: "mock-friend-8",
    status: "accepted",
    created_at: new Date().toISOString(),
    friend_profile: {
      id: "mock-friend-8",
      email: "aisha@example.com",
      full_name: "Aisha Chen",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=aisha",
      city: "San Francisco",
      google_calendar_connected: false,
      created_at: new Date().toISOString(),
    },
  },
];

export const MOCK_PENDING_REQUESTS = [
  {
    id: "req-1",
    created_at: new Date().toISOString(),
    requester: {
      id: "mock-friend-5",
      email: "dan@example.com",
      full_name: "Dan Park",
      avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=dan",
    },
  },
];

// ─── Event availability ────────────────────────────────────────────────────────

/**
 * How many friends are free per event — drives feed ranking and the detail sheet.
 * 2 = Priya + James free, 1 = James only, 0 = nobody free.
 */
export const EVENT_FREE_COUNTS: Record<string, number> = {
  evt_001: 2, // Rooftop Jazz
  evt_002: 2, // Trail Run
  evt_003: 1, // Film Screening
  evt_004: 0, // Kombucha Workshop
  evt_005: 2, // Founders Breakfast
  evt_006: 1, // Ceramics Night
  evt_007: 2, // Basketball
  evt_008: 0, // Supper Club
  evt_009: 2, // Ocean Beach Bonfire
  evt_010: 1, // Figma Workshop
  evt_011: 2, // Morning Yoga
  evt_012: 0, // Sketchcrawl
};

/** Per-event availability — detail sheet calls this to get the right friend list. */
export function getMockAvailabilityForEvent(eventId: string): FriendAvailability[] {
  const count = EVENT_FREE_COUNTS[eventId] ?? 0;
  const [priya, james, sofia] = MOCK_FRIENDS.map((f) => f.friend_profile!);
  return [
    { friend: priya, is_free: count >= 2 },
    { friend: james, is_free: count >= 1 },
    { friend: sofia, is_free: null },
  ];
}

// ─── Last met ──────────────────────────────────────────────────────────────────

/** Days since you last met each friend (keyed by friend profile id). */
export const MOCK_LAST_MET_DAYS: Record<string, number> = {
  "mock-friend-2": 3,   // Priya
  "mock-friend-3": 14,  // James
  "mock-friend-4": 45,  // Sofia
  "mock-friend-6": 7,   // Yuki
  "mock-friend-7": 21,  // Marcus
  "mock-friend-8": 60,  // Aisha
};

// ─── Distances ────────────────────────────────────────────────────────────────

/** Straight-line distance in miles from the user's location (mock). */
export const EVENT_DISTANCES: Record<string, number> = {
  evt_001: 0.8,
  evt_002: 1.2,
  evt_003: 1.5,
  evt_004: 0.4,
  evt_005: 0.9,
  evt_006: 1.7,
  evt_007: 2.1,
  evt_008: 0.6,
  evt_009: 3.4,
  evt_010: 2.8,
  evt_011: 1.1,
  evt_012: 2.3,
};

// ─── Friend groups & tag suggestions ──────────────────────────────────────────

/**
 * Maps a tag name to the friend IDs that belong to that group.
 * Used by the matching algorithm: an item tagged "james" only surfaces
 * bucket-list matches for James.
 */
export const FRIEND_GROUPS: Record<string, string[]> = {
  "close friends": ["mock-friend-2", "mock-friend-3", "mock-friend-6"],
  "uni friends":   ["mock-friend-3", "mock-friend-4"],
  "work friends":  ["mock-friend-6", "mock-friend-7"],
  "priya":         ["mock-friend-2"],
  "james":         ["mock-friend-3"],
  "sofia":         ["mock-friend-4"],
  "yuki":          ["mock-friend-6"],
  "marcus":        ["mock-friend-7"],
  "aisha":         ["mock-friend-8"],
  // "solo" intentionally absent — it never maps to any friend
};

/**
 * Tags shown as suggestions when adding a bucket list item.
 * Ordered: solo first, then groups, then individual friends.
 */
export const SUGGESTED_TAGS: string[] = [
  "solo",
  "close friends",
  "uni friends",
  "work friends",
  "priya",
  "james",
  "sofia",
  "yuki",
  "marcus",
  "aisha",
];

// ─── Bucket lists ─────────────────────────────────────────────────────────────

/** The logged-in user's starter bucket list (shown as seed data). */
export const MOCK_USER_BUCKET_LIST: string[] = [
  "See a jazz concert",
  "Try a pottery class",
  "Hike to a viewpoint at sunrise",
  "Watch a film outdoors",
  "Go to a rooftop bar",
  "Learn to make fresh pasta",
];

/** Each friend's bucket list items. */
export const MOCK_FRIEND_BUCKET_LISTS: Record<
  string,
  { name: string; avatar_url: string; items: string[] }
> = {
  "mock-friend-2": {
    name: "Priya Nair",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=priya",
    items: [
      "Catch live jazz downtown",
      "Take a ceramics workshop",
      "Run a half marathon",
      "Try axe throwing",
      "Go to a rooftop bar",
      "Volunteer at an animal shelter",
      "Learn to meditate properly",
    ],
  },
  "mock-friend-3": {
    name: "James Okafor",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=james",
    items: [
      "Attend an outdoor film screening",
      "Do a sunset hike with a good view",
      "Watch live music at a small venue",
      "Go indoor rock climbing",
      "Visit a whiskey distillery",
      "Learn to make sourdough bread",
    ],
  },
  "mock-friend-4": {
    name: "Sofia Mendes",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=sofia",
    items: [
      "See a jazz band perform live",
      "Try wheel throwing pottery",
      "Take a sushi-making class",
      "Learn to surf",
      "Do a wine tasting tour",
      "Try a sensory deprivation float",
      "Spend a weekend in Yosemite",
    ],
  },
  "mock-friend-6": {
    name: "Yuki Tanaka",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=yuki",
    items: [
      "Learn to make fresh pasta from scratch",
      "Watch a sunrise from a rooftop",
      "Visit Japan for cherry blossom season",
      "Try an ice bath",
      "Take a mixology class",
      "Go to a silent disco",
      "Write and publish a short story",
      "Do a digital detox weekend",
    ],
  },
  "mock-friend-7": {
    name: "Marcus Webb",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=marcus",
    items: [
      "Hike the Mist Trail at Yosemite",
      "Watch a movie at a drive-in",
      "Learn woodworking",
      "Try stand-up paddleboarding",
      "Run a 5K race",
      "See the Northern Lights",
      "Cook a proper French dinner",
      "Go to a live comedy show",
    ],
  },
  "mock-friend-8": {
    name: "Aisha Chen",
    avatar_url: "https://api.dicebear.com/9.x/avataaars/svg?seed=aisha",
    items: [
      "Attend a jazz festival",
      "Take a pasta-making class in Italy",
      "Sit on a rooftop watching the sunset",
      "Learn to play the piano",
      "Go scuba diving",
      "Visit Morocco",
      "Do a silent meditation retreat",
      "Try a new restaurant every week for a month",
    ],
  },
};

// ─── Bucket list matching ─────────────────────────────────────────────────────

/**
 * Keyword groups for semantic matching.
 * Two items match if they share at least one group.
 */
const KEYWORD_GROUPS: string[][] = [
  ["jazz", "live jazz", "live music", "concert", "music venue", "jazz band", "jazz festival"],
  ["pottery", "ceramics", "clay", "wheel throwing", "wheel"],
  ["hike", "hiking", "trail", "trek", "viewpoint", "mist trail"],
  ["film", "movie", "cinema", "screening", "outdoor film", "drive-in"],
  ["rooftop", "rooftop bar"],
  ["pasta", "pasta-making", "fresh pasta", "italian cooking"],
  ["meditation", "mindfulness", "silent meditation", "detox"],
  ["cooking", "culinary", "baking", "sourdough", "french dinner"],
  ["wine", "whiskey", "cocktail", "mixology", "distillery", "tasting"],
  ["music", "instrument", "piano", "guitar", "band"],
  ["run", "running", "marathon", "5k", "race", "half marathon"],
  ["climbing", "rock climbing", "bouldering"],
  ["surf", "surfing", "paddleboard", "paddle"],
  ["travel", "japan", "morocco", "yosemite", "italy"],
  ["dance", "silent disco", "dancing"],
  ["comedy", "stand-up", "comedy show"],
  ["sunrise", "sunset", "view", "viewpoint"],
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function groupsForItem(text: string): number[] {
  const norm = normalize(text);
  return KEYWORD_GROUPS.flatMap((group, i) =>
    group.some((kw) => norm.includes(kw)) ? [i] : []
  );
}

export function findBucketListMatches(
  userItems: Array<{ text: string; tags: string[] }>
): BucketListMatch[] {
  const matches: BucketListMatch[] = [];
  const seen = new Set<string>();

  for (const { text: userText, tags } of userItems) {
    // "solo" items are intentionally personal — skip matching entirely
    if (tags.includes("solo")) continue;

    // Build the set of allowed friend IDs from the item's tags.
    // No tags → all friends are eligible (untagged = open to everyone).
    let allowedFriends: Set<string> | null = null;
    if (tags.length > 0) {
      allowedFriends = new Set<string>();
      for (const tag of tags) {
        for (const friendId of FRIEND_GROUPS[tag] ?? []) {
          allowedFriends.add(friendId);
        }
      }
    }

    const normUser = normalize(userText);
    const userGroups = groupsForItem(userText);

    for (const [friendId, friendData] of Object.entries(MOCK_FRIEND_BUCKET_LISTS)) {
      if (allowedFriends !== null && !allowedFriends.has(friendId)) continue;

      for (const friendItem of friendData.items) {
        const normFriend = normalize(friendItem);
        const key = `${normUser}||${normFriend}||${friendId}`;
        if (seen.has(key)) continue;

        const isExact =
          normUser === normFriend ||
          normUser.includes(normFriend) ||
          normFriend.includes(normUser);

        if (isExact) {
          seen.add(key);
          matches.push({
            userItem: userText,
            friendItem,
            friendId,
            friendName: friendData.name,
            friendAvatar: friendData.avatar_url,
            type: "exact",
          });
          continue;
        }

        const friendGroups = groupsForItem(friendItem);
        const sharedGroup = userGroups.some((g) => friendGroups.includes(g));
        if (sharedGroup) {
          seen.add(key);
          matches.push({
            userItem: userText,
            friendItem,
            friendId,
            friendName: friendData.name,
            friendAvatar: friendData.avatar_url,
            type: "close",
          });
        }
      }
    }
  }

  // Exact matches first, then close
  return matches.sort((a, b) =>
    a.type === b.type ? 0 : a.type === "exact" ? -1 : 1
  );
}

// ─── Nudges ───────────────────────────────────────────────────────────────────

/** Friends not seen in at least this many days get a nudge */
export const NUDGE_THRESHOLD_DAYS = 14;

/**
 * Which event to suggest when nudging each friend.
 * Chosen based on overlap between friend's bucket list and the event's tags.
 */
const NUDGE_EVENT_IDS: Record<string, string> = {
  "mock-friend-8": "evt_001", // Aisha  → Rooftop Jazz   (jazz festival on her list)
  "mock-friend-4": "evt_006", // Sofia  → Ceramics Night (wheel throwing on her list)
  "mock-friend-7": "evt_002", // Marcus → Trail Run      (wants a 5K)
  "mock-friend-3": "evt_003", // James  → Film Screening (outdoor films on his list)
};

/**
 * What both users want to do — completes "You both want to ___".
 * Derived from the intersection of the user's and friend's bucket lists.
 */
const NUDGE_SHARED_INTEREST: Record<string, string> = {
  "mock-friend-8": "catch live jazz",
  "mock-friend-4": "try wheel-throwing pottery",
  "mock-friend-7": "run a 5K trail race",
  "mock-friend-3": "watch a film outdoors",
};

/** Whether this friend appears free at the event time (mock). */
const NUDGE_FRIEND_IS_FREE: Record<string, boolean> = {
  "mock-friend-8": true,
  "mock-friend-4": false, // calendar not connected
  "mock-friend-7": true,
  "mock-friend-3": true,
};

export interface Nudge {
  friend: UserProfile;
  daysSince: number;
  event: Event;
  sharedInterest: string;
  friendIsFree: boolean;
  eventDayLabel: string;
}

// ── Per-user last-met matrix ───────────────────────────────────────────────
// Each row = how many days since that user last saw each other user.

export const USER_LAST_MET_DAYS: Record<string, Record<string, number>> = {
  "mock-user-1":  { "mock-friend-2": 3,  "mock-friend-3": 14, "mock-friend-4": 45, "mock-friend-6": 7,  "mock-friend-7": 21, "mock-friend-8": 60 },
  "mock-friend-2":{ "mock-user-1":   3,  "mock-friend-3": 28, "mock-friend-4": 12, "mock-friend-6": 55, "mock-friend-7": 90, "mock-friend-8": 6  },
  "mock-friend-3":{ "mock-user-1":   14, "mock-friend-2": 28, "mock-friend-4": 8,  "mock-friend-6": 33, "mock-friend-7": 17, "mock-friend-8": 70 },
  "mock-friend-4":{ "mock-user-1":   45, "mock-friend-2": 12, "mock-friend-3": 8,  "mock-friend-6": 4,  "mock-friend-7": 62, "mock-friend-8": 19 },
  "mock-friend-6":{ "mock-user-1":   7,  "mock-friend-2": 55, "mock-friend-3": 33, "mock-friend-4": 4,  "mock-friend-7": 14, "mock-friend-8": 44 },
  "mock-friend-7":{ "mock-user-1":   21, "mock-friend-2": 90, "mock-friend-3": 17, "mock-friend-4": 62, "mock-friend-6": 14, "mock-friend-8": 38 },
  "mock-friend-8":{ "mock-user-1":   60, "mock-friend-2": 6,  "mock-friend-3": 70, "mock-friend-4": 19, "mock-friend-6": 44, "mock-friend-7": 38 },
};

/**
 * Per-user-pair nudge config: which event to suggest and what shared interest to surface.
 * Key: activeUserId  →  friendId  →  { eventId, sharedInterest, friendIsFree }
 */
const PAIR_NUDGE_DATA: Record<string, Record<string, { eventId: string; sharedInterest: string; friendIsFree: boolean }>> = {
  "mock-user-1": {
    "mock-friend-8": { eventId: "evt_001", sharedInterest: "catch live jazz",              friendIsFree: true  },
    "mock-friend-4": { eventId: "evt_006", sharedInterest: "try wheel-throwing pottery",   friendIsFree: false },
    "mock-friend-7": { eventId: "evt_002", sharedInterest: "run a 5K trail race",          friendIsFree: true  },
    "mock-friend-3": { eventId: "evt_003", sharedInterest: "watch a film outdoors",        friendIsFree: true  },
  },
  "mock-friend-2": {
    "mock-friend-7": { eventId: "evt_002", sharedInterest: "run a 5K race",                friendIsFree: true  },
    "mock-friend-6": { eventId: "evt_001", sharedInterest: "catch live jazz",              friendIsFree: true  },
    "mock-friend-3": { eventId: "evt_003", sharedInterest: "watch a film outdoors",        friendIsFree: true  },
  },
  "mock-friend-3": {
    "mock-friend-8": { eventId: "evt_001", sharedInterest: "catch live jazz",              friendIsFree: true  },
    "mock-friend-6": { eventId: "evt_001", sharedInterest: "see live jazz",                friendIsFree: true  },
    "mock-friend-7": { eventId: "evt_002", sharedInterest: "run a 5K trail",               friendIsFree: true  },
  },
  "mock-friend-4": {
    "mock-friend-7": { eventId: "evt_002", sharedInterest: "get outside and run",          friendIsFree: true  },
    "mock-user-1":   { eventId: "evt_001", sharedInterest: "see live jazz",                friendIsFree: true  },
    "mock-friend-8": { eventId: "evt_006", sharedInterest: "try wheel-throwing pottery",   friendIsFree: false },
  },
  "mock-friend-6": {
    "mock-friend-2": { eventId: "evt_001", sharedInterest: "catch live jazz",              friendIsFree: true  },
    "mock-friend-8": { eventId: "evt_001", sharedInterest: "catch live jazz",              friendIsFree: true  },
    "mock-friend-3": { eventId: "evt_003", sharedInterest: "watch a film outdoors",        friendIsFree: true  },
  },
  "mock-friend-7": {
    "mock-friend-2": { eventId: "evt_006", sharedInterest: "try pottery together",         friendIsFree: false },
    "mock-friend-4": { eventId: "evt_006", sharedInterest: "try wheel-throwing pottery",   friendIsFree: false },
    "mock-user-1":   { eventId: "evt_001", sharedInterest: "see live jazz",                friendIsFree: true  },
  },
  "mock-friend-8": {
    "mock-friend-3": { eventId: "evt_003", sharedInterest: "watch a film outdoors",        friendIsFree: true  },
    "mock-friend-6": { eventId: "evt_001", sharedInterest: "watch a sunrise from a rooftop", friendIsFree: true },
    "mock-friend-4": { eventId: "evt_006", sharedInterest: "try wheel-throwing pottery",   friendIsFree: false },
  },
};

function eventDayLabel(event: Event): string {
  const d = new Date(event.date);
  const dayName = d.toLocaleDateString("en-US", { weekday: "long" });
  const hour = d.getHours();
  const time = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  return `${dayName} ${time}`;
}

/** Returns up to 3 nudges for the given active user, sorted by longest gap first. */
export function getNudgesForUser(activeUserId: string, events: Event[]): Nudge[] {
  const lastMetMap = USER_LAST_MET_DAYS[activeUserId] ?? {};
  const pairData = PAIR_NUDGE_DATA[activeUserId] ?? {};

  return ALL_USERS
    .filter((u) => u.id !== activeUserId)
    .flatMap((friend) => {
      const days = lastMetMap[friend.id] ?? 0;
      if (days < NUDGE_THRESHOLD_DAYS) return [];
      const pair = pairData[friend.id];
      if (!pair) return [];
      const event = events.find((e) => e.id === pair.eventId);
      if (!event) return [];
      return [{
        friend,
        daysSince: days,
        event,
        sharedInterest: pair.sharedInterest,
        friendIsFree: pair.friendIsFree,
        eventDayLabel: eventDayLabel(event),
      }];
    })
    .sort((a, b) => b.daysSince - a.daysSince)
    .slice(0, 3);
}

/** @deprecated use getNudgesForUser */
export function getNudges(events: Event[]): Nudge[] {
  return getNudgesForUser("mock-user-1", events);
}

// ─── All users (for switcher) ──────────────────────────────────────────────────

/** Every profile that can be "active" — Alex + all 6 friends. */
export const ALL_USERS: UserProfile[] = [
  MOCK_USER,
  ...MOCK_FRIENDS.map((f) => f.friend_profile!),
];

/** Every other user is a friend in this demo. */
export function getFriendsForUser(activeUserId: string): UserProfile[] {
  return ALL_USERS.filter((u) => u.id !== activeUserId);
}

/** Days since activeUser last met otherUser. */
export function getLastMetForUser(activeUserId: string, otherUserId: string): number {
  return USER_LAST_MET_DAYS[activeUserId]?.[otherUserId] ?? 0;
}

// ─── Calendar ─────────────────────────────────────────────────────────────────

/** Fake Google Calendar events spread across the current week.
 *  Alex gets the pre-added Meet App events; other users start with just personal events. */
export function getMockCalendarEvents(userId = "mock-user-1") {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  function day(offset: number, h: number, m = 0) {
    const d = new Date(monday);
    d.setDate(d.getDate() + offset);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }

  const base = [
    { id: "gcal-1", summary: "Standup",         start: { dateTime: day(0, 9, 30) }, end: { dateTime: day(0, 9, 45) } },
    { id: "gcal-2", summary: "1:1 with Manager",start: { dateTime: day(1, 14, 0) }, end: { dateTime: day(1, 15, 0) } },
    { id: "gcal-4", summary: "Gym",             start: { dateTime: day(3, 7,  0) }, end: { dateTime: day(3, 8,  0) } },
    { id: "gcal-5", summary: "Design review",   start: { dateTime: day(3, 15, 0) }, end: { dateTime: day(3, 16, 0) } },
  ];
  if (userId === "mock-user-1") {
    base.push(
      { id: "gcal-3", summary: "📍 Rooftop Jazz & Cocktails", description: "Created with Meet App", start: { dateTime: day(2, 19, 0) }, end: { dateTime: day(2, 23, 0) }, source: { title: "Meet App" } } as any,
      { id: "gcal-6", summary: "📍 Sunday Morning Trail Run",  description: "Created with Meet App", start: { dateTime: day(6, 8,  0) }, end: { dateTime: day(6, 10, 0) }, source: { title: "Meet App" } } as any,
    );
  }
  return base;
}
