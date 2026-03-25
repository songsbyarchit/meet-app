"use client";

import { Event, UserProfile } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Clock, ChevronRight } from "lucide-react";
import { formatEventDate, formatPrice, sourceLabel, sourceColor, cn } from "@/lib/utils";

interface EventCardProps {
  event: Event;
  freeFriends: UserProfile[];
  totalFriends: number;
  onClick: () => void;
}

export function EventCard({ event, freeFriends, onClick }: EventCardProps) {
  const hasFree = freeFriends.length > 0;

  const friendLabel =
    freeFriends.length === 1
      ? `${freeFriends[0].full_name} is free`
      : freeFriends.length === 2
      ? `${freeFriends[0].full_name.split(" ")[0]} + ${freeFriends[1].full_name.split(" ")[0]} are free`
      : `${freeFriends.length} friends are free`;

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] overflow-hidden active:scale-[0.99] transition-transform"
    >
      {/* Image */}
      <div className="relative h-44 w-full overflow-hidden">
        <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", sourceColor(event.source))}>
            {sourceLabel(event.source)}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <Badge
            variant="secondary"
            className={cn(
              "text-xs font-semibold border-0",
              event.price === "free"
                ? "bg-emerald-500/20 text-emerald-400"
                : "bg-black/50 text-neutral-300"
            )}
          >
            {formatPrice(event.price, event.price_amount)}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-neutral-100 leading-snug line-clamp-2 flex-1">
            {event.title}
          </h3>
          <ChevronRight className="h-4 w-4 text-neutral-700 flex-shrink-0 mt-0.5" />
        </div>

        <div className="flex flex-col gap-1 text-xs text-neutral-500">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3 flex-shrink-0" />
            <span>{formatEventDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Friend availability */}
        {hasFree ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2">
            <div className="flex -space-x-2">
              {freeFriends.map((f) => {
                const initials = f.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
                return (
                  <Avatar key={f.id} className="h-6 w-6 border-2 border-[#1a1a1a]">
                    <AvatarImage src={f.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-emerald-900 text-[9px] font-bold text-emerald-300">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                );
              })}
            </div>
            <span className="text-sm font-semibold text-emerald-400">{friendLabel}</span>
          </div>
        ) : (
          <div className="rounded-xl bg-[#1f1f1f] px-3 py-2 text-sm text-neutral-600">
            No friends free at this time
          </div>
        )}
      </div>
    </button>
  );
}
