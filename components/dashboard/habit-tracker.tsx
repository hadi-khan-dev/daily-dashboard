"use client";

import {
  BookOpen,
  Dumbbell,
  Droplets,
  Flower2,
  Moon,
  PenLine,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Habit } from "@/lib/types";

const ICON_MAP: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  droplets: Droplets,
  "pen-line": PenLine,
  "flower-2": Flower2,
  "book-open": BookOpen,
  moon: Moon,
};

type HabitTrackerProps = {
  habits: Habit[];
  onToggle: (id: string) => void;
};

export function HabitTracker({ habits, onToggle }: HabitTrackerProps) {
  const done = habits.filter((h) => h.completed).length;
  const total = habits.length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Habits</CardTitle>
        <span className="font-display text-lg tabular-nums text-[var(--brass)]">
          {done}/{total}
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] tracking-[0.1em] text-[var(--stone)] uppercase">
            <span>Progress</span>
            <span className="font-display text-sm normal-case tracking-normal text-[var(--mahogany)]">
              {progress}%
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--cream)]/80"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Habits progress: ${done} of ${total} complete`}
          >
            <div
              className="h-full rounded-sm bg-gradient-to-r from-[var(--forest)] to-[var(--moss)] transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <ul className="space-y-2">
          {habits.map((habit) => {
            const Icon = ICON_MAP[habit.icon] ?? PenLine;
            return (
              <li key={habit.id}>
                <button
                  type="button"
                  onClick={() => onToggle(habit.id)}
                  className={cn(
                    "group flex w-full items-center gap-3 border px-3 py-2.5 text-left transition-all duration-200",
                    habit.completed
                      ? "border-[var(--forest)]/40 bg-[var(--forest)]/[0.1] shadow-[inset_0_1px_0_rgba(212,184,150,0.15)]"
                      : "border-[var(--border-subtle)] bg-[var(--parchment)]/40 hover:border-[var(--border-gold)] hover:bg-[var(--cream)]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center border transition-colors",
                      habit.completed
                        ? "border-[var(--brass)] bg-[var(--forest)] text-[var(--gold-light)]"
                        : "border-[var(--border)] bg-[var(--cream)] text-[var(--stone)] group-hover:border-[var(--brass)] group-hover:text-[var(--mahogany)]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                  <span
                    className={cn(
                      "text-sm font-medium tracking-wide",
                      habit.completed
                        ? "text-[var(--forest)]"
                        : "text-[var(--charcoal)]"
                    )}
                  >
                    {habit.label}
                  </span>
                  <span
                    className={cn(
                      "ml-auto h-2 w-2 rounded-full border transition-all",
                      habit.completed
                        ? "border-[var(--gold-light)] bg-[var(--brass)]"
                        : "border-[var(--border)] bg-transparent"
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
