import { WeekView } from "@/components/calendar/week-view";

export default function CalendarPage() {
  return (
    <div>
      <div className="px-4 pt-6 pb-2">
        <h1 className="text-xl font-bold text-neutral-100">My Calendar</h1>
        <p className="text-sm text-neutral-500">Tap a day to see its events</p>
      </div>
      <WeekView />
    </div>
  );
}
