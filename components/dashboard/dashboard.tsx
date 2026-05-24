"use client";

import { useDashboardData } from "@/hooks/use-dashboard-data";

import { AssistantPanel } from "./assistant-panel";
import { CalendarBoard } from "./calendar-board";
import { Header } from "./header";
import { HabitTracker } from "./habit-tracker";
import { Notes } from "./notes";
import { ProgressRing } from "./progress-ring";
import { Schedule } from "./schedule";
import { TaskList } from "./task-list";
import { TopNav } from "./top-nav";
import { WeeklyPlanner } from "./weekly-planner";

export function Dashboard() {
  const {
    hydrated,
    view,
    setView,
    lastSavedAt,
    syncing,
    todayTasks,
    weeklyTasks,
    appointments,
    calendarEntries,
    habits,
    notes,
    completedCount,
    totalCount,
    progress,
    addDailyTask,
    addWeeklyTask,
    toggleTask,
    deleteTask,
    toggleHabit,
    setNotes,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    addCalendarEntry,
    deleteCalendarEntry,
    data,
  } = useDashboardData();

  if (!hydrated) {
    return (
      <div className="paper-bg flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full bg-[var(--forest)]/20" />
      </div>
    );
  }

  return (
    <div className="paper-bg min-h-screen">
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <TopNav
          view={view}
          onViewChange={setView}
          lastSavedAt={lastSavedAt}
          syncing={syncing}
          hydrated={hydrated}
        />

        <div className="mt-6 sm:mt-8">
          <Header />
        </div>

        {view === "daily" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Fixed left rail: progress + habits */}
            <aside className="flex flex-col gap-5 lg:col-span-3">
              <section className="animate-fade-up shrink-0">
                <ProgressRing
                  progress={progress}
                  completedCount={completedCount}
                  totalCount={totalCount}
                />
              </section>
              <section
                className="animate-fade-up shrink-0"
                style={{ animationDelay: "80ms" }}
              >
                <HabitTracker habits={habits} onToggle={toggleHabit} />
              </section>
            </aside>

            {/* Growing right: tasks + schedule side by side, notes below */}
            <div className="flex flex-col gap-5 lg:col-span-9">
              <div
                className="animate-fade-up grid gap-5 md:grid-cols-2 md:items-stretch"
                style={{ animationDelay: "120ms" }}
              >
                <TaskList
                  tasks={todayTasks}
                  onAdd={addDailyTask}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                />
                <Schedule
                  appointments={appointments}
                  onAdd={addAppointment}
                  onUpdate={updateAppointment}
                  onDelete={deleteAppointment}
                />
              </div>

              <section
                className="animate-fade-up"
                style={{ animationDelay: "200ms" }}
              >
                <Notes value={notes} onChange={setNotes} />
              </section>
            </div>
          </div>
        )}

        {view === "weekly" && (
          <section className="mt-8 animate-fade-up">
            <WeeklyPlanner
              weeklyTasks={weeklyTasks}
              onAdd={addWeeklyTask}
              onToggle={(id) => toggleTask(id, "weekly")}
              onDelete={(id) => deleteTask(id, "weekly")}
            />
          </section>
        )}

        {view === "calendar" && (
          <section className="mt-8 animate-fade-up">
            <CalendarBoard
              entries={calendarEntries}
              onAdd={addCalendarEntry}
              onDelete={deleteCalendarEntry}
            />
          </section>
        )}

        <AssistantPanel data={data} />

        <footer className="mt-12 text-center">
          <div className="lux-divider mx-auto mb-3 max-w-xs" />
          <p className="text-[10px] tracking-[0.18em] text-[var(--stone)] uppercase">
            Composed with care
          </p>
        </footer>
      </div>
    </div>
  );
}
