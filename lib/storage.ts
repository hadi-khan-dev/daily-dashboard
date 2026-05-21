export {
  DEFAULT_DATA,
  DEFAULT_HABITS,
  DEFAULT_APPOINTMENTS,
  DEFAULT_WEEKLY_TASKS,
  getTodayTasks,
  migrateLegacy,
  normalizeHabits,
} from "./storage-core";

export {
  loadPersistedData as loadDashboardData,
  savePersistedData as saveDashboardData,
  getDeviceId,
  STORAGE_KEY,
} from "./persistence";
