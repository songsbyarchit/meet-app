import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistance } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEventDate(dateStr: string): string {
  const date = new Date(dateStr);
  return format(date, "EEE, MMM d · h:mm a");
}

export function formatEventDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return format(date, "MMM d");
}

export function formatRelativeTime(dateStr: string): string {
  return formatDistance(new Date(dateStr), new Date(), { addSuffix: true });
}

export function formatPrice(price: "free" | "paid", amount?: number): string {
  if (price === "free") return "Free";
  if (amount) return `$${amount}`;
  return "Paid";
}

export function sourceLabel(source: string): string {
  const labels: Record<string, string> = {
    luma: "Luma",
    eventbrite: "Eventbrite",
    meetup: "Meetup",
    other: "Community",
  };
  return labels[source] ?? source;
}

export function sourceColor(source: string): string {
  const colors: Record<string, string> = {
    luma: "bg-violet-500/20 text-violet-400",
    eventbrite: "bg-orange-500/20 text-orange-400",
    meetup: "bg-red-500/20 text-red-400",
    other: "bg-neutral-700 text-neutral-400",
  };
  return colors[source] ?? "bg-neutral-700 text-neutral-400";
}
