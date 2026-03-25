import { FriendList } from "@/components/friends/friend-list";
import { MOCK_FRIENDS, MOCK_PENDING_REQUESTS } from "@/lib/mock";

export default function FriendsPage() {
  const friends = MOCK_FRIENDS.map((f) => ({
    id: f.id,
    status: f.status,
    friend_profile: f.friend_profile!,
  }));

  return (
    <div>
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-xl font-bold text-neutral-100">Friends</h1>
        <p className="text-sm text-neutral-500">See who's free when you are</p>
      </div>
      <FriendList friends={friends as any} pendingRequests={MOCK_PENDING_REQUESTS as any} />
    </div>
  );
}
