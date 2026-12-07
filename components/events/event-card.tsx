"use client";

import { Event } from "@/types";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { formatEventDate, formatPrice, sourceLabel, sourceColor, cn } from "@/lib/utils";

interface EventCardProps {
  event: Event;
  freeFriendCount: number;
  onClick: () => void;
}

export function EventCard({ event, freeFriendCount, onClick }: EventCardProps) {
  const freeLabel =
    freeFriendCount === 0
      ? null
      : freeFriendCount === 1
      ? "1 friend is free"
      : `${freeFriendCount} friends are free`;

  return (
    <div className="w-full rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] overflow-hidden">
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
        <h3 className="font-bold text-neutral-100 leading-snug line-clamp-2">
          {event.title}
        </h3>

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

        {/* Single CTA */}
        <button
          onClick={onClick}
          className={cn(
            "mt-1 flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-colors active:scale-[0.99]",
            freeFriendCount > 0
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/15"
              : "bg-[#242424] text-neutral-300 hover:bg-[#2a2a2a]"
          )}
        >
          <span>{freeLabel ? `${freeLabel} · See who's free` : "See who's free"}</span>
          <ArrowRight className="h-4 w-4 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}
