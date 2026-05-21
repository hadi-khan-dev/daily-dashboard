"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type NotesProps = {
  value: string;
  onChange: (value: string) => void;
};

export function Notes({ value, onChange }: NotesProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="normal-case">Notes</CardTitle>
        <span className="text-[9px] tracking-[0.12em] text-[var(--stone)] uppercase">
          Auto-saved
        </span>
      </CardHeader>
      <CardContent>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Thoughts, ideas, reminders..."
        />
      </CardContent>
    </Card>
  );
}
