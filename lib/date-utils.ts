export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Monday = 0 … Sunday = 6 */
export function getWeekdayIndex(date: Date = new Date()): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

export function formatDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function getCalendarStartOffset(year: number, month: number): number {
  const first = new Date(year, month, 1);
  const day = first.getDay();
  return day === 0 ? 6 : day - 1;
}

export type CalendarWeek = (Date | null)[];

export function getMonthWeeks(year: number, month: number): CalendarWeek[] {
  const offset = getCalendarStartOffset(year, month);
  const lastDay = new Date(year, month + 1, 0).getDate();
  const weeks: CalendarWeek[] = [];
  let currentWeek: CalendarWeek = Array(offset).fill(null);

  for (let d = 1; d <= lastDay; d++) {
    currentWeek.push(new Date(year, month, d));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  return weeks;
}
