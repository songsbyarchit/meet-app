"use client";

import { useState, useEffect } from "react";
import { Event, FriendAvailability } from "@/types";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, ExternalLink, Copy, CalendarPlus, Check, BookMarked, X } from "lucide-react";
import { formatEventDate, formatPrice, sourceLabel, sourceColor, cn } from "@/lib/utils";
import { MOCK_LAST_MET_DAYS, MOCK_FRIENDS } from "@/lib/mock";
import { addItem } from "@/lib/local-bucket-list";
import { incrementPlansCount } from "@/lib/plans-counter";
import { sendNotification } from "@/lib/notifications";
import { useActiveUser } from "@/lib/active-user";

interface EventDetailSheetProps {
  event: Event;
  availability: FriendAvailability[];
  open: boolean;
  onClose: () => void;
  initialSelectedFriendIds?: string[];
}

// ── Success screen ────────────────────────────────────────────────────────────

function SuccessScreen({
  event,
  invitedFriendIds,
  onClose,
}: {
  event: Event;
  invitedFriendIds: string[];
  onClose: () => void;
}) {
  // Resolve friend profiles — check availability list first, fall back to MOCK_FRIENDS
  const profiles = invitedFriendIds.flatMap((id) => {
    const f = MOCK_FRIENDS.find((m) => m.friend_id === id)?.friend_profile;
    return f ? [f] : [];
  });

  const names =
    profiles.length === 0
      ? "your friends"
      : profiles.length === 1
      ? profiles[0].full_name.split(" ")[0]
      : profiles
          .map((p) => p.full_name.split(" ")[0])
          .join(" & ");

  return (
    <div className="flex h-full flex-col">
      {/* Event image — top half */}
      <div className="relative flex-shrink-0 h-56 w-full overflow-hidden">
        <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-black/20 to-transparent" />
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm hover:bg-black/60 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 -mt-6 text-center">
        {/* Friend avatars */}
        {profiles.length > 0 && (
          <div className="flex -space-x-3 mb-5">
            {profiles.map((p) => {
              const initials = p.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
              return (
                <Avatar key={p.id} className="h-12 w-12 ring-2 ring-[#0f0f0f]">
                  <AvatarImage src={p.avatar_url ?? undefined} />
                  <AvatarFallback className="bg-neutral-700 text-sm font-semibold text-neutral-200">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              );
            })}
          </div>
        )}

        <p className="text-4xl mb-3">🎉</p>
        <h2 className="text-2xl font-bold text-neutral-100 mb-1">Plan made!</h2>
        <p className="text-base text-neutral-300 mb-1 font-medium">{event.title}</p>
        <p className="text-sm text-neutral-500 mb-4">
          {formatEventDate(event.date)} · {event.location}
        </p>

        <p className="text-sm text-neutral-400 max-w-xs leading-relaxed mb-8">
          {names.charAt(0).toUpperCase() + names.slice(1)} will see this in{" "}
          {profiles.length === 1 ? "their" : "their"} calendar.
          {" "}Something to look forward to.
        </p>

        <Button
          onClick={onClose}
          className="w-full max-w-xs rounded-2xl bg-white py-5 text-base font-semibold text-neutral-900 hover:bg-neutral-100"
        >
          Done
        </Button>
      </div>
    </div>
  );
}

// ── Main sheet ────────────────────────────────────────────────────────────────

export function EventDetailSheet({
  event,
  availability,
  open,
  onClose,
  initialSelectedFriendIds,
}: EventDetailSheetProps) {
  const { activeUser } = useActiveUser();
  const [selectedFriends, setSelectedFriends] = useState<string[]>(initialSelectedFriendIds ?? []);
  const [invited, setInvited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bucketAdded, setBucketAdded] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedFriends(initialSelectedFriendIds ?? []);
      setInvited(false);
    }
  }, [open, event.id]);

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

  function handleCopyLink() {
    navigator.clipboard.writeText(event.source_url ?? window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleInvite() {
    // Send notifications to each selected friend
    for (const friendId of selectedFriends) {
      sendNotification(friendId, {
        fromUserId: activeUser.id,
        fromName: activeUser.full_name,
        fromAvatar: activeUser.avatar_url ?? null,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        eventImage: event.image_url,
      });
    }
    incrementPlansCount();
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
      <SheetContent
        side="bottom"
        className={cn(
          "rounded-t-3xl p-0 bg-[#0f0f0f] border-[#2a2a2a]",
          invited ? "h-[90vh]" : "h-[85vh] overflow-y-auto"
        )}
      >
        {invited ? (
          <SuccessScreen
            event={event}
            invitedFriendIds={selectedFriends}
            onClose={handleClose}
          />
        ) : (
          <>
            {/* Hero image */}
            <div className="relative h-48 w-full overflow-hidden rounded-t-3xl flex-shrink-0">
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
              <h2 className="text-2xl font-bold leading-tight text-neutral-100">{event.title}</h2>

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
                    const canSelect = is_free === true || selectedFriends.includes(friend.id);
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
                        {isSelected && <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />}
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

              {/* Primary CTA */}
              <div className="flex flex-col gap-2 pb-8">
                <Button
                  className="w-full rounded-2xl bg-white text-neutral-900 hover:bg-neutral-100 py-6 text-base font-semibold"
                  onClick={handleInvite}
                >
                  <CalendarPlus className="mr-2 h-5 w-5" />
                  {selectedFriends.length === 1
                    ? (() => {
                        const f = availability.find((a) => a.friend.id === selectedFriends[0])?.friend
                          ?? MOCK_FRIENDS.find((m) => m.friend_id === selectedFriends[0])?.friend_profile;
                        return f ? `Invite ${f.full_name.split(" ")[0]} →` : "Send invite →";
                      })()
                    : selectedFriends.length > 1
                    ? `Invite ${selectedFriends.length} friends →`
                    : "Add to my calendar"}
                </Button>

                {event.price === "paid" && (
                  <button
                    onClick={handleCopyLink}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    {copied
                      ? <><Check className="h-4 w-4 text-emerald-400" /><span className="text-emerald-400">Link copied!</span></>
                      : <><Copy className="h-4 w-4" />Copy event link</>}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
