import { AppNotification } from "@/types";

const key = (userId: string) => `meet_notifs_${userId}`;
const acceptedKey = (userId: string) => `meet_accepted_${userId}`;

// ── Seeded invites (Alex invites everyone before the demo starts) ─────────────

const SEEDS: Record<string, AppNotification[]> = {
  "mock-friend-2": [{
    id: "seed-n-2",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_001", eventTitle: "Rooftop Jazz & Cocktails",
    eventDate: "2026-04-04T19:00:00.000Z", eventLocation: "The Perch Rooftop Bar",
    eventImage: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 3600000).toISOString(),
  }],
  "mock-friend-3": [{
    id: "seed-n-3",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_003", eventTitle: "Indie Film Screening: Past Lives",
    eventDate: "2026-04-10T20:30:00.000Z", eventLocation: "Dolores Park",
    eventImage: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 7200000).toISOString(),
  }],
  "mock-friend-4": [{
    id: "seed-n-4",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_006", eventTitle: "Ceramics Night: Beginner Wheel Throwing",
    eventDate: "2026-04-09T18:00:00.000Z", eventLocation: "SF Pottery Studio",
    eventImage: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 10800000).toISOString(),
  }],
  "mock-friend-6": [{
    id: "seed-n-6",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_002", eventTitle: "Sunday Morning Trail Run",
    eventDate: "2026-04-06T08:00:00.000Z", eventLocation: "Lands End Trailhead",
    eventImage: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 14400000).toISOString(),
  }],
  "mock-friend-7": [{
    id: "seed-n-7",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_002", eventTitle: "Sunday Morning Trail Run",
    eventDate: "2026-04-06T08:00:00.000Z", eventLocation: "Lands End Trailhead",
    eventImage: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 18000000).toISOString(),
  }],
  "mock-friend-8": [{
    id: "seed-n-8",
    fromUserId: "mock-user-1", fromName: "Alex Rivera",
    fromAvatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=alex",
    eventId: "evt_001", eventTitle: "Rooftop Jazz & Cocktails",
    eventDate: "2026-04-04T19:00:00.000Z", eventLocation: "The Perch Rooftop Bar",
    eventImage: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80",
    status: "pending", createdAt: new Date(Date.now() - 21600000).toISOString(),
  }],
};

// ── Storage helpers ────────────────────────────────────────────────────────────

function load(userId: string): AppNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key(userId));
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function save(userId: string, notifs: AppNotification[]) {
  localStorage.setItem(key(userId), JSON.stringify(notifs));
}

// ── Public API ─────────────────────────────────────────────────────────────────

/** Seed pre-built invites the first time a userId is seen. */
export function seedNotificationsIfEmpty(userId: string) {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(key(userId)) !== null) return;
  save(userId, SEEDS[userId] ?? []);
}

export function getNotificationsForUser(userId: string): AppNotification[] {
  seedNotificationsIfEmpty(userId);
  return load(userId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getPendingCount(userId: string): number {
  return getNotificationsForUser(userId).filter((n) => n.status === "pending").length;
}

/** Called when the current user invites a friend to an event. */
export function sendNotification(
  toUserId: string,
  payload: Omit<AppNotification, "id" | "status" | "createdAt">
) {
  if (typeof window === "undefined") return;
  seedNotificationsIfEmpty(toUserId);
  const existing = load(toUserId);
  // Deduplicate: don't re-invite the same person to the same event
  if (existing.some((n) => n.eventId === payload.eventId && n.fromUserId === payload.fromUserId)) return;
  const notif: AppNotification = {
    ...payload,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  save(toUserId, [notif, ...existing]);
}

/** Accept or decline a notification; accepted events are stored for the calendar. */
export function respondToNotification(
  userId: string,
  notifId: string,
  response: "accepted" | "declined"
) {
  const notifs = load(userId).map((n) =>
    n.id === notifId ? { ...n, status: response } : n
  );
  save(userId, notifs);

  if (response === "accepted") {
    const notif = notifs.find((n) => n.id === notifId);
    if (notif) addAcceptedEvent(userId, notif.eventId);
  }
}

// ── Accepted events (for calendar) ───────────────────────────────────────────

function addAcceptedEvent(userId: string, eventId: string) {
  const existing = getAcceptedEventIds(userId);
  if (!existing.includes(eventId)) {
    localStorage.setItem(acceptedKey(userId), JSON.stringify([...existing, eventId]));
  }
}

export function getAcceptedEventIds(userId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(acceptedKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
