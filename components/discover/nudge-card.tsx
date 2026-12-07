"use client";

import { useState } from "react";
import { format } from "date-fns";
import { MapPin, ArrowRight, CalendarCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Nudge } from "@/lib/mock";
import { EventDetailSheet } from "@/components/events/event-detail-sheet";
import { getMockAvailabilityForEvent } from "@/lib/mock";

function daysAgoLabel(days: number): string {
  if (days >= 60) return `${Math.floor(days / 30)} months ago`;
  if (days >= 14) return `${Math.floor(days / 7)} weeks ago`;
  return `${days} days ago`;
}

export function NudgeCard({ nudge }: { nudge: Nudge }) {
  const [open, setOpen] = useState(false);
  const { friend, daysSince, event, sharedInterest, friendIsFree, eventDayLabel } = nudge;

  const initials = friend.full_name
    .split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const firstName = friend.full_name.split(" ")[0];

  return (
    <>
      <div className="w-full rounded-2xl border border-[#2a2a2a] bg-[#111] overflow-hidden">
        {/* Event hero image */}
        <div className="relative h-28 w-full overflow-hidden">
          <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-black/20 to-transparent" />
          {/* Friend avatar floating on image edge */}
          <div className="absolute -bottom-5 left-4">
            <div className="rounded-full border-2 border-[#111]">
              <Avatar className="h-11 w-11">
                <AvatarImage src={friend.avatar_url ?? undefined} />
                <AvatarFallback className="bg-neutral-800 text-sm font-semibold text-neutral-300">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 pt-7">
          {/* Name + intelligence lines */}
          <p className="text-base font-bold text-neutral-100 mb-1">{friend.full_name}</p>

          <div className="flex flex-col gap-0.5 mb-3">
            {/* Shared interest — the core intelligence */}
            <p className="text-xs text-neutral-300">
              You both want to{" "}
              <span className="font-semibold text-white">{sharedInterest}</span>
            </p>
            {/* Time + availability — two pieces of context */}
            <p className="text-xs text-neutral-500">
              Last met{" "}
              <span className="text-neutral-400">{daysAgoLabel(daysSince)}</span>
              {friendIsFree && (
                <>
                  {" "}·{" "}
                  <span className="text-emerald-500">
                    {firstName} looks free {eventDayLabel}
                  </span>
                </>
              )}
              {!friendIsFree && (
                <>
                  {" "}·{" "}
                  <span className="text-neutral-600">calendar not connected</span>
                </>
              )}
            </p>
          </div>

          {/* Suggested event pill */}
          <div className="flex items-center gap-2 rounded-xl bg-[#1a1a1a] px-3 py-2 mb-3">
            <CalendarCheck className="h-3.5 w-3.5 flex-shrink-0 text-neutral-600" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-neutral-200 truncate">{event.title}</p>
              <div className="flex items-center gap-1 text-[10px] text-neutral-600">
                <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                <span className="truncate">{event.location}</span>
                <span className="ml-auto flex-shrink-0 text-neutral-500">
                  {format(new Date(event.date), "MMM d")}
                </span>
              </div>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 active:bg-neutral-200 transition-colors"
          >
            Invite {firstName} to this
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <EventDetailSheet
          event={event}
          availability={getMockAvailabilityForEvent(event.id)}
          open={open}
          onClose={() => setOpen(false)}
          initialSelectedFriendIds={[friend.id]}
        />
      )}
    </>
  );
}
