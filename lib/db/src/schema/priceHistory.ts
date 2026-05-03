import { pgTable, serial, timestamp, real, integer, text } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const priceHistoryTable = pgTable("price_history", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  changeType: text("change_type").notNull().default("manual"), // manual, flash_sale, campaign
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PriceHistory = typeof priceHistoryTable.$inferSelect;
