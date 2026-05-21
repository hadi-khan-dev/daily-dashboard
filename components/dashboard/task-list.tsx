"use client";

import { FormEvent, useState } from "react";
import { ListTodo, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type DisplayTask = {
  id: string;
  text: string;
  completed: boolean;
  source: "daily" | "weekly";
};

type TaskListProps = {
  tasks: DisplayTask[];
  onAdd: (text: string) => void;
  onToggle: (id: string, source: "daily" | "weekly") => void;
  onDelete: (id: string, source: "daily" | "weekly") => void;
};

export function TaskList({ tasks, onAdd, onToggle, onDelete }: TaskListProps) {
  const [input, setInput] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    onAdd(input);
    setInput("");
  }

  return (
    <Card className="flex h-full min-h-[280px] flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <ListTodo className="h-4 w-4 text-[var(--brass)]" strokeWidth={1.5} />
          Today&apos;s Tasks
        </CardTitle>
        <span className="font-display text-sm tabular-nums text-[var(--brass)]">
          {tasks.length}
        </span>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <form onSubmit={handleSubmit} className="flex shrink-0 gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a task..."
            className="flex-1"
          />
          <Button type="submit" size="icon" aria-label="Add task">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <ul className="min-h-[120px] flex-1 space-y-0.5 overflow-y-auto">
          {tasks.length === 0 ? (
            <li className="py-10 text-center text-sm italic text-[var(--stone)]">
              No tasks yet
            </li>
          ) : (
            tasks.map((task) => (
              <li
                key={`${task.source}-${task.id}`}
                title={
                  task.source === "weekly"
                    ? "Scheduled in your weekly planner"
                    : undefined
                }
                className={cn(
                  "group relative flex items-center gap-3 rounded-sm px-2 py-2.5 transition-all duration-200",
                  "hover:bg-[var(--mahogany)]/[0.04]",
                  task.source === "weekly" &&
                    "before:absolute before:left-0 before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-transparent before:via-[var(--brass)] before:to-transparent before:opacity-70",
                  task.source === "weekly" && "pl-3"
                )}
              >
                <Checkbox
                  id={`${task.source}-${task.id}`}
                  checked={task.completed}
                  onCheckedChange={() => onToggle(task.id, task.source)}
                />
                <label
                  htmlFor={`${task.source}-${task.id}`}
                  className={cn(
                    "flex-1 cursor-pointer text-sm leading-snug select-none",
                    task.completed
                      ? "line-through text-[var(--stone)]"
                      : "text-[var(--charcoal)]"
                  )}
                >
                  {task.text}
                </label>
                <button
                  type="button"
                  onClick={() => onDelete(task.id, task.source)}
                  className="shrink-0 rounded-sm p-1 opacity-0 transition-all group-hover:opacity-100 text-[var(--stone)] hover:bg-[var(--mahogany)]/5 hover:text-[var(--mahogany)]"
                  aria-label={`Delete ${task.text}`}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
