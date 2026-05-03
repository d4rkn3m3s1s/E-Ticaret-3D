import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const flashSalesTable = pgTable("flash_sales", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("FLASH FIRSAT"),
  discountPercent: real("discount_percent").notNull().default(10),
  durationHours: real("duration_hours").notNull().default(24),
  targetStock: integer("target_stock").notNull().default(100),
  soldCount: integer("sold_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type FlashSale = typeof flashSalesTable.$inferSelect;
