"use client";

import { useState, useEffect } from "react";
import {
  format, startOfWeek, addDays, addWeeks,
  isSameDay, addDays as nextDay, subDays,
} from "date-fns";
import { ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMockCalendarEvents } from "@/lib/mock";
import { useActiveUser } from "@/lib/active-user";
import { getAcceptedEventIds } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import eventsJson from "@/data/events.json";

interface CalEvent {
  id?: string | null;
  summary?: string | null;
  start?: { dateTime?: string | null; date?: string | null };
  end?: { dateTime?: string | null; date?: string | null };
  description?: string | null;
  source?: { title?: string | null } | null;
}

function isMeetEvent(e: CalEvent) {
  return e.source?.title === "Meet App" || !!e.description?.includes("Created with Meet App");
}

function eventsForDay(day: Date, all: CalEvent[]) {
  return all.filter((e) => {
    const start = e.start?.dateTime ?? (e.start as any)?.date;
    return start ? isSameDay(new Date(start), day) : false;
  });
}

// ── EventRow ──────────────────────────────────────────────────────────────────
function EventRow({ e }: { e: CalEvent }) {
  const isMeet = isMeetEvent(e);
  const startTime = e.start?.dateTime ? format(new Date(e.start.dateTime), "h:mm a") : "All day";
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl px-4 py-3", isMeet ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-[#1a1a1a]")}>
      <div className={cn("h-2 w-2 rounded-full flex-shrink-0", isMeet ? "bg-emerald-500" : "bg-neutral-600")} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-neutral-200 truncate">{e.summary}</p>
        <p className="text-xs text-neutral-500">{startTime}</p>
      </div>
      {isMeet && (
        <span className="text-[10px] font-semibold uppercase text-emerald-400 bg-emerald-500/10 rounded-full px-2 py-0.5">
          Meet
        </span>
      )}
    </div>
  );
}

// ── DayView ───────────────────────────────────────────────────────────────────
function DayView({
  day, onBack, onChangeDay, allEvents,
}: {
  day: Date; onBack: () => void; onChangeDay: (d: Date) => void; allEvents: CalEvent[];
}) {
  const dayEvents = eventsForDay(day, allEvents);
  const isToday = isSameDay(day, new Date());

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-neutral-400 hover:text-neutral-200 transition-colors">
          <ArrowLeft className="h-4 w-4" />Week
        </button>
        <div className="flex-1" />
        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-neutral-200" onClick={() => onChangeDay(subDays(day, 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center min-w-[140px]">
          <p className={cn("text-sm font-semibold", isToday ? "text-white" : "text-neutral-200")}>{format(day, "EEEE")}</p>
          <p className="text-xs text-neutral-500">{format(day, "MMMM d, yyyy")}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-neutral-200" onClick={() => onChangeDay(nextDay(day, 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {dayEvents.length === 0 ? (
        <div className="py-16 text-center"><p className="text-sm text-neutral-600">Nothing scheduled</p></div>
      ) : (
        <div className="flex flex-col gap-2">{dayEvents.map((e) => <EventRow key={e.id} e={e} />)}</div>
      )}
    </div>
  );
}

// ── WeekGrid ──────────────────────────────────────────────────────────────────
function WeekGrid({
  weekOffset, onChangeOffset, onSelectDay, allEvents,
}: {
  weekOffset: number; onChangeOffset: (n: number) => void; onSelectDay: (d: Date) => void; allEvents: CalEvent[];
}) {
  const weekStart = startOfWeek(addWeeks(new Date(), weekOffset), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-neutral-200" onClick={() => onChangeOffset(weekOffset - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <p className="text-sm font-semibold text-neutral-200">{format(weekStart, "MMMM yyyy")}</p>
          <p className="text-xs text-neutral-500">{format(weekStart, "MMM d")} – {format(addDays(weekStart, 6), "MMM d")}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-neutral-200" onClick={() => onChangeOffset(weekOffset + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isToday = isSameDay(day, new Date());
          const dayEvts = eventsForDay(day, allEvents);
          const meetCount = dayEvts.filter(isMeetEvent).length;
          const personalCount = dayEvts.filter((e) => !isMeetEvent(e)).length;
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDay(day)}
              className="flex flex-col items-center gap-1.5 rounded-xl py-2 px-1 hover:bg-[#1a1a1a] active:bg-[#242424] transition-colors"
            >
              <span className="text-[10px] font-medium uppercase text-neutral-600">{format(day, "EEE")}</span>
              <div className={cn("flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold", isToday ? "bg-white text-neutral-900" : "text-neutral-300")}>
                {format(day, "d")}
              </div>
              <div className="flex gap-0.5 h-1.5 items-center">
                {personalCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-neutral-600" />}
                {meetCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 mt-2">
        {days.map((day) => {
          const dayEvts = eventsForDay(day, allEvents);
          if (dayEvts.length === 0) return null;
          return (
            <div key={day.toISOString()}>
              <button onClick={() => onSelectDay(day)} className="mb-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-300 transition-colors">
                {format(day, "EEEE, MMM d")} →
              </button>
              <div className="flex flex-col gap-1.5">{dayEvts.map((e) => <EventRow key={e.id} e={e} />)}</div>
            </div>
          );
        })}
        {days.every((d) => eventsForDay(d, allEvents).length === 0) && (
          <p className="py-12 text-center text-sm text-neutral-600">No events this week.</p>
        )}
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export function WeekView() {
  const { activeUser } = useActiveUser();
  const [mode, setMode] = useState<"week" | "day">("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [allEvents, setAllEvents] = useState<CalEvent[]>([]);

  useEffect(() => {
    const base = getMockCalendarEvents(activeUser.id) as CalEvent[];
    const acceptedIds = getAcceptedEventIds(activeUser.id);
    const accepted: CalEvent[] = acceptedIds.flatMap((eid) => {
      const ev = (eventsJson as any[]).find((e) => e.id === eid);
      if (!ev) return [];
      return [{
        id: `accepted-${ev.id}`,
        summary: `📍 ${ev.title}`,
        description: "Created with Meet App",
        source: { title: "Meet App" },
        start: { dateTime: ev.date },
        end: { dateTime: ev.end_date },
      }];
    });
    setAllEvents([...base, ...accepted]);
  }, [activeUser.id]);

  function handleSelectDay(day: Date) { setSelectedDay(day); setMode("day"); }

  function handleChangeDay(day: Date) {
    setSelectedDay(day);
    const newWeekStart = startOfWeek(day, { weekStartsOn: 1 });
    const currentWeekStart = startOfWeek(addWeeks(new Date(), weekOffset), { weekStartsOn: 1 });
    const diff = Math.round((newWeekStart.getTime() - currentWeekStart.getTime()) / (7 * 86400000));
    if (diff !== 0) setWeekOffset((w) => w + diff);
  }

  return (
    <div className="px-4 py-6">
      {mode === "week" ? (
        <WeekGrid weekOffset={weekOffset} onChangeOffset={setWeekOffset} onSelectDay={handleSelectDay} allEvents={allEvents} />
      ) : (
        <DayView day={selectedDay} onBack={() => setMode("week")} onChangeDay={handleChangeDay} allEvents={allEvents} />
      )}
    </div>
  );
}
