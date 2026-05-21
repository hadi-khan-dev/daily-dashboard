import { getWeekdayIndex, toDateKey } from "./date-utils";
import type { DashboardData, Habit, WeeklyTask } from "./types";

export const DEFAULT_HABITS: Habit[] = [
  { id: "workout", label: "Workout", icon: "dumbbell", completed: false },
  { id: "water", label: "Drink Water", icon: "droplets", completed: false },
  { id: "writing", label: "Writing", icon: "pen-line", completed: false },
  { id: "meditation", label: "Meditation", icon: "flower-2", completed: false },
  { id: "reading", label: "Reading", icon: "book-open", completed: false },
  { id: "sleep", label: "Sleep Early", icon: "moon", completed: false },
];

export const DEFAULT_APPOINTMENTS = [
  { id: "1", time: "09:00", title: "Team standup" },
  { id: "2", time: "11:30", title: "Design review" },
  { id: "3", time: "14:00", title: "Client call" },
];

export const DEFAULT_WEEKLY_TASKS: WeeklyTask[] = [
  { id: "w1", text: "Workout", completed: false, dayOfWeek: 0 },
  { id: "w2", text: "Study", completed: false, dayOfWeek: 0 },
  { id: "w3", text: "Grocery shopping", completed: false, dayOfWeek: 2 },
  { id: "w4", text: "Meeting", completed: false, dayOfWeek: 2 },
];

export const DEFAULT_DATA: DashboardData = {
  dailyTasks: [],
  weeklyTasks: DEFAULT_WEEKLY_TASKS,
  appointments: DEFAULT_APPOINTMENTS,
  calendarEntries: [],
  habits: DEFAULT_HABITS,
  notes: "",
};

type LegacyData = {
  tasks?: { id: string; text: string; completed: boolean }[];
  habits?: Habit[];
  notes?: string;
};

export function migrateLegacy(parsed: LegacyData): DashboardData {
  const today = toDateKey();
  return {
    ...DEFAULT_DATA,
    dailyTasks: (parsed.tasks ?? []).map((t) => ({
      ...t,
      date: today,
    })),
    habits: parsed.habits?.length
      ? normalizeHabits(parsed.habits)
      : DEFAULT_HABITS,
    notes: parsed.notes ?? "",
  };
}

export function normalizeHabits(habits: Habit[]): Habit[] {
  return DEFAULT_HABITS.map((def) => {
    const saved = habits.find((h) => h.id === def.id);
    return saved ? { ...def, completed: saved.completed } : def;
  });
}

export function getTodayTasks(data: DashboardData, date: Date = new Date()) {
  const todayKey = toDateKey(date);
  const weekday = getWeekdayIndex(date);

  const weekly = data.weeklyTasks
    .filter((t) => t.dayOfWeek === weekday)
    .map((t) => ({ ...t, source: "weekly" as const }));

  const daily = data.dailyTasks
    .filter((t) => t.date === todayKey)
    .map((t) => ({ ...t, source: "daily" as const }));

  return [...weekly, ...daily];
}
