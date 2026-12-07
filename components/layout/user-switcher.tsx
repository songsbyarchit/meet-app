"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useActiveUser } from "@/lib/active-user";
import { ALL_USERS } from "@/lib/mock";

export function UserSwitcher() {
  const { activeUser, setActiveUser } = useActiveUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const initials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((s) => !s)}
        className="flex items-center gap-1.5 rounded-full"
        aria-label="Switch user"
      >
        <Avatar className="h-8 w-8 ring-2 ring-transparent hover:ring-neutral-600 transition-all">
          <AvatarImage src={activeUser.avatar_url ?? undefined} />
          <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
            {initials(activeUser.full_name)}
          </AvatarFallback>
        </Avatar>
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-52 rounded-2xl border border-[#2a2a2a] bg-[#111] py-1.5 shadow-2xl">
          <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
            Switch demo user
          </p>
          {ALL_USERS.map((user) => {
            const active = user.id === activeUser.id;
            return (
              <button
                key={user.id}
                onClick={() => { setActiveUser(user); setOpen(false); }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-[#1a1a1a] transition-colors"
              >
                <Avatar className="h-7 w-7 flex-shrink-0">
                  <AvatarImage src={user.avatar_url ?? undefined} />
                  <AvatarFallback className="bg-neutral-800 text-[10px] font-medium text-neutral-300">
                    {initials(user.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className={`flex-1 text-sm truncate ${active ? "font-semibold text-neutral-100" : "text-neutral-400"}`}>
                  {user.full_name}
                </span>
                {active && <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
