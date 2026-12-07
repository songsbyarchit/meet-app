"use client";

import Link from "next/link";
import { UserSwitcher } from "./user-switcher";
import { NotificationsPanel } from "./notifications-panel";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1f1f1f] bg-[#0a0a0a]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link href="/friends" className="text-lg font-semibold tracking-tight text-neutral-100">
          meet
        </Link>
        <div className="flex items-center gap-2">
          <NotificationsPanel />
          <UserSwitcher />
        </div>
      </div>
    </header>
  );
}
