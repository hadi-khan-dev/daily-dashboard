import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

import type { DashboardData } from "@/lib/types";
import { normalizeHabits } from "@/lib/storage-core";

export const dynamic = "force-dynamic";

type SyncRecord = {
  data: DashboardData;
  savedAt: number;
};

function getRedis(): Redis | null {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }
  return Redis.fromEnv();
}

const memoryFallback = new Map<string, SyncRecord>();

function isValidData(data: unknown): data is DashboardData {
  if (!data || typeof data !== "object") return false;
  const d = data as DashboardData;
  return (
    Array.isArray(d.dailyTasks) &&
    Array.isArray(d.weeklyTasks) &&
    Array.isArray(d.appointments) &&
    Array.isArray(d.calendarEntries) &&
    Array.isArray(d.habits) &&
    typeof d.notes === "string"
  );
}

async function readRecord(deviceId: string): Promise<SyncRecord | null> {
  const redis = getRedis();
  if (redis) {
    return (await redis.get<SyncRecord>(`dashboard:${deviceId}`)) ?? null;
  }
  return memoryFallback.get(deviceId) ?? null;
}

async function writeRecord(deviceId: string, record: SyncRecord): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.set(`dashboard:${deviceId}`, record);
    return;
  }
  memoryFallback.set(deviceId, record);
}

export async function GET(request: NextRequest) {
  const deviceId = request.nextUrl.searchParams.get("deviceId");
  if (!deviceId) {
    return NextResponse.json({ error: "deviceId required" }, { status: 400 });
  }

  const record = await readRecord(deviceId);
  if (!record) {
    return NextResponse.json({ data: null, savedAt: null });
  }

  return NextResponse.json(record);
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      deviceId?: string;
      data?: DashboardData;
      savedAt?: number;
    };

    if (!body.deviceId || !isValidData(body.data) || typeof body.savedAt !== "number") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const record: SyncRecord = {
      data: {
        ...body.data,
        habits: normalizeHabits(body.data.habits),
      },
      savedAt: body.savedAt,
    };

    await writeRecord(body.deviceId, record);

    return NextResponse.json({ ok: true, savedAt: body.savedAt });
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
}
