"use client";

import { useEffect, useState } from "react";
import { Bell, Check, X, CalendarCheck } from "lucide-react";
import { format } from "date-fns";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AppNotification } from "@/types";
import { useActiveUser } from "@/lib/active-user";
import {
  getNotificationsForUser,
  getPendingCount,
  respondToNotification,
} from "@/lib/notifications";

export function NotificationsPanel() {
  const { activeUser } = useActiveUser();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState<AppNotification[]>([]);
  const [pending, setPending] = useState(0);

  function refresh() {
    setNotifs(getNotificationsForUser(activeUser.id));
    setPending(getPendingCount(activeUser.id));
  }

  // Re-load whenever active user changes or panel opens
  useEffect(() => { refresh(); }, [activeUser.id, open]);

  function respond(id: string, response: "accepted" | "declined") {
    respondToNotification(activeUser.id, id, response);
    refresh();
  }

  const initials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:text-neutral-200 hover:bg-[#1a1a1a] transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-4.5 w-4.5" strokeWidth={1.8} />
        {pending > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white">
            {pending}
          </span>
        )}
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl border-[#2a2a2a] bg-[#0f0f0f] px-0 pb-8 max-h-[80vh] overflow-y-auto">
          <div className="px-5 pb-4 pt-5">
            <h2 className="text-base font-bold text-neutral-100">Notifications</h2>
            <p className="text-xs text-neutral-500 mt-0.5">Invites sent to {activeUser.full_name.split(" ")[0]}</p>
          </div>

          {notifs.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-600">No notifications yet.</p>
          ) : (
            <div className="flex flex-col gap-2 px-4">
              {notifs.map((n) => (
                <NotifRow key={n.id} notif={n} onRespond={respond} />
              ))}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function NotifRow({
  notif,
  onRespond,
}: {
  notif: AppNotification;
  onRespond: (id: string, r: "accepted" | "declined") => void;
}) {
  const initials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const isPending = notif.status === "pending";
  const isAccepted = notif.status === "accepted";

  return (
    <div className={`rounded-2xl p-4 ${isPending ? "bg-[#1a1a1a]" : "bg-[#141414] opacity-60"}`}>
      {/* Header row */}
      <div className="flex items-start gap-3 mb-3">
        <Avatar className="h-9 w-9 flex-shrink-0">
          <AvatarImage src={notif.fromAvatar ?? undefined} />
          <AvatarFallback className="bg-neutral-800 text-xs font-medium text-neutral-300">
            {initials(notif.fromName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-neutral-200 leading-snug">
            <span className="font-semibold">{notif.fromName}</span>
            {" invited you to "}
            <span className="font-semibold">{notif.eventTitle}</span>
          </p>
          <p className="text-xs text-neutral-500 mt-0.5">
            {format(new Date(notif.eventDate), "EEE, MMM d · h:mm a")} · {notif.eventLocation}
          </p>
        </div>
      </div>

      {/* Status / actions */}
      {isPending ? (
        <div className="flex gap-2">
          <button
            onClick={() => onRespond(notif.id, "declined")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#2a2a2a] py-2 text-sm text-neutral-500 hover:border-red-900 hover:text-red-400 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Decline
          </button>
          <button
            onClick={() => onRespond(notif.id, "accepted")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            <Check className="h-3.5 w-3.5" />
            Accept
          </button>
        </div>
      ) : (
        <div className={`flex items-center gap-1.5 text-xs font-medium ${isAccepted ? "text-emerald-500" : "text-neutral-600"}`}>
          {isAccepted ? <CalendarCheck className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          {isAccepted ? "Added to your calendar" : "Declined"}
        </div>
      )}
    </div>
  );
}
