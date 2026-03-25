"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

const CITIES = [
  "San Francisco",
  "New York",
  "Los Angeles",
  "Chicago",
  "Austin",
  "Seattle",
  "Boston",
  "Miami",
  "Denver",
  "Portland",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveCity() {
    if (!selectedCity) return;
    setSaving(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city: selectedCity }),
    });
    router.push("/discover");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-neutral-900">Where are you based?</h1>
          <p className="text-sm text-neutral-500">
            We'll show you events happening near you.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {CITIES.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium text-left transition-colors ${
                selectedCity === city
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300"
              }`}
            >
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              {city}
            </button>
          ))}
        </div>

        <Button
          className="w-full rounded-2xl bg-neutral-900 py-6 text-base font-semibold text-white hover:bg-neutral-800"
          disabled={!selectedCity || saving}
          onClick={saveCity}
        >
          {saving ? "Saving…" : "Get started →"}
        </Button>
      </div>
    </main>
  );
}
