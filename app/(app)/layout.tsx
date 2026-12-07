import { ActiveUserProvider } from "@/lib/active-user";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ActiveUserProvider>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a]">
        <Header />
        <main className="mx-auto w-full max-w-lg flex-1 pb-24">{children}</main>
        <BottomNav />
      </div>
    </ActiveUserProvider>
  );
}
