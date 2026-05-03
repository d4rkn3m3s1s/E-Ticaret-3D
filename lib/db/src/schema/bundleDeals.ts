import { pgTable, text, serial, timestamp, real, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export const bundleDealsTable = pgTable("bundle_deals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  badge: text("badge").notNull().default("BUNDLE"),
  productIds: jsonb("product_ids").notNull().default([]), // array of product IDs
  discountPercent: real("discount_percent").notNull().default(10),
  discountAmount: real("discount_amount").notNull().default(0),
  discountType: text("discount_type").notNull().default("percent"), // percent | fixed
  imageUrl: text("image_url"),
  accentColor: text("accent_color").notNull().default("#00ff41"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BundleDeal = typeof bundleDealsTable.$inferSelect;
