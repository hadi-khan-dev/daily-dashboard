import type { DashboardData } from "./types";
import { getDeviceId } from "./persistence";

export function isCloudSyncEnabled(): boolean {
  return process.env.NEXT_PUBLIC_CLOUD_SYNC === "true";
}

export async function fetchCloudData(): Promise<{
  data: DashboardData | null;
  savedAt: number | null;
}> {
  if (!isCloudSyncEnabled()) {
    return { data: null, savedAt: null };
  }

  try {
    const deviceId = getDeviceId();
    const res = await fetch(
      `/api/sync?deviceId=${encodeURIComponent(deviceId)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return { data: null, savedAt: null };
    return (await res.json()) as {
      data: DashboardData | null;
      savedAt: number | null;
    };
  } catch {
    return { data: null, savedAt: null };
  }
}

export async function pushCloudData(
  data: DashboardData,
  savedAt: number
): Promise<boolean> {
  if (!isCloudSyncEnabled()) return false;

  try {
    const deviceId = getDeviceId();
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, data, savedAt }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function mergeData(
  local: DashboardData,
  localSavedAt: number | null,
  remote: DashboardData | null,
  remoteSavedAt: number | null
): DashboardData {
  if (!remote) return local;
  if (!remoteSavedAt) return local;
  if (!localSavedAt || remoteSavedAt > localSavedAt) return remote;
  return local;
}
