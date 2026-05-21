import type { DashboardData } from "./types";
import {
  DEFAULT_DATA,
  migrateLegacy,
  normalizeHabits,
} from "./storage-core";

export const STORAGE_VERSION = 2;
export const STORAGE_KEY = "daily-dashboard-data";
export const BACKUP_KEY = "daily-dashboard-data-backup";
export const DEVICE_ID_KEY = "daily-dashboard-device-id";

type StoredPayload = {
  version: number;
  data: DashboardData;
  savedAt: number;
};

type LegacyStored = {
  tasks?: { id: string; text: string; completed: boolean }[];
  habits?: DashboardData["habits"];
  notes?: string;
  dailyTasks?: DashboardData["dailyTasks"];
  weeklyTasks?: DashboardData["weeklyTasks"];
  appointments?: DashboardData["appointments"];
  calendarEntries?: DashboardData["calendarEntries"];
};

function isDashboardData(value: unknown): value is DashboardData {
  if (!value || typeof value !== "object") return false;
  const d = value as DashboardData;
  return (
    Array.isArray(d.dailyTasks) &&
    Array.isArray(d.weeklyTasks) &&
    Array.isArray(d.appointments) &&
    Array.isArray(d.calendarEntries) &&
    Array.isArray(d.habits) &&
    typeof d.notes === "string"
  );
}

function normalizeLoaded(data: DashboardData): DashboardData {
  return {
    dailyTasks: data.dailyTasks ?? [],
    weeklyTasks: data.weeklyTasks ?? DEFAULT_DATA.weeklyTasks,
    appointments: data.appointments ?? DEFAULT_DATA.appointments,
    calendarEntries: data.calendarEntries ?? [],
    habits: normalizeHabits(data.habits ?? DEFAULT_DATA.habits),
    notes: data.notes ?? "",
  };
}

function parsePayload(raw: string): DashboardData | null {
  try {
    const parsed = JSON.parse(raw) as StoredPayload & LegacyStored;

    if (parsed.version === STORAGE_VERSION && isDashboardData(parsed.data)) {
      return normalizeLoaded(parsed.data);
    }

    if (parsed.tasks && !parsed.dailyTasks) {
      return migrateLegacy(parsed);
    }

    if (isDashboardData(parsed)) {
      return normalizeLoaded(parsed);
    }

    if (parsed.data && isDashboardData(parsed.data)) {
      return normalizeLoaded(parsed.data);
    }

    if (parsed.dailyTasks || parsed.weeklyTasks) {
      return normalizeLoaded({
        ...DEFAULT_DATA,
        dailyTasks: parsed.dailyTasks ?? [],
        weeklyTasks: parsed.weeklyTasks ?? DEFAULT_DATA.weeklyTasks,
        appointments: parsed.appointments ?? DEFAULT_DATA.appointments,
        calendarEntries: parsed.calendarEntries ?? [],
        habits: parsed.habits ?? DEFAULT_DATA.habits,
        notes: parsed.notes ?? "",
      });
    }

    return null;
  } catch {
    return null;
  }
}

export function getDeviceId(): string {
  if (typeof window === "undefined") return "server";

  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function loadPersistedData(): {
  data: DashboardData;
  savedAt: number | null;
} {
  if (typeof window === "undefined") {
    return { data: DEFAULT_DATA, savedAt: null };
  }

  const sources = [
    localStorage.getItem(STORAGE_KEY),
    localStorage.getItem(BACKUP_KEY),
  ].filter(Boolean) as string[];

  for (const raw of sources) {
    const data = parsePayload(raw);
    if (data) {
      try {
        const parsed = JSON.parse(raw) as StoredPayload;
        return { data, savedAt: parsed.savedAt ?? null };
      } catch {
        return { data, savedAt: null };
      }
    }
  }

  return { data: DEFAULT_DATA, savedAt: null };
}

export function savePersistedData(data: DashboardData): number {
  if (typeof window === "undefined") return Date.now();

  const savedAt = Date.now();
  const payload: StoredPayload = {
    version: STORAGE_VERSION,
    data: normalizeLoaded(data),
    savedAt,
  };

  const json = JSON.stringify(payload);

  try {
    localStorage.setItem(STORAGE_KEY, json);
    localStorage.setItem(BACKUP_KEY, json);
  } catch (e) {
    console.error("Failed to save dashboard data:", e);
  }

  return savedAt;
}
