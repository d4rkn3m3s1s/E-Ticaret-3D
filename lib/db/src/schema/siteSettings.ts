import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const siteSettingsTable = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull().default(""),
  label: text("label").notNull().default(""),
  description: text("description"),
  category: text("category").notNull().default("general"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const announcementsTable = pgTable("announcements", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  link: text("link"),
  linkText: text("link_text"),
  color: text("color").notNull().default("#00ff41"),
  bgColor: text("bg_color").notNull().default("rgba(0,255,65,0.08)"),
  icon: text("icon").notNull().default("🎮"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SiteSetting = typeof siteSettingsTable.$inferSelect;
export type Announcement = typeof announcementsTable.$inferSelect;
