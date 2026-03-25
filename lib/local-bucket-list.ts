import { BucketListItem } from "@/types";

const KEY = "meet_bucket_list";

export function getStoredItems(): BucketListItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const items = JSON.parse(raw) as BucketListItem[];
    // Migrate: older items without a tags field get an empty array
    return items.map((item) => ({ ...item, tags: item.tags ?? [] }));
  } catch {
    return [];
  }
}

export function saveItems(items: BucketListItem[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addItem(
  text: string,
  source: BucketListItem["source"],
  options?: { tags?: string[]; event_title?: string }
): BucketListItem {
  const item: BucketListItem = {
    id: `bl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text: text.trim(),
    tags: options?.tags ?? [],
    source,
    event_title: options?.event_title,
    created_at: new Date().toISOString(),
  };
  const items = getStoredItems();
  saveItems([item, ...items]);
  return item;
}

export function updateItem(id: string, text: string): void {
  const trimmed = text.trim();
  if (!trimmed) return;
  const items = getStoredItems().map((i) =>
    i.id === id ? { ...i, text: trimmed } : i
  );
  saveItems(items);
}

export function removeItem(id: string): void {
  const items = getStoredItems().filter((i) => i.id !== id);
  saveItems(items);
}

export function seedIfEmpty(): void {
  const existing = getStoredItems();
  if (existing.length > 0) return;
  import("@/lib/mock").then(({ MOCK_USER_BUCKET_LIST }) => {
    // Assign demo tags so the matching & filter features are visible on first load
    const demoTags: string[][] = [
      ["close friends"],
      ["priya", "solo"],
      ["james", "sofia"],
      ["close friends"],
      ["uni friends"],
      ["yuki"],
    ];
    const seeded: BucketListItem[] = MOCK_USER_BUCKET_LIST.map((text, idx) => ({
      id: `bl-seed-${idx}`,
      text,
      tags: demoTags[idx] ?? [],
      source: "manual" as const,
      created_at: new Date(Date.now() - idx * 86400000).toISOString(),
    }));
    saveItems(seeded);
  });
}
