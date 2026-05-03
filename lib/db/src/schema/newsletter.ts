import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";

export const newsletterTable = pgTable("newsletter", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  active: boolean("active").notNull().default(true),
  source: text("source").notNull().default("home"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Newsletter = typeof newsletterTable.$inferSelect;
