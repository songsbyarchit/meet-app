const KEY = "meet_plans_made";

export function getPlansCount(): number {
  if (typeof window === "undefined") return 0;
  return parseInt(localStorage.getItem(KEY) ?? "0", 10);
}

export function incrementPlansCount(): number {
  const next = getPlansCount() + 1;
  localStorage.setItem(KEY, String(next));
  return next;
}
