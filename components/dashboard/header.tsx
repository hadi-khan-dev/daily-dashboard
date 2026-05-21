"use client";

import { formatDisplayDate, getGreeting } from "@/lib/date-utils";

export function Header() {
  return (
    <header>
      <h1 className="font-display text-4xl font-medium tracking-tight text-[var(--charcoal)] sm:text-5xl">
        {getGreeting()}, <span className="italic text-[var(--brass)]">Hadi</span>
      </h1>
      <p className="mt-2 text-sm tracking-wide text-[var(--stone)]">
        {formatDisplayDate()}
      </p>
      <div className="lux-divider mt-4 max-w-md" />
    </header>
  );
}
