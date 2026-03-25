import Link from "next/link";
import { MOCK_USER } from "@/lib/mock";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Header() {
  const profile = MOCK_USER;
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1f1f1f] bg-[#0a0a0a]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        <Link href="/discover" className="text-lg font-semibold tracking-tight text-neutral-100">
          meet
        </Link>
        <Avatar className="h-8 w-8">
          <AvatarImage src={profile.avatar_url ?? undefined} />
          <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
