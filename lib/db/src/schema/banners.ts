import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bannersTable = pgTable("banners", {
  id: serial("id").primaryKey(),
  bannerType: text("banner_type").notNull().default("hero"),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  badge: text("badge"),
  badgeColor: text("badge_color").notNull().default("#ff2200"),
  ctaText: text("cta_text"),
  ctaHref: text("cta_href"),
  accentColor: text("accent_color").notNull().default("#00ff41"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBannerSchema = createInsertSchema(bannersTable).omit({ id: true, createdAt: true });
export type InsertBanner = z.infer<typeof insertBannerSchema>;
export type Banner = typeof bannersTable.$inferSelect;
