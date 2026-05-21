"use client";

import { FormEvent, useState } from "react";
import { Clock, Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Appointment } from "@/lib/types";

type ScheduleProps = {
  appointments: Appointment[];
  onAdd: (data: Omit<Appointment, "id">) => void;
  onUpdate: (id: string, data: Partial<Omit<Appointment, "id">>) => void;
  onDelete: (id: string) => void;
};

export function Schedule({
  appointments,
  onAdd,
  onUpdate,
  onDelete,
}: ScheduleProps) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [time, setTime] = useState("09:00");
  const [title, setTitle] = useState("");

  function resetForm() {
    setTime("09:00");
    setTitle("");
    setAdding(false);
    setEditingId(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingId) {
      onUpdate(editingId, { time, title: title.trim() });
    } else {
      onAdd({ time, title: title.trim() });
    }
    resetForm();
  }

  function startEdit(item: Appointment) {
    setEditingId(item.id);
    setTime(item.time);
    setTitle(item.title);
    setAdding(true);
  }

  return (
    <Card className="flex h-full min-h-[280px] flex-col">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[var(--brass)]" strokeWidth={1.5} />
          Schedule
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            resetForm();
            setAdding(true);
          }}
          className="h-7 gap-1 text-xs text-[var(--mahogany)]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2">
        {adding && (
          <form
            onSubmit={handleSubmit}
            className="shrink-0 space-y-2 border border-[var(--border)] bg-[var(--parchment)]/60 p-3"
          >
            <div className="flex gap-2">
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-28"
              />
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Appointment"
                className="flex-1"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-1.5">
              <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
                <X className="h-3.5 w-3.5" />
              </Button>
              <Button type="submit" size="sm">
                {editingId ? "Save" : "Add"}
              </Button>
            </div>
          </form>
        )}

        <ul className="min-h-[120px] flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
          {appointments.length === 0 ? (
            <li className="py-10 text-center text-sm italic text-[var(--stone)]">
              No appointments
            </li>
          ) : (
            appointments.map((item) => (
              <li
                key={item.id}
                className="group flex items-center gap-3 py-3 transition-colors hover:bg-[var(--mahogany)]/[0.04]"
              >
                <span className="min-w-[3.25rem] font-display text-sm font-medium tabular-nums text-[var(--brass)]">
                  {item.time}
                </span>
                <span className="h-4 w-px bg-[var(--border-gold)]" />
                <span className="flex-1 truncate text-sm text-[var(--charcoal)]">
                  {item.title}
                </span>
                <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => startEdit(item)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onDelete(item.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
