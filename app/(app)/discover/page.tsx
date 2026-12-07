"use client";

import { EventFeed } from "@/components/events/event-feed";
import events from "@/data/events.json";
import { Event } from "@/types";

export default function DiscoverPage() {
  return (
    <div className="px-4 py-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-neutral-100">Discover</h1>
        <p className="text-sm text-neutral-500">Ranked by friends who are free</p>
      </div>

      <EventFeed events={events as Event[]} />
    </div>
  );
}
