"use client";

import { FormEvent, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getMonthWeeks, toDateKey } from "@/lib/date-utils";
import type { CalendarEntry } from "@/lib/types";

const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type CalendarBoardProps = {
  entries: CalendarEntry[];
  onAdd: (date: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function CalendarBoard({
  entries,
  onAdd,
  onDelete,
}: CalendarBoardProps) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [viewDate, setViewDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [newTitle, setNewTitle] = useState("");

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const weeks = useMemo(() => getMonthWeeks(year, month), [year, month]);

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const entriesByDate = useMemo(() => {
    const map: Record<string, CalendarEntry[]> = {};
    for (const e of entries) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [entries]);

  const selectedEntries = entriesByDate[selectedDate] ?? [];

  function prevMonth() {
    setViewDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setViewDate(new Date(year, month + 1, 1));
  }

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAdd(selectedDate, newTitle);
    setNewTitle("");
  }

  return (
    <div className="space-y-5">
      <div className="vintage-card flex flex-col gap-4 rounded-sm px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-medium text-[var(--charcoal)]">
            {monthLabel}
          </h2>
          <p className="mt-1 text-xs text-[var(--stone)]">
            Click a day to select · Tasks appear on the board below
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setViewDate(today);
              setSelectedDate(todayKey);
            }}
          >
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={nextMonth} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Month board grid */}
      <div className="vintage-card overflow-hidden rounded-sm">
        <div className="grid grid-cols-7 border-b border-[var(--border)] bg-[var(--cream)]/40">
          {WEEK_LABELS.map((label) => (
            <div
              key={label}
              className="border-r border-[var(--border-subtle)] py-2.5 text-center last:border-r-0"
            >
              <span className="text-[10px] font-medium tracking-[0.14em] text-[var(--stone)] uppercase">
                {label}
              </span>
            </div>
          ))}
        </div>

        {weeks.map((week, wi) => (
          <div
            key={wi}
            className="grid grid-cols-7 border-b border-[var(--border-subtle)] last:border-b-0"
          >
            {week.map((date, di) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${wi}-${di}`}
                    className="min-h-[120px] border-r border-[var(--border-subtle)] bg-[var(--cream)]/20 last:border-r-0 sm:min-h-[140px]"
                  />
                );
              }

              const key = toDateKey(date);
              const isToday = key === todayKey;
              const isSelected = key === selectedDate;
              const dayEntries = entriesByDate[key] ?? [];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  className={cn(
                    "min-h-[120px] border-r border-[var(--border-subtle)] p-2 text-left transition-all duration-200 last:border-r-0 sm:min-h-[140px] sm:p-2.5",
                    "hover:bg-[var(--mahogany)]/[0.04]",
                    isSelected && "bg-[var(--forest)]/[0.06] ring-1 ring-inset ring-[var(--forest)]/25",
                    isToday && !isSelected && "bg-[var(--amber)]/[0.06]"
                  )}
                >
                  <span
                    className={cn(
                      "font-display text-sm font-medium",
                      isToday ? "text-[var(--forest)]" : "text-[var(--charcoal)]"
                    )}
                  >
                    {date.getDate()}
                  </span>

                  <div className="mt-2 space-y-1">
                    {dayEntries.slice(0, 4).map((entry) => (
                      <div
                        key={entry.id}
                        className="planner-card truncate rounded-sm px-1.5 py-1 text-[10px] leading-tight text-[var(--charcoal)] sm:text-[11px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {entry.title}
                      </div>
                    ))}
                    {dayEntries.length > 4 && (
                      <span className="text-[9px] text-[var(--stone)]">
                        +{dayEntries.length - 4} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Selected day detail board */}
      <div className="vintage-card rounded-sm p-5">
        <p className="font-display text-lg font-medium text-[var(--charcoal)]">
          {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>

        <form onSubmit={handleAdd} className="mt-4 flex gap-2">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add task or event..."
            className="flex-1"
          />
          <Button type="submit" size="icon" aria-label="Add entry">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {selectedEntries.length === 0 ? (
            <p className="col-span-full py-6 text-center text-sm text-[var(--stone)]">
              No tasks for this day. Add one above.
            </p>
          ) : (
            selectedEntries.map((entry) => (
              <div
                key={entry.id}
                className="group planner-card flex items-center justify-between rounded-sm px-3 py-3 transition-shadow hover:shadow-md"
              >
                <span className="text-sm text-[var(--charcoal)]">{entry.title}</span>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  className="opacity-0 transition-opacity group-hover:opacity-100 text-[var(--stone)] hover:text-[var(--mahogany)]"
                  aria-label="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
