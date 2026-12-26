import { pgTable, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

/**
 * Cloud save vault for PROJECT: VALENCE.
 * A player is identified by their codename (case-insensitive lookup key).
 */
export const saves = pgTable("valence_saves", {
  codename: text("codename").primaryKey(),
  xp: integer("xp").notNull().default(0),
  rank: text("rank").notNull().default("Scavenger"),
  chaptersCompleted: integer("chapters_completed").notNull().default(0),
  state: jsonb("state").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SaveRow = typeof saves.$inferSelect;
