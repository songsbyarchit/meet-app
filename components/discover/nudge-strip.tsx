"use client";

import { Nudge } from "@/lib/mock";
import { NudgeCard } from "./nudge-card";
import { Heart } from "lucide-react";

export function NudgeStrip({ nudges }: { nudges: Nudge[] }) {
  if (nudges.length === 0) return null;

  return (
    <div className="mb-7">
      <div className="mb-3 flex items-center gap-2">
        <Heart className="h-3.5 w-3.5 text-rose-400" />
        <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          It's been a while
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {nudges.map((nudge) => (
          <NudgeCard key={nudge.friend.id} nudge={nudge} />
        ))}
      </div>
    </div>
  );
}
