import { db } from "@/lib/db";
import { config } from "@/lib/db/schema";

export interface AppConfig {
  appName: string;
  appUrl: string;
  port: number;
  timezone: string;
  cacheTtlHours: number;
  logLevel: string;
  plexClientId: string;
  wrappedStartMonth: number; // 1-based, default 1 (January)
  wrappedEndMonth: number;   // 1-based, default 12 (December)
  shareLinksEnabled: boolean;
  shareLinksExpiryDays: number | null; // null = never
}

const DEFAULTS: AppConfig = {
  appName: "Plex Wrapped",
  appUrl: process.env.APP_URL ?? "http://localhost:8080",
  port: parseInt(process.env.PORT ?? "8080"),
  timezone: "UTC",
  cacheTtlHours: parseInt(process.env.CACHE_TTL_HOURS ?? "24"),
  logLevel: process.env.LOG_LEVEL ?? "info",
  plexClientId: "plex-wrapped-app",
  wrappedStartMonth: 1,
  wrappedEndMonth: 12,
  shareLinksEnabled: true,
  shareLinksExpiryDays: null,
};

// Keys that are locked by env vars and cannot be overridden via DB/UI
const ENV_LOCKED: Partial<Record<keyof AppConfig, string>> = {
  appUrl: process.env.APP_URL,
  port: process.env.PORT,
  cacheTtlHours: process.env.CACHE_TTL_HOURS,
  logLevel: process.env.LOG_LEVEL,
};

let cachedConfig: AppConfig | null = null;
let cacheTime = 0;
const CACHE_MS = 30_000; // re-read DB every 30s

export async function getConfig(): Promise<AppConfig> {
  const now = Date.now();
  if (cachedConfig && now - cacheTime < CACHE_MS) return cachedConfig;

  const rows = await db.select().from(config);
  const dbMap: Record<string, string> = {};
  for (const row of rows) dbMap[row.key] = row.value;

  const merged: AppConfig = { ...DEFAULTS };

  // Apply DB values for non-env-locked keys
  for (const [key, envVal] of Object.entries(ENV_LOCKED)) {
    if (envVal !== undefined) continue; // env var present — skip DB value
    const k = key as keyof AppConfig;
    if (dbMap[k] !== undefined) {
      // Coerce types
      const def = DEFAULTS[k];
      if (typeof def === "number") {
        (merged as unknown as Record<string, unknown>)[k] = parseInt(dbMap[k]);
      } else if (typeof def === "boolean") {
        (merged as unknown as Record<string, unknown>)[k] = dbMap[k] === "true";
      } else if (def === null) {
        (merged as unknown as Record<string, unknown>)[k] =
          dbMap[k] === "null" ? null : parseInt(dbMap[k]);
      } else {
        (merged as unknown as Record<string, unknown>)[k] = dbMap[k];
      }
    }
  }

  // Apply DB values for non-locked config keys not in ENV_LOCKED
  const allKeys = Object.keys(DEFAULTS) as (keyof AppConfig)[];
  for (const k of allKeys) {
    if (k in ENV_LOCKED) continue;
    if (dbMap[k] !== undefined) {
      const def = DEFAULTS[k];
      if (typeof def === "number") {
        (merged as unknown as Record<string, unknown>)[k] = parseInt(dbMap[k]);
      } else if (typeof def === "boolean") {
        (merged as unknown as Record<string, unknown>)[k] = dbMap[k] === "true";
      } else if (def === null) {
        (merged as unknown as Record<string, unknown>)[k] =
          dbMap[k] === "null" ? null : parseInt(dbMap[k]);
      } else {
        (merged as unknown as Record<string, unknown>)[k] = dbMap[k];
      }
    }
  }

  cachedConfig = merged;
  cacheTime = now;
  return merged;
}

export function invalidateConfigCache() {
  cachedConfig = null;
  cacheTime = 0;
}
