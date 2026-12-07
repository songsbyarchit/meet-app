"use client";

import { useEffect, useState } from "react";
import { getPlansCount } from "@/lib/plans-counter";

export function PlansMadeCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(getPlansCount());
    // Re-read after the tab regains focus (e.g. returning from a plan)
    const handler = () => setCount(getPlansCount());
    window.addEventListener("focus", handler);
    return () => window.removeEventListener("focus", handler);
  }, []);

  if (count === 0) return null;

  return (
    <span className="text-xs text-neutral-600">
      {count} {count === 1 ? "plan" : "plans"} made
    </span>
  );
}
