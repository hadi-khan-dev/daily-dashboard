"use client";

import { FormEvent, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "@/lib/types";
import type { WeeklyTask } from "@/lib/types";
import { getWeekdayIndex } from "@/lib/date-utils";

type WeeklyPlannerProps = {
  weeklyTasks: WeeklyTask[];
  onAdd: (dayOfWeek: number, text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
};

export function WeeklyPlanner({
  weeklyTasks,
  onAdd,
  onToggle,
  onDelete,
}: WeeklyPlannerProps) {
  const todayIndex = getWeekdayIndex();
  const [inputs, setInputs] = useState<Record<number, string>>({});

  function handleSubmit(day: number, e: FormEvent) {
    e.preventDefault();
    const text = inputs[day]?.trim();
    if (!text) return;
    onAdd(day, text);
    setInputs((prev) => ({ ...prev, [day]: "" }));
  }

  return (
    <div className="vintage-card lux-frame overflow-hidden rounded-sm">
      <div className="border-b border-[var(--border)] px-6 py-5">
        <h2 className="font-display text-2xl font-medium text-[var(--charcoal)]">
          Weekly Planner
        </h2>
        <p className="mt-1 text-sm text-[var(--stone)]">
          Seven days · tasks sync to your daily view automatically
        </p>
        <div className="lux-divider mt-4" />
      </div>

      <div className="overflow-x-auto">
        <div className="grid w-full min-w-[720px] grid-cols-7">
          {WEEKDAYS.map((dayName, dayIndex) => {
            const dayTasks = weeklyTasks.filter((t) => t.dayOfWeek === dayIndex);
            const isToday = dayIndex === todayIndex;

            return (
              <div
                key={dayName}
                className={cn(
                  "flex min-w-0 flex-col border-r border-[var(--border)] last:border-r-0",
                  isToday && "bg-[var(--forest)]/[0.04]"
                )}
              >
                <div
                  className={cn(
                    "lux-column-header px-2 py-4 text-center",
                    isToday && "is-today"
                  )}
                >
                  <h3
                    className={cn(
                      "font-display text-lg font-medium leading-none",
                      isToday ? "text-[var(--forest)]" : "text-[var(--charcoal)]"
                    )}
                  >
                    {dayName}
                  </h3>
                  <p className="mt-1 text-[10px] tracking-[0.12em] text-[var(--stone)] uppercase">
                    {dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}
                  </p>
                  {isToday && (
                    <span className="mt-2 inline-block border border-[var(--brass)]/50 bg-[var(--brass)]/10 px-2 py-0.5 text-[9px] font-medium tracking-[0.14em] text-[var(--mahogany)] uppercase">
                      Today
                    </span>
                  )}
                </div>

                <ul className="min-h-[220px] flex-1">
                  {dayTasks.length === 0 ? (
                    <li className="px-3 py-8 text-center text-[11px] italic text-[var(--stone)]">
                      —
                    </li>
                  ) : (
                    dayTasks.map((task, i) => (
                      <li
                        key={task.id}
                        className={cn(
                          "group flex items-start gap-2 px-3 py-2.5",
                          i > 0 && "border-t border-[var(--border-subtle)]",
                          "hover:bg-[var(--mahogany)]/[0.04]"
                        )}
                      >
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={() => onToggle(task.id)}
                          className="mt-0.5 shrink-0"
                        />
                        <span
                          className={cn(
                            "min-w-0 flex-1 text-xs leading-relaxed text-[var(--charcoal)]",
                            task.completed && "line-through text-[var(--stone)]"
                          )}
                        >
                          {task.text}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDelete(task.id)}
                          className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-[var(--stone)] hover:text-[var(--mahogany)]"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </li>
                    ))
                  )}
                </ul>

                <form
                  onSubmit={(e) => handleSubmit(dayIndex, e)}
                  className="flex gap-1 border-t border-[var(--border)] bg-[var(--cream)]/30 p-2"
                >
                  <Input
                    value={inputs[dayIndex] ?? ""}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        [dayIndex]: e.target.value,
                      }))
                    }
                    placeholder="Add..."
                    className="h-8 min-w-0 flex-1 text-xs"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8 shrink-0"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </form>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
