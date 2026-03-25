"use client";

import { useState } from "react";
import { Event, FriendAvailability } from "@/types";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, ExternalLink, Copy, CalendarPlus, Check, BookMarked } from "lucide-react";
import { formatEventDate, formatPrice, sourceLabel, sourceColor, cn } from "@/lib/utils";
import { MOCK_LAST_MET_DAYS } from "@/lib/mock";
import { addItem } from "@/lib/local-bucket-list";

interface EventDetailSheetProps {
  event: Event;
  availability: FriendAvailability[];
  open: boolean;
  onClose: () => void;
}

export function EventDetailSheet({ event, availability, open, onClose }: EventDetailSheetProps) {
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [invited, setInvited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bucketAdded, setBucketAdded] = useState(false);

  function handleAddToBucketList() {
    addItem(`Go to ${event.title}`, "event", { event_title: event.title });
    setBucketAdded(true);
    setTimeout(() => setBucketAdded(false), 2000);
  }

  function toggleFriend(id: string) {
    setSelectedFriends((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  function handleInvite() {
    if (event.price === "paid") {
      navigator.clipboard.writeText(event.source_url ?? window.location.href).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }
    setInvited(true);
  }

  function handleClose() {
    setSelectedFriends([]);
    setInvited(false);
    setCopied(false);
    setBucketAdded(false);
    onClose();
  }

  const freeFriends = availability.filter((a) => a.is_free === true);

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl overflow-y-auto p-0 bg-[#0f0f0f] border-[#2a2a2a]">
        {/* Hero image */}
        <div className="relative h-48 w-full overflow-hidden rounded-t-3xl">
          <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4">
            <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", sourceColor(event.source))}>
              {sourceLabel(event.source)}
            </span>
          </div>
          <div className="absolute top-4 right-4">
            <Badge
              variant="secondary"
              className={cn(
                "text-xs font-semibold border-0",
                event.price === "free"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-black/60 text-neutral-300"
              )}
            >
              {formatPrice(event.price, event.price_amount)}
            </Badge>
          </div>
        </div>

        <div className="px-5 py-4 flex flex-col gap-5">
          <SheetHeader className="text-left">
            <SheetTitle className="text-2xl font-bold leading-tight text-neutral-100">
              {event.title}
            </SheetTitle>
          </SheetHeader>

          {/* Meta */}
          <div className="flex flex-col gap-2 text-sm text-neutral-400">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-neutral-600" />
              {formatEventDate(event.date)}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-neutral-600" />
              <span>{event.location} · {event.address}</span>
            </div>
            {event.source_url && (
              <a
                href={event.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
              >
                <ExternalLink className="h-4 w-4" />
                View on {sourceLabel(event.source)}
              </a>
            )}
          </div>

          <p className="text-sm text-neutral-400 leading-relaxed">{event.description}</p>

          {/* Friends */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-neutral-200">
              {freeFriends.length > 0
                ? `${freeFriends.length} friend${freeFriends.length !== 1 ? "s" : ""} free — tap to invite`
                : "Invite friends"}
            </h3>
            <div className="flex flex-col gap-2">
              {availability.map(({ friend, is_free }) => {
                const isSelected = selectedFriends.includes(friend.id);
                const canSelect = is_free === true;
                const initials = friend.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
                const lastMetDays = MOCK_LAST_MET_DAYS[friend.id];
                const lastMetLabel = lastMetDays != null
                  ? lastMetDays === 0 ? "Met today" : `Last met ${lastMetDays}d ago`
                  : null;

                return (
                  <button
                    key={friend.id}
                    onClick={() => canSelect && toggleFriend(friend.id)}
                    disabled={!canSelect}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                      !canSelect && "opacity-40 cursor-not-allowed",
                      isSelected
                        ? "bg-emerald-500/10 ring-1 ring-emerald-500/40"
                        : canSelect
                        ? "bg-[#1f1f1f] hover:bg-[#2a2a2a]"
                        : "bg-[#1f1f1f]"
                    )}
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={friend.avatar_url ?? undefined} />
                      <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-200 truncate">{friend.full_name}</p>
                      <p className="text-xs text-neutral-500">
                        {is_free === true ? "Free at this time" : is_free === false ? "Busy" : "Calendar not connected"}
                        {lastMetLabel && <span className="text-neutral-600"> · {lastMetLabel}</span>}
                      </p>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bucket list */}
          <button
            onClick={handleAddToBucketList}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] py-3 text-sm font-medium text-neutral-400 hover:border-neutral-600 hover:text-neutral-200 transition-colors"
          >
            {bucketAdded ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-400">Added to bucket list</span>
              </>
            ) : (
              <>
                <BookMarked className="h-4 w-4" />
                Add to bucket list
              </>
            )}
          </button>

          {/* CTA */}
          <div className="pb-8">
            {invited ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-4 text-sm font-semibold text-emerald-400">
                <Check className="h-5 w-5" />
                Calendar invite sent to {selectedFriends.length} friend{selectedFriends.length !== 1 ? "s" : ""}!
              </div>
            ) : event.price === "free" ? (
              <Button
                className="w-full rounded-2xl bg-white text-neutral-900 hover:bg-neutral-100 py-6 text-base font-semibold"
                onClick={handleInvite}
              >
                <CalendarPlus className="mr-2 h-5 w-5" />
                {selectedFriends.length > 0
                  ? `Invite ${selectedFriends.length} friend${selectedFriends.length !== 1 ? "s" : ""}`
                  : "Add to my calendar"}
              </Button>
            ) : (
              <Button
                className="w-full rounded-2xl bg-white text-neutral-900 hover:bg-neutral-100 py-6 text-base font-semibold"
                onClick={handleInvite}
              >
                {copied
                  ? <><Check className="mr-2 h-5 w-5" />Link copied!</>
                  : <><Copy className="mr-2 h-5 w-5" />Copy event link to share</>}
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
