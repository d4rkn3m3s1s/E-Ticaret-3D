import { pgTable, serial, timestamp, integer, text } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const productViewsTable = pgTable("product_views", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  sessionId: text("session_id"),
  viewedAt: timestamp("viewed_at", { withTimezone: true }).notNull().defaultNow(),
});

// Aggregate view counts per product (denormalized for fast reads)
export const productViewCountsTable = pgTable("product_view_counts", {
  productId: integer("product_id").primaryKey().references(() => productsTable.id, { onDelete: "cascade" }),
  viewCount: integer("view_count").notNull().default(0),
  uniqueViewCount: integer("unique_view_count").notNull().default(0),
  lastViewedAt: timestamp("last_viewed_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ProductView = typeof productViewsTable.$inferSelect;
export type ProductViewCount = typeof productViewCountsTable.$inferSelect;
