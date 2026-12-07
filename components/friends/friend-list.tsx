"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { UserProfile } from "@/types";
import { USER_LAST_MET_DAYS, MOCK_FRIEND_BUCKET_LISTS } from "@/lib/mock";
import { cn } from "@/lib/utils";

interface FriendRow {
  id: string;
  status: string;
  friend_profile: UserProfile;
}

interface PendingRow {
  id: string;
  requester: UserProfile & { email: string };
}

interface FriendListProps {
  friends: FriendRow[];
  pendingRequests: PendingRow[];
  activeUserId?: string;
}

// ── Days-since badge ──────────────────────────────────────────────────────────

function daysBadgeStyle(days: number): string {
  if (days >= 60) return "bg-red-500/15 text-red-400 border-red-500/20";
  if (days >= 30) return "bg-amber-500/15 text-amber-400 border-amber-500/20";
  if (days >= 14) return "bg-yellow-500/15 text-yellow-400 border-yellow-500/20";
  return "bg-emerald-500/15 text-emerald-400 border-emerald-500/20";
}

function daysShortLabel(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "1 day";
  if (days < 7) return `${days} days`;
  if (days < 30) return `${Math.floor(days / 7)}w`;
  if (days < 365) return `${Math.floor(days / 30)}mo`;
  return `${Math.floor(days / 365)}y`;
}

function DaysBadge({ days }: { days: number }) {
  return (
    <div className={cn("flex flex-col items-center rounded-xl border px-2.5 py-1.5 text-center", daysBadgeStyle(days))}>
      <span className="text-base font-bold leading-none">{daysShortLabel(days)}</span>
      <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wide opacity-70">ago</span>
    </div>
  );
}

// ── Friend card ───────────────────────────────────────────────────────────────

function FriendCard({ id, friend_profile: f, activeUserId = "mock-user-1" }: FriendRow & { activeUserId?: string }) {
  const [expanded, setExpanded] = useState(false);
  const initials = f.full_name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const days = USER_LAST_MET_DAYS[activeUserId]?.[f.id];
  const bucketData = MOCK_FRIEND_BUCKET_LISTS[f.id];

  return (
    <div className="rounded-2xl bg-[#1a1a1a] overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={f.avatar_url ?? undefined} />
          <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-neutral-200 truncate">{f.full_name}</p>
          <p className="text-xs text-neutral-600 mt-0.5 truncate">
            {f.google_calendar_connected ? "Calendar connected" : f.city ?? f.email}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {days != null && <DaysBadge days={days} />}
          {bucketData && (
            <button
              onClick={() => setExpanded((s) => !s)}
              className="rounded-full p-1 text-neutral-600 hover:text-neutral-300 transition-colors"
              title={expanded ? "Hide bucket list" : "Show bucket list"}
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      {expanded && bucketData && (
        <div className="border-t border-[#2a2a2a] px-4 pb-3 pt-2">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
            {f.full_name.split(" ")[0]}'s bucket list
          </p>
          <div className="flex flex-col gap-1.5">
            {bucketData.items.map((item, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-neutral-700" />
                <p className="text-xs text-neutral-400">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main list ─────────────────────────────────────────────────────────────────

export function FriendList({ friends, pendingRequests, activeUserId = "mock-user-1" }: FriendListProps) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [localPending, setLocalPending] = useState(pendingRequests);

  const sortedFriends = [...friends].sort((a, b) => {
    const daysA = USER_LAST_MET_DAYS[activeUserId]?.[a.friend_profile.id] ?? 0;
    const daysB = USER_LAST_MET_DAYS[activeUserId]?.[b.friend_profile.id] ?? 0;
    return daysB - daysA;
  });

  async function sendRequest() {
    if (!email.trim()) return;
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error });
      } else {
        setMessage({ type: "success", text: "Friend request sent!" });
        setEmail("");
      }
    } finally {
      setSending(false);
    }
  }

  async function respondToRequest(id: string, action: "accept" | "decline") {
    await fetch("/api/friends/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    setLocalPending((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="flex flex-col gap-6 px-4 py-6">
      {/* Add friend */}
      <div className="rounded-2xl border border-[#2a2a2a] bg-[#0f0f0f] p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-200">Add a friend</h2>
        <div className="flex gap-2">
          <input
            type="email"
            placeholder="friend@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendRequest()}
            className="flex-1 rounded-xl border border-[#333] bg-[#1a1a1a] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-600 outline-none focus:border-neutral-600"
          />
          <Button
            size="sm"
            className="rounded-xl bg-white text-neutral-900 hover:bg-neutral-200"
            onClick={sendRequest}
            disabled={sending || !email.trim()}
          >
            <UserPlus className="h-4 w-4" />
          </Button>
        </div>
        {message && (
          <p className={`mt-2 text-xs ${message.type === "success" ? "text-emerald-400" : "text-red-400"}`}>
            {message.text}
          </p>
        )}
      </div>

      {/* Pending requests */}
      {localPending.length > 0 && (
        <div>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-neutral-200">
            Requests
            <Badge className="bg-white text-neutral-900 text-xs">{localPending.length}</Badge>
          </h2>
          <div className="flex flex-col gap-2">
            {localPending.map((req) => {
              const initials = req.requester.full_name
                ?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
              return (
                <div key={req.id} className="flex items-center gap-3 rounded-2xl bg-[#1a1a1a] px-4 py-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={req.requester.avatar_url ?? undefined} />
                    <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-neutral-200 truncate">{req.requester.full_name}</p>
                    <p className="text-xs text-neutral-500 truncate">{req.requester.email}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => respondToRequest(req.id, "decline")}
                      className="rounded-full p-1.5 text-neutral-600 hover:bg-red-900/30 hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => respondToRequest(req.id, "accept")}
                      className="rounded-full p-1.5 text-neutral-600 hover:bg-emerald-900/30 hover:text-emerald-400"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Friends list */}
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-neutral-200">Friends · {friends.length}</h2>
          <p className="text-xs text-neutral-600">Badge = days since you last met</p>
        </div>

        {friends.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-600">No friends yet. Add someone above!</p>
        ) : (
          <div className="flex flex-col gap-2">
            {sortedFriends.map((f) => (
              <FriendCard key={f.id} {...f} activeUserId={activeUserId} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
