"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  fetchCloudData,
  isCloudSyncEnabled,
  mergeData,
  pushCloudData,
} from "@/lib/cloud-sync";
import {
  loadPersistedData,
  savePersistedData,
} from "@/lib/persistence";
import { getTodayTasks } from "@/lib/storage-core";
import { DEFAULT_DATA } from "@/lib/storage-core";
import { toDateKey } from "@/lib/date-utils";
import type {
  Appointment,
  CalendarEntry,
  DashboardData,
  ViewMode,
  WeeklyTask,
} from "@/lib/types";

const NOTES_DEBOUNCE_MS = 400;
const CLOUD_DEBOUNCE_MS = 1200;

export function useDashboardData() {
  const [data, setData] = useState<DashboardData>(DEFAULT_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<ViewMode>("daily");
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);

  const dataRef = useRef(data);
  const savedAtRef = useRef<number | null>(null);
  const notesDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cloudDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  dataRef.current = data;

  const persist = useCallback((next: DashboardData) => {
    const savedAt = savePersistedData(next);
    savedAtRef.current = savedAt;
    setLastSavedAt(savedAt);
    return savedAt;
  }, []);

  const scheduleCloudPush = useCallback(
    (next: DashboardData, savedAt: number) => {
      if (!isCloudSyncEnabled()) return;
      if (cloudDebounceRef.current) clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = setTimeout(async () => {
        setSyncing(true);
        await pushCloudData(next, savedAt);
        setSyncing(false);
      }, CLOUD_DEBOUNCE_MS);
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const local = loadPersistedData();
      let merged = local.data;
      let savedAt = local.savedAt;

      if (isCloudSyncEnabled()) {
        setSyncing(true);
        const cloud = await fetchCloudData();
        if (!cancelled && cloud.data) {
          merged = mergeData(local.data, local.savedAt, cloud.data, cloud.savedAt);
          savedAt = Math.max(local.savedAt ?? 0, cloud.savedAt ?? 0) || Date.now();
          persist(merged);
        }
        if (!cancelled) setSyncing(false);
      }

      if (!cancelled) {
        setData(merged);
        savedAtRef.current = savedAt;
        setLastSavedAt(savedAt);
        setHydrated(true);
      }
    }

    init();

    const onStorage = (e: StorageEvent) => {
      if (e.key !== "daily-dashboard-data" && e.key !== "daily-dashboard-data-backup") {
        return;
      }
      const loaded = loadPersistedData();
      setData(loaded.data);
      setLastSavedAt(loaded.savedAt);
    };

    const onBeforeUnload = () => {
      persist(dataRef.current);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        persist(dataRef.current);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (notesDebounceRef.current) clearTimeout(notesDebounceRef.current);
      if (cloudDebounceRef.current) clearTimeout(cloudDebounceRef.current);
    };
  }, [persist]);

  const todayTasks = useMemo(() => getTodayTasks(data), [data]);

  const completedCount = todayTasks.filter((t) => t.completed).length;
  const totalCount = todayTasks.length;
  const progress =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const updateData = useCallback(
    (updater: (prev: DashboardData) => DashboardData) => {
      setData((prev) => {
        const next = updater(prev);
        const savedAt = persist(next);
        scheduleCloudPush(next, savedAt);
        return next;
      });
    },
    [persist, scheduleCloudPush]
  );

  const addDailyTask = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      dailyTasks: [
        ...prev.dailyTasks,
        {
          id: crypto.randomUUID(),
          text: trimmed,
          completed: false,
          date: toDateKey(),
        },
      ],
    }));
  }, [updateData]);

  const addWeeklyTask = useCallback((dayOfWeek: number, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      weeklyTasks: [
        ...prev.weeklyTasks,
        {
          id: crypto.randomUUID(),
          text: trimmed,
          completed: false,
          dayOfWeek,
        },
      ],
    }));
  }, [updateData]);

  const toggleTask = useCallback((id: string, source: "daily" | "weekly") => {
    updateData((prev) => {
      if (source === "weekly") {
        return {
          ...prev,
          weeklyTasks: prev.weeklyTasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          ),
        };
      }
      return {
        ...prev,
        dailyTasks: prev.dailyTasks.map((t) =>
          t.id === id ? { ...t, completed: !t.completed } : t
        ),
      };
    });
  }, [updateData]);

  const deleteTask = useCallback((id: string, source: "daily" | "weekly") => {
    updateData((prev) => {
      if (source === "weekly") {
        return {
          ...prev,
          weeklyTasks: prev.weeklyTasks.filter((t) => t.id !== id),
        };
      }
      return {
        ...prev,
        dailyTasks: prev.dailyTasks.filter((t) => t.id !== id),
      };
    });
  }, [updateData]);

  const updateWeeklyTask = useCallback(
    (id: string, updates: Partial<Pick<WeeklyTask, "text" | "dayOfWeek">>) => {
      updateData((prev) => ({
        ...prev,
        weeklyTasks: prev.weeklyTasks.map((t) =>
          t.id === id ? { ...t, ...updates } : t
        ),
      }));
    },
    [updateData]
  );

  const toggleHabit = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id ? { ...h, completed: !h.completed } : h
      ),
    }));
  }, [updateData]);

  const setNotes = useCallback(
    (notes: string) => {
      setData((prev) => {
        const next = { ...prev, notes };
        if (notesDebounceRef.current) clearTimeout(notesDebounceRef.current);
        notesDebounceRef.current = setTimeout(() => {
          const savedAt = persist(next);
          scheduleCloudPush(next, savedAt);
        }, NOTES_DEBOUNCE_MS);
        return next;
      });
    },
    [persist, scheduleCloudPush]
  );

  const addAppointment = useCallback(
    (appointment: Omit<Appointment, "id">) => {
      updateData((prev) => ({
        ...prev,
        appointments: [
          ...prev.appointments,
          { ...appointment, id: crypto.randomUUID() },
        ].sort((a, b) => a.time.localeCompare(b.time)),
      }));
    },
    [updateData]
  );

  const updateAppointment = useCallback(
    (id: string, updates: Partial<Omit<Appointment, "id">>) => {
      updateData((prev) => ({
        ...prev,
        appointments: prev.appointments
          .map((a) => (a.id === id ? { ...a, ...updates } : a))
          .sort((a, b) => a.time.localeCompare(b.time)),
      }));
    },
    [updateData]
  );

  const deleteAppointment = useCallback(
    (id: string) => {
      updateData((prev) => ({
        ...prev,
        appointments: prev.appointments.filter((a) => a.id !== id),
      }));
    },
    [updateData]
  );

  const addCalendarEntry = useCallback((date: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    updateData((prev) => ({
      ...prev,
      calendarEntries: [
        ...prev.calendarEntries,
        { id: crypto.randomUUID(), date, title: trimmed },
      ],
    }));
  }, [updateData]);

  const deleteCalendarEntry = useCallback(
    (id: string) => {
      updateData((prev) => ({
        ...prev,
        calendarEntries: prev.calendarEntries.filter((e) => e.id !== id),
      }));
    },
    [updateData]
  );

  return {
    hydrated,
    view,
    setView,
    lastSavedAt,
    syncing,
    data,
    todayTasks,
    weeklyTasks: data.weeklyTasks,
    appointments: data.appointments,
    calendarEntries: data.calendarEntries,
    habits: data.habits,
    notes: data.notes,
    completedCount,
    totalCount,
    progress,
    addDailyTask,
    addWeeklyTask,
    toggleTask,
    deleteTask,
    updateWeeklyTask,
    toggleHabit,
    setNotes,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    addCalendarEntry,
    deleteCalendarEntry,
  };
}
