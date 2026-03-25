"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Check, X, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { UserProfile } from "@/types";
import { MOCK_LAST_MET_DAYS, MOCK_FRIEND_BUCKET_LISTS } from "@/lib/mock";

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
}

function lastMetLabel(days: number): string {
  if (days === 0) return "Met today";
  if (days === 1) return "Last met yesterday";
  if (days < 7) return `Last met ${days}d ago`;
  if (days < 30) return `Last met ${Math.floor(days / 7)}w ago`;
  return `Last met ${Math.floor(days / 30)}mo ago`;
}

function FriendCard({ id, friend_profile: f }: FriendRow) {
  const [expanded, setExpanded] = useState(false);
  const initials = f.full_name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const days = MOCK_LAST_MET_DAYS[f.id];
  const isLongAgo = days != null && days >= 14;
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
          <p className="text-sm font-medium text-neutral-200 truncate">{f.full_name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Clock className="h-3 w-3 text-neutral-600 flex-shrink-0" />
            <p className={`text-xs truncate ${isLongAgo ? "text-amber-500" : "text-neutral-500"}`}>
              {days != null ? lastMetLabel(days) : f.city ?? f.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {f.google_calendar_connected && (
            <span className="text-xs text-emerald-500 font-medium">Cal ✓</span>
          )}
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

export function FriendList({ friends, pendingRequests }: FriendListProps) {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [localPending, setLocalPending] = useState(pendingRequests);

  // Sort by longest since last met (highest days first)
  const sortedFriends = [...friends].sort((a, b) => {
    const daysA = MOCK_LAST_MET_DAYS[a.friend_profile.id] ?? 0;
    const daysB = MOCK_LAST_MET_DAYS[b.friend_profile.id] ?? 0;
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
        <h2 className="mb-1 text-sm font-semibold text-neutral-200">
          Friends · {friends.length}
        </h2>
        <p className="mb-3 text-xs text-neutral-600">Sorted by longest since you last met · tap ↓ to see bucket list</p>

        {friends.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-600">No friends yet. Add someone above!</p>
        ) : (
          <div className="flex flex-col gap-2">
            {sortedFriends.map((f) => (
              <FriendCard key={f.id} {...f} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
