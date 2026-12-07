"use client";

import { useState } from "react";
import { useActiveUser } from "@/lib/active-user";
import {
  getAcceptedEventIds,
  getNotificationsForUser,
  respondToNotification,
} from "@/lib/notifications";
import { WeekView } from "@/components/calendar/week-view";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, X, MapPin, Clock } from "lucide-react";
import { formatEventDate } from "@/lib/utils";
import eventsJson from "@/data/events.json";
import { Event, AppNotification } from "@/types";

// ── Confirmed plan card ───────────────────────────────────────────────────────

function ConfirmedPlanCard({ event }: { event: Event }) {
  return (
    <div className="flex gap-3 rounded-2xl bg-[#1a1a1a] overflow-hidden">
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden">
        <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col justify-center py-3 pr-3 min-w-0">
        <p className="text-sm font-semibold text-neutral-200 truncate">{event.title}</p>
        <div className="mt-1 flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Clock className="h-3 w-3 flex-shrink-0" />
            <span>{formatEventDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Pending invite card ───────────────────────────────────────────────────────

function PendingInviteCard({
  notif,
  onRespond,
}: {
  notif: AppNotification;
  onRespond: (id: string, action: "accepted" | "declined") => void;
}) {
  const initials = notif.fromName
    .split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="rounded-2xl bg-[#1a1a1a] overflow-hidden">
      <div className="flex gap-3 p-3">
        {/* Event thumbnail */}
        <div className="h-14 w-14 flex-shrink-0 rounded-xl overflow-hidden">
          <img src={notif.eventImage} alt={notif.eventTitle} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-1 flex-col justify-center min-w-0">
          <p className="text-sm font-semibold text-neutral-200 truncate">{notif.eventTitle}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Avatar className="h-4 w-4">
              <AvatarImage src={notif.fromAvatar ?? undefined} />
              <AvatarFallback className="bg-neutral-700 text-[8px] font-bold text-neutral-300">
                {initials}
              </AvatarFallback>
            </Avatar>
            <p className="text-xs text-neutral-500 truncate">
              {notif.fromName.split(" ")[0]} invited you
            </p>
          </div>
        </div>
        {/* Accept / Decline */}
        <div className="flex flex-col gap-1.5 justify-center">
          <button
            onClick={() => onRespond(notif.id, "declined")}
            className="rounded-full p-1.5 text-neutral-600 hover:bg-red-900/30 hover:text-red-400 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            onClick={() => onRespond(notif.id, "accepted")}
            className="rounded-full p-1.5 text-neutral-600 hover:bg-emerald-900/30 hover:text-emerald-400 transition-colors"
          >
            <Check className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Plans page ────────────────────────────────────────────────────────────────

export default function PlansPage() {
  const { activeUser } = useActiveUser();
  const [refresh, setRefresh] = useState(0);

  function handleRespond(notifId: string, action: "accepted" | "declined") {
    respondToNotification(activeUser.id, notifId, action);
    setRefresh((n) => n + 1);
  }

  // Read on each render (refresh triggers re-render)
  const acceptedIds = getAcceptedEventIds(activeUser.id);
  const confirmedEvents = acceptedIds.flatMap((id) => {
    const ev = (eventsJson as any[]).find((e) => e.id === id);
    return ev ? [ev as Event] : [];
  });

  const pendingInvites = getNotificationsForUser(activeUser.id).filter(
    (n) => n.status === "pending"
  );

  return (
    <div>
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-xl font-bold text-neutral-100">Plans</h1>
        <p className="text-sm text-neutral-500">Your confirmed plans and invites</p>
      </div>

      <div className="px-4 py-4 flex flex-col gap-6">
        {/* Confirmed plans */}
        {confirmedEvents.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold text-neutral-200">
              Confirmed · {confirmedEvents.length}
            </h2>
            <div className="flex flex-col gap-2">
              {confirmedEvents.map((ev) => (
                <ConfirmedPlanCard key={ev.id} event={ev} />
              ))}
            </div>
          </section>
        )}

        {/* Pending invites */}
        {pendingInvites.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-200">
              Invites
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-neutral-900">
                {pendingInvites.length}
              </span>
            </h2>
            <div className="flex flex-col gap-2">
              {pendingInvites.map((notif) => (
                <PendingInviteCard
                  key={notif.id}
                  notif={notif}
                  onRespond={handleRespond}
                />
              ))}
            </div>
          </section>
        )}

        {confirmedEvents.length === 0 && pendingInvites.length === 0 && (
          <p className="pt-2 text-sm text-neutral-600">
            No confirmed plans yet. Find something on Discover.
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-[#1f1f1f]" />

      {/* Calendar */}
      <WeekView />
    </div>
  );
}
