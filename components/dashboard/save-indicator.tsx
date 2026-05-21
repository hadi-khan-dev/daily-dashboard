"use client";

import { Check, Cloud, Loader2 } from "lucide-react";

type SaveIndicatorProps = {
  lastSavedAt: number | null;
  syncing: boolean;
  hydrated: boolean;
};

export function SaveIndicator({
  lastSavedAt,
  syncing,
  hydrated,
}: SaveIndicatorProps) {
  if (!hydrated) {
    return (
      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[var(--stone)] uppercase">
        <Loader2 className="h-3 w-3 animate-spin" />
        Loading...
      </span>
    );
  }

  if (syncing) {
    return (
      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[var(--brass)] uppercase">
        <Cloud className="h-3 w-3" />
        Syncing...
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[var(--forest)] uppercase">
      <Check className="h-3 w-3" strokeWidth={2} />
      {lastSavedAt ? "All changes saved" : "Ready"}
    </span>
  );
}
