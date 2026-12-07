"use client";

import { useActiveUser } from "@/lib/active-user";
import { FriendList } from "@/components/friends/friend-list";
import { NudgeStrip } from "@/components/discover/nudge-strip";
import { getFriendsForUser, MOCK_PENDING_REQUESTS, getNudgesForUser } from "@/lib/mock";
import events from "@/data/events.json";
import { Event } from "@/types";

export default function FriendsPage() {
  const { activeUser } = useActiveUser();

  const friends = getFriendsForUser(activeUser.id).map((u) => ({
    id: `fr-${u.id}`,
    status: "accepted",
    friend_profile: u,
  }));

  const nudges = getNudgesForUser(activeUser.id, events as Event[]);

  // Pending requests only shown for the default Alex user in mock data
  const pending = activeUser.id === "mock-user-1" ? MOCK_PENDING_REQUESTS : [];

  return (
    <div>
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-xl font-bold text-neutral-100">Friends</h1>
        <p className="text-sm text-neutral-500">People you want to see more of</p>
      </div>

      {nudges.length > 0 && (
        <div className="px-4 pt-4">
          <NudgeStrip nudges={nudges} />
        </div>
      )}

      <FriendList friends={friends as any} pendingRequests={pending as any} activeUserId={activeUser.id} />
    </div>
  );
}
