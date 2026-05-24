import { addDays, formatDisplayDate, getWeekdayIndex, toDateKey } from "@/lib/date-utils";
import { getTodayTasks } from "@/lib/storage-core";
import { WEEKDAYS } from "@/lib/types";
import type { DashboardData } from "@/lib/types";

function formatTaskList(
  items: { text: string; completed: boolean }[],
  empty = "None"
): string {
  if (items.length === 0) return empty;
  return items
    .map((t) => `- [${t.completed ? "x" : " "}] ${t.text}`)
    .join("\n");
}

export function getMissedTasksForDate(data: DashboardData, date: Date) {
  const dateKey = toDateKey(date);
  const weekday = getWeekdayIndex(date);

  const daily = data.dailyTasks.filter(
    (t) => t.date === dateKey && !t.completed
  );
  const weekly = data.weeklyTasks.filter(
    (t) => t.dayOfWeek === weekday && !t.completed
  );

  return {
    daily,
    weekly,
    all: [
      ...daily.map((t) => ({ ...t, source: "daily" as const })),
      ...weekly.map((t) => ({ ...t, source: "weekly" as const })),
    ],
  };
}

export function getCalendarEntriesForMonth(
  data: DashboardData,
  year: number,
  month: number
) {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return data.calendarEntries
    .filter((e) => e.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

export function buildAssistantContext(
  data: DashboardData,
  now: Date = new Date()
): string {
  const today = now;
  const yesterday = addDays(today, -1);
  const todayKey = toDateKey(today);
  const todayTasks = getTodayTasks(data, today);
  const missedYesterday = getMissedTasksForDate(data, yesterday);
  const monthEntries = getCalendarEntriesForMonth(
    data,
    today.getFullYear(),
    today.getMonth()
  );

  const weeklyByDay = WEEKDAYS.map((name, i) => {
    const tasks = data.weeklyTasks.filter((t) => t.dayOfWeek === i);
    return { day: name, tasks };
  });

  const habits = data.habits.map((h) => ({
    label: h.label,
    completed: h.completed,
  }));

  const appointments = [...data.appointments].sort((a, b) =>
    a.time.localeCompare(b.time)
  );

  return `
CURRENT DATE/TIME
- Today: ${formatDisplayDate(today)} (${todayKey})
- Yesterday: ${formatDisplayDate(yesterday)} (${toDateKey(yesterday)})

TODAY'S TASKS (daily + weekly for ${WEEKDAYS[getWeekdayIndex(today)]})
${formatTaskList(todayTasks)}

MISSED YESTERDAY (incomplete tasks scheduled for yesterday)
Daily:
${formatTaskList(missedYesterday.daily)}
Weekly (from ${WEEKDAYS[getWeekdayIndex(yesterday)]}):
${formatTaskList(missedYesterday.weekly)}

TODAY'S SCHEDULE (appointments — times are for today)
${appointments.length === 0 ? "None" : appointments.map((a) => `- ${a.time} — ${a.title}`).join("\n")}

CALENDAR THIS MONTH (${today.toLocaleDateString("en-US", { month: "long", year: "numeric" })})
${monthEntries.length === 0 ? "None" : monthEntries.map((e) => `- ${e.date}: ${e.title}`).join("\n")}

WEEKLY PLANNER (all days)
${weeklyByDay
  .map(
    (d) =>
      `${d.day}:\n${d.tasks.length ? d.tasks.map((t) => `  - [${t.completed ? "x" : " "}] ${t.text}`).join("\n") : "  (none)"}`
  )
  .join("\n")}

HABITS TODAY
${habits.map((h) => `- ${h.label}: ${h.completed ? "done" : "not done"}`).join("\n")}

NOTES (excerpt)
${data.notes.trim() ? data.notes.slice(0, 500) : "(empty)"}
`.trim();
}

export const ASSISTANT_SYSTEM_PROMPT = `You are a concise, friendly productivity assistant for the user's personal Daily Dashboard.
Answer ONLY using the dashboard data provided. If the data does not contain the answer, say so clearly.
Use short paragraphs or bullet lists. Be warm but brief — old-money elegant tone.
For "today", use TODAY'S TASKS, TODAY'S SCHEDULE, and HABITS TODAY.
For "this month" appointments/events, use CALENDAR THIS MONTH and TODAY'S SCHEDULE where relevant.
For "missed yesterday", use MISSED YESTERDAY section.
Never invent tasks, appointments, or dates not in the data.`;
