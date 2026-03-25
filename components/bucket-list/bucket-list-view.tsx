"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Plus, Upload, Trash2, Sparkles, X, Tag, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BucketListItem } from "@/types";
import {
  getStoredItems,
  addItem,
  updateItem,
  removeItem,
  seedIfEmpty,
} from "@/lib/local-bucket-list";
import { findBucketListMatches, SUGGESTED_TAGS } from "@/lib/mock";
import { MatchesSection } from "./matches-section";
import { cn } from "@/lib/utils";

// Web Speech API type shim
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: Event) => void) | null;
  onend: (() => void) | null;
}
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

// ── Tag chip ────────────────────────────────────────────────────────────────
function TagChip({
  tag,
  onRemove,
  dimmed,
}: {
  tag: string;
  onRemove?: () => void;
  dimmed?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tag === "solo"
          ? "bg-violet-500/15 text-violet-400"
          : "bg-[#262626] text-neutral-400",
        dimmed && "opacity-50"
      )}
    >
      {tag}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="text-neutral-600 hover:text-neutral-300 transition-colors"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

// ── Tag input (used in the add-item form) ───────────────────────────────────
function TagInput({
  selectedTags,
  onAdd,
  onRemove,
  customTags,
}: {
  selectedTags: string[];
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
  customTags: string[];
}) {
  const [input, setInput] = useState("");

  const suggestions = [
    ...new Set([...SUGGESTED_TAGS, ...customTags]),
  ].filter((t) => !selectedTags.includes(t));

  function commit(raw: string) {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (tag && !selectedTags.includes(tag)) onAdd(tag);
    setInput("");
  }

  return (
    <div className="flex flex-col gap-2 pt-1">
      {/* Selected tags */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map((t) => (
            <TagChip key={t} tag={t} onRemove={() => onRemove(t)} />
          ))}
        </div>
      )}

      {/* Custom tag text input */}
      <div className="flex items-center gap-2 border-b border-[#2a2a2a] pb-2">
        <Tag className="h-3.5 w-3.5 flex-shrink-0 text-neutral-700" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit(input);
            }
          }}
          placeholder="Type a tag and press Enter…"
          className="flex-1 bg-transparent text-xs text-neutral-400 placeholder-neutral-700 outline-none"
        />
      </div>

      {/* Suggestion chips */}
      <div className="flex flex-wrap gap-1.5">
        {suggestions.slice(0, 10).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => commit(t)}
            className="rounded-full border border-[#2a2a2a] px-2.5 py-0.5 text-xs text-neutral-600 hover:border-neutral-500 hover:text-neutral-300 transition-colors"
          >
            + {t}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Filter bar ───────────────────────────────────────────────────────────────
function FilterBar({
  allTags,
  active,
  onChange,
}: {
  allTags: string[];
  active: string | null;
  onChange: (tag: string | null) => void;
}) {
  if (allTags.length === 0) return null;

  return (
    <div className="-mx-4 px-4">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => onChange(null)}
          className={cn(
            "flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
            active === null
              ? "bg-white text-neutral-900"
              : "bg-[#1a1a1a] text-neutral-500 hover:text-neutral-300"
          )}
        >
          All
        </button>
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => onChange(active === tag ? null : tag)}
            className={cn(
              "flex-shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
              active === tag
                ? tag === "solo"
                  ? "bg-violet-500/30 text-violet-300"
                  : "bg-white text-neutral-900"
                : "bg-[#1a1a1a] text-neutral-500 hover:text-neutral-300"
            )}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Source label ─────────────────────────────────────────────────────────────
function sourceLabel(src: BucketListItem["source"]): string {
  if (src === "event") return "from event";
  if (src === "voice") return "voice";
  if (src === "import") return "imported";
  return "";
}

// ── Single item row with inline editing ──────────────────────────────────────
function ItemRow({
  item,
  activeFilter,
  onDelete,
  onSave,
}: {
  item: BucketListItem;
  activeFilter: string | null;
  onDelete: () => void;
  onSave: (text: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.text);
  const inputRef = useRef<HTMLInputElement>(null);

  function startEdit() {
    setDraft(item.text);
    setEditing(true);
    // Focus after render
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== item.text) onSave(trimmed);
    setEditing(false);
  }

  function cancel() {
    setDraft(item.text);
    setEditing(false);
  }

  const label = sourceLabel(item.source);

  return (
    <div className="group flex items-start gap-3 rounded-2xl bg-[#1a1a1a] px-4 py-3">
      <div className="mt-1.5 h-2 w-2 rounded-full bg-neutral-600 flex-shrink-0" />

      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            ref={inputRef}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commit(); }
              if (e.key === "Escape") cancel();
            }}
            onBlur={commit}
            className="w-full bg-transparent text-sm text-neutral-100 outline-none border-b border-neutral-600 pb-0.5"
          />
        ) : (
          <button
            onClick={startEdit}
            className="text-left text-sm text-neutral-200 hover:text-neutral-100 transition-colors w-full"
          >
            {item.text}
          </button>
        )}

        {/* Tags */}
        {item.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {item.tags.map((t) => (
              <TagChip
                key={t}
                tag={t}
                dimmed={activeFilter !== null && t !== activeFilter}
              />
            ))}
          </div>
        )}
        {label && !item.tags.length && (
          <p className="text-xs text-neutral-600 mt-0.5">{label}</p>
        )}
        {item.source === "event" && item.event_title && (
          <p className="text-xs text-neutral-600 mt-0.5">from {item.event_title}</p>
        )}
      </div>

      {/* Actions — edit icon visible on hover (or when editing), delete always on hover */}
      <div className="flex flex-shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        {!editing && (
          <button
            onClick={startEdit}
            className="rounded-full p-1.5 text-neutral-600 hover:bg-[#2a2a2a] hover:text-neutral-300 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={onDelete}
          className="rounded-full p-1.5 text-neutral-700 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Main view ────────────────────────────────────────────────────────────────
export function BucketListView() {
  const [items, setItems] = useState<BucketListItem[]>([]);
  const [input, setInput] = useState("");
  const [pendingTags, setPendingTags] = useState<string[]>([]);
  const [importText, setImportText] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [showMatches, setShowMatches] = useState(false);
  const [listening, setListening] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    seedIfEmpty();
    setItems(getStoredItems());
  }, []);

  function refresh() {
    setItems(getStoredItems());
  }

  // Collect all unique tags used across all items, preserving first-seen order
  const allTagsInUse = Array.from(
    new Set(items.flatMap((i) => i.tags))
  );

  // Custom tags = tags in use that aren't in SUGGESTED_TAGS
  const customTags = allTagsInUse.filter((t) => !SUGGESTED_TAGS.includes(t));

  // ── Add item ────────────────────────────────────────────────────────────
  function handleAdd() {
    const text = input.trim();
    if (!text) return;
    addItem(text, "manual", { tags: pendingTags });
    setInput("");
    setPendingTags([]);
    refresh();
  }

  // ── Import ───────────────────────────────────────────────────────────────
  function handleImport() {
    const lines = importText
      .split("\n")
      .map((l) => l.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);
    lines.forEach((line) => addItem(line, "import", { tags: pendingTags }));
    setImportText("");
    setShowImport(false);
    setPendingTags([]);
    refresh();
  }

  // ── Voice ────────────────────────────────────────────────────────────────
  function toggleVoice() {
    const API = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!API) {
      alert("Voice input is not supported in this browser.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new API();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognitionRef.current = recognition;
    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0]?.[0]?.transcript?.trim();
      if (transcript) {
        addItem(transcript, "voice", { tags: pendingTags });
        refresh();
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
  }

  // ── Delete / save ────────────────────────────────────────────────────────
  function handleDelete(id: string) {
    removeItem(id);
    refresh();
  }

  function handleSave(id: string, text: string) {
    updateItem(id, text);
    refresh();
  }

  // ── Filtered items ───────────────────────────────────────────────────────
  const visibleItems = activeFilter
    ? items.filter((i) => i.tags.includes(activeFilter))
    : items;

  // Matches always use all items (algorithm handles tag filtering per friend)
  const matches = findBucketListMatches(items);

  return (
    <div className="flex flex-col gap-5 px-4 py-6">
      {/* ── Add item ── */}
      <div className="rounded-2xl border border-[#2a2a2a] bg-[#0f0f0f] p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-200">Add to your list</h2>

        {/* Text + voice + add row */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. See a jazz concert"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            className="flex-1 rounded-xl border border-[#333] bg-[#1a1a1a] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-600 outline-none focus:border-neutral-600"
          />
          <Button
            size="sm"
            className="rounded-xl bg-white text-neutral-900 hover:bg-neutral-200"
            onClick={handleAdd}
            disabled={!input.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className={cn(
              "rounded-xl border-[#333]",
              listening
                ? "border-red-500/50 bg-red-500/10 text-red-400"
                : "bg-[#1a1a1a] text-neutral-400 hover:text-neutral-200"
            )}
            onClick={toggleVoice}
            title={listening ? "Stop recording" : "Voice input"}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        </div>

        {listening && (
          <p className="mt-2 text-xs text-red-400 animate-pulse">Listening…</p>
        )}

        {/* Tag input */}
        <div className="mt-3">
          <TagInput
            selectedTags={pendingTags}
            onAdd={(t) => setPendingTags((prev) => [...prev, t])}
            onRemove={(t) => setPendingTags((prev) => prev.filter((x) => x !== t))}
            customTags={customTags}
          />
        </div>

        {/* Import toggle */}
        <button
          onClick={() => setShowImport((s) => !s)}
          className="mt-3 flex items-center gap-1.5 text-xs text-neutral-600 hover:text-neutral-400 transition-colors"
        >
          <Upload className="h-3 w-3" />
          {showImport ? "Hide import" : "Paste a list to import"}
        </button>

        {showImport && (
          <div className="mt-3 flex flex-col gap-2">
            <textarea
              rows={4}
              placeholder={"One item per line, e.g.:\nSee the Northern Lights\nLearn to surf\nTry a pottery class"}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full rounded-xl border border-[#333] bg-[#1a1a1a] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-600 outline-none focus:border-neutral-600 resize-none"
            />
            <Button
              size="sm"
              className="self-end rounded-xl bg-white text-neutral-900 hover:bg-neutral-200"
              onClick={handleImport}
              disabled={!importText.trim()}
            >
              Import {importText.trim().split("\n").filter(Boolean).length} items
            </Button>
          </div>
        )}
      </div>

      {/* ── Matches CTA ── */}
      {matches.length > 0 && (
        <button
          onClick={() => setShowMatches(true)}
          className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-left transition-colors hover:bg-emerald-500/15"
        >
          <Sparkles className="h-5 w-5 flex-shrink-0 text-emerald-400" />
          <div>
            <p className="text-sm font-semibold text-emerald-400">
              {matches.length} shared bucket list {matches.length === 1 ? "dream" : "dreams"}
            </p>
            <p className="text-xs text-emerald-600">
              Tap to see what you have in common with friends
            </p>
          </div>
        </button>
      )}

      {/* ── Filter bar ── */}
      <FilterBar
        allTags={allTagsInUse}
        active={activeFilter}
        onChange={setActiveFilter}
      />

      {/* ── Item list ── */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-neutral-200">
          {activeFilter ? (
            <>
              <span className="text-neutral-500">{activeFilter}</span>
              {" · "}
              {visibleItems.length}
            </>
          ) : (
            <>My list · {items.length}</>
          )}
        </h2>

        {visibleItems.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-600">
            {activeFilter
              ? `No items tagged "${activeFilter}" yet.`
              : "Your bucket list is empty. Add something above!"}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {visibleItems.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                activeFilter={activeFilter}
                onDelete={() => handleDelete(item.id)}
                onSave={(text) => handleSave(item.id, text)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Matches sheet ── */}
      <MatchesSection
        open={showMatches}
        onClose={() => setShowMatches(false)}
        matches={matches}
      />
    </div>
  );
}
