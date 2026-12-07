"use client";

import { useState } from "react";
import { Event } from "@/types";
import { EventCard } from "./event-card";
import { EventDetailSheet } from "./event-detail-sheet";
import { EVENT_FREE_COUNTS, getMockAvailabilityForEvent } from "@/lib/mock";

interface EventFeedProps {
  events: Event[];
}

export function EventFeed({ events }: EventFeedProps) {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const sorted = [...events].sort(
    (a, b) => (EVENT_FREE_COUNTS[b.id] ?? 0) - (EVENT_FREE_COUNTS[a.id] ?? 0)
  );

  return (
    <>
      <div className="flex flex-col gap-4">
        {sorted.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            freeFriendCount={EVENT_FREE_COUNTS[event.id] ?? 0}
            onClick={() => setSelectedEvent(event)}
          />
        ))}
      </div>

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
