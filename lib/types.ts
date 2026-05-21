export type Task = {
  id: string;
  text: string;
  completed: boolean;
};

export type DailyTask = Task & {
  date: string;
};

export type WeeklyTask = Task & {
  dayOfWeek: number;
};

export type Habit = {
  id: string;
  label: string;
  icon: string;
  completed: boolean;
};

export type Appointment = {
  id: string;
  time: string;
  title: string;
};

export type CalendarEntry = {
  id: string;
  date: string;
  title: string;
};

export type DashboardData = {
  dailyTasks: DailyTask[];
  weeklyTasks: WeeklyTask[];
  appointments: Appointment[];
  calendarEntries: CalendarEntry[];
  habits: Habit[];
  notes: string;
};

export type ViewMode = "daily" | "weekly" | "calendar";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
