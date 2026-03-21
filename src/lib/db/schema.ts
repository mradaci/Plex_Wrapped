import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── CONFIG ────────────────────────────────────────────────────────────────
// Key-value store for all admin-configurable settings.
// Env vars take priority; this table allows the admin UI to manage settings
// without requiring a container restart.
export const config = sqliteTable("config", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── TAUTULLI SERVERS ──────────────────────────────────────────────────────
export const tautulliServers = sqliteTable("tautulli_servers", {
  id: text("id").primaryKey(), // UUID
  name: text("name").notNull(), // Human label, e.g. "Home Server"
  url: text("url").notNull(), // e.g. "http://192.168.1.10:8181"
  apiKey: text("api_key").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ─── USERS ─────────────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id").primaryKey(), // UUID (internal)
  plexId: text("plex_id").notNull().unique(),
  plexUsername: text("plex_username").notNull(),
  plexEmail: text("plex_email"),
  plexThumb: text("plex_thumb"), // Avatar URL from Plex
  friendlyName: text("friendly_name"), // Optional admin/user override
  isAdmin: integer("is_admin", { mode: "boolean" }).notNull().default(false),
  // JSON map { [serverId]: tautulliUserId } — one entry per Tautulli server
  tautulliUserIds: text("tautulli_user_ids").notNull().default("{}"),
  // Leaderboard / privacy
  leaderboardOptIn: integer("leaderboard_opt_in", { mode: "boolean" })
    .notNull()
    .default(true),
  hideName: integer("hide_name", { mode: "boolean" }).notNull().default(false),
  // Admin-controlled exclusion from all leaderboards
  excluded: integer("excluded", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
});

// ─── STAT CACHE ────────────────────────────────────────────────────────────
// Computed wrapped stats are expensive. Cache per (userId, year).
export const statCache = sqliteTable(
  "stat_cache",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    stats: text("stats").notNull(), // JSON: WrappedStats
    computedAt: integer("computed_at", { mode: "timestamp" }).notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    // JSON array of server IDs that contributed to this cache entry
    serverIds: text("server_ids").notNull().default("[]"),
  },
  (table) => [uniqueIndex("stat_cache_user_year_idx").on(table.userId, table.year)]
);

// ─── SHARE TOKENS ──────────────────────────────────────────────────────────
// Stable share links with a snapshot of stats at share time.
export const shareTokens = sqliteTable(
  "share_tokens",
  {
    token: text("token").primaryKey(), // URL-safe random slug
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    stats: text("stats").notNull(), // Snapshot of WrappedStats at share time
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    expiresAt: integer("expires_at", { mode: "timestamp" }), // null = never
    viewCount: integer("view_count").notNull().default(0),
  },
  (table) => [index("share_tokens_user_idx").on(table.userId)]
);

// ─── LEADERBOARD SNAPSHOTS ─────────────────────────────────────────────────
export const leaderboardSnapshots = sqliteTable("leaderboard_snapshots", {
  id: text("id").primaryKey(),
  year: integer("year").notNull().unique(),
  data: text("data").notNull(), // JSON: LeaderboardEntry[]
  computedAt: integer("computed_at", { mode: "timestamp" }).notNull(),
});

// ─── AUDIT LOG ─────────────────────────────────────────────────────────────
export const auditLog = sqliteTable(
  "audit_log",
  {
    id: text("id").primaryKey(),
    userId: text("user_id"), // null = system action
    action: text("action").notNull(), // e.g. "cache.invalidate", "user.exclude"
    detail: text("detail"), // JSON extra context
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index("audit_log_created_idx").on(table.createdAt)]
);
