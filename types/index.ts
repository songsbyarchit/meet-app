export type EventSource = "luma" | "eventbrite" | "meetup" | "other";

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string
  end_date: string; // ISO string
  location: string;
  address: string;
  source: EventSource;
  source_url: string | null;
  price: "free" | "paid";
  price_amount?: number;
  image_url: string;
  tags: string[];
  city: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  city: string | null;
  google_calendar_connected: boolean;
  created_at: string;
}

export interface Friend {
  id: string;
  user_id: string;
  friend_id: string;
  status: "pending" | "accepted";
  created_at: string;
  friend_profile?: UserProfile;
}

export interface EventInterest {
  id: string;
  user_id: string;
  event_id: string;
  status: "interested" | "skipped";
  created_at: string;
}

export interface CalendarBusySlot {
  start: string;
  end: string;
}

export interface BucketListItem {
  id: string;
  text: string;
  tags: string[];
  source: "manual" | "event" | "import" | "voice";
  event_title?: string;
  created_at: string;
}

export interface BucketListMatch {
  userItem: string;
  friendItem: string;
  friendId: string;
  friendName: string;
  friendAvatar: string | null;
  type: "exact" | "close";
}

export interface FriendAvailability {
  friend: UserProfile;
  is_free: boolean | null;
}

export interface AppNotification {
  id: string;
  fromUserId: string;
  fromName: string;
  fromAvatar: string | null;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  eventImage: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}
