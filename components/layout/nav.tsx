"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Users, Compass, BookMarked } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/friends", label: "Friends", icon: Users },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/bucket-list", label: "List", icon: BookMarked },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#1f1f1f] bg-[#0a0a0a]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-lg items-center justify-around px-4 py-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors",
                active ? "text-white" : "text-neutral-600 hover:text-neutral-400"
              )}
            >
              <Icon
                className={cn("h-5 w-5", active && "fill-white")}
                strokeWidth={active ? 2.5 : 1.8}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
