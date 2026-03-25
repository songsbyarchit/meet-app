"use client";

import { useState } from "react";
import { Event } from "@/types";
import { EventCard } from "./event-card";
import { EventDetailSheet } from "./event-detail-sheet";
import { EVENT_FREE_COUNTS, EVENT_DISTANCES, getMockAvailabilityForEvent, MOCK_FRIENDS } from "@/lib/mock";
import { cn } from "@/lib/utils";

type Filter = "all" | "local" | "free" | "paid";
const LOCAL_RADIUS_MILES = 2;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "local", label: "Local" },
  { key: "free", label: "Free" },
  { key: "paid", label: "Paid" },
];

interface EventFeedProps {
  events: Event[];
}

export function EventFeed({ events }: EventFeedProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const freeFriendsForEvent = (eventId: string) =>
    MOCK_FRIENDS.map((f) => f.friend_profile!).filter((_, i) => {
      const count = EVENT_FREE_COUNTS[eventId] ?? 0;
      return i < count;
    });

  const filtered = events.filter((e) => {
    if (filter === "free") return e.price === "free";
    if (filter === "paid") return e.price === "paid";
    if (filter === "local") return (EVENT_DISTANCES[e.id] ?? 99) <= LOCAL_RADIUS_MILES;
    return true;
  });

  const sorted = [...filtered].sort(
    (a, b) => (EVENT_FREE_COUNTS[b.id] ?? 0) - (EVENT_FREE_COUNTS[a.id] ?? 0)
  );

  return (
    <>
      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              filter === key
                ? "bg-white text-neutral-900"
                : "bg-[#1a1a1a] text-neutral-400 hover:text-neutral-300 border border-[#2a2a2a]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="py-16 text-center text-sm text-neutral-600">
          No events match this filter.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {sorted.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              freeFriends={freeFriendsForEvent(event.id)}
              totalFriends={MOCK_FRIENDS.length}
              onClick={() => setSelectedEvent(event)}
            />
          ))}
        </div>
      )}

      {selectedEvent && (
        <EventDetailSheet
          event={selectedEvent}
          availability={getMockAvailabilityForEvent(selectedEvent.id)}
          open={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </>
  );
}
