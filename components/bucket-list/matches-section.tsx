"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BucketListMatch } from "@/types";

interface Props {
  open: boolean;
  onClose: () => void;
  matches: BucketListMatch[];
}

// Group matches by friend
function groupByFriend(matches: BucketListMatch[]): Map<string, BucketListMatch[]> {
  const map = new Map<string, BucketListMatch[]>();
  for (const m of matches) {
    if (!map.has(m.friendId)) map.set(m.friendId, []);
    map.get(m.friendId)!.push(m);
  }
  return map;
}

export function MatchesSection({ open, onClose, matches }: Props) {
  const grouped = groupByFriend(matches);
  const friends = Array.from(grouped.entries()).sort(
    (a, b) => b[1].length - a[1].length
  );

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl border-[#2a2a2a] bg-[#0f0f0f] px-0 pb-8 max-h-[85vh] overflow-y-auto"
      >
        <SheetHeader className="px-6 pb-4">
          <SheetTitle className="text-left text-base font-bold text-neutral-100">
            Shared bucket list dreams
          </SheetTitle>
          <p className="text-sm text-neutral-500">
            Things you and your friends both want to do
          </p>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-6">
          {friends.map(([friendId, friendMatches]) => {
            const first = friendMatches[0];
            const initials = first.friendName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <div key={friendId}>
                {/* Friend header */}
                <div className="mb-3 flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={first.friendAvatar ?? undefined} />
                    <AvatarFallback className="bg-neutral-800 text-[10px] font-medium text-neutral-300">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-semibold text-neutral-200">
                    {first.friendName}
                  </span>
                  <span className="ml-auto text-xs text-neutral-600">
                    {friendMatches.length} match{friendMatches.length !== 1 ? "es" : ""}
                  </span>
                </div>

                {/* Match pairs */}
                <div className="flex flex-col gap-2">
                  {friendMatches.map((m, i) => (
                    <div
                      key={i}
                      className={`rounded-2xl px-4 py-3 ${
                        m.type === "exact"
                          ? "border border-emerald-500/20 bg-emerald-500/10"
                          : "bg-[#1a1a1a]"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-neutral-500 mb-0.5">You</p>
                          <p className="text-sm text-neutral-200">{m.userItem}</p>
                        </div>
                        <div className="text-neutral-600 mt-4">↔</div>
                        <div className="flex-1 min-w-0 text-right">
                          <p className="text-xs text-neutral-500 mb-0.5">
                            {first.friendName.split(" ")[0]}
                          </p>
                          <p className="text-sm text-neutral-200">{m.friendItem}</p>
                        </div>
                      </div>
                      {m.type === "exact" ? (
                        <p className="mt-2 text-xs font-medium text-emerald-500">
                          Exact match
                        </p>
                      ) : (
                        <p className="mt-2 text-xs text-neutral-600">Similar vibe</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
