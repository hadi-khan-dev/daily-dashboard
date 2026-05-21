"use client";

import { SaveIndicator } from "./save-indicator";
import { cn } from "@/lib/utils";
import type { ViewMode } from "@/lib/types";

const TABS: { id: ViewMode; label: string }[] = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "calendar", label: "Calendar" },
];

type TopNavProps = {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
  lastSavedAt: number | null;
  syncing: boolean;
  hydrated: boolean;
};

export function TopNav({
  view,
  onViewChange,
  lastSavedAt,
  syncing,
  hydrated,
}: TopNavProps) {
  return (
    <nav className="vintage-nav lux-frame sticky top-0 z-40 mx-auto flex max-w-7xl flex-col gap-4 rounded-sm px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <div className="relative flex h-11 w-11 items-center justify-center border border-[var(--border-gold)] bg-gradient-to-br from-[var(--parchment)] to-[var(--cream)] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          <span className="font-display text-xl font-semibold text-[var(--forest)]">
            D
          </span>
        </div>
        <div>
          <p className="font-display text-xl font-medium tracking-tight text-[var(--charcoal)]">
            Daily Dashboard
          </p>
          <p className="text-[10px] tracking-[0.2em] text-[var(--brass)] uppercase">
            Old Money · Est. MMXXVI
          </p>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4">
        <SaveIndicator
          lastSavedAt={lastSavedAt}
          syncing={syncing}
          hydrated={hydrated}
        />
        <div className="flex border border-[var(--border)] bg-[var(--cream)]/60 p-0.5 shadow-[inset_0_1px_2px_rgba(92,64,51,0.06)]">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onViewChange(tab.id)}
            className={cn(
              "min-w-[5.5rem] px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-200",
              view === tab.id
                ? "bg-[var(--forest)] text-[var(--gold-light)] shadow-sm"
                : "text-[var(--stone)] hover:bg-[var(--parchment)] hover:text-[var(--mahogany)]"
            )}
          >
            {tab.label}
          </button>
        ))}
        </div>
      </div>
    </nav>
  );
}
