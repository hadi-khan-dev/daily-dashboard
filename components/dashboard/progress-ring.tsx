"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ProgressRingProps = {
  progress: number;
  completedCount: number;
  totalCount: number;
};

const SIZE = 168;
const STROKE = 5;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ProgressRing({
  progress,
  completedCount,
  totalCount,
}: ProgressRingProps) {
  const offset = CIRCUMFERENCE - (progress / 100) * CIRCUMFERENCE;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Progress</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center pb-2">
        <div className="relative rounded-full border border-[var(--border-gold)]/30 p-3 shadow-[inset_0_2px_8px_rgba(92,64,51,0.08)]">
          <svg width={SIZE} height={SIZE} className="-rotate-90" aria-hidden>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE}
              className="text-[var(--border)]"
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={offset}
              className="text-[var(--forest)] transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-4xl font-semibold tabular-nums text-[var(--charcoal)]">
              {progress}%
            </span>
            <span className="mt-0.5 text-[9px] tracking-[0.16em] text-[var(--brass)] uppercase">
              Complete
            </span>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-[var(--stone)]">
          <span className="font-display text-base font-medium text-[var(--mahogany)]">
            {completedCount}
          </span>{" "}
          of{" "}
          <span className="font-display text-base font-medium text-[var(--mahogany)]">
            {totalCount}
          </span>{" "}
          tasks
        </p>
      </CardContent>
    </Card>
  );
}
