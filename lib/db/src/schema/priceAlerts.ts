import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const priceAlertsTable = pgTable("price_alerts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  targetPrice: real("target_price").notNull(),
  triggered: boolean("triggered").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  triggeredAt: timestamp("triggered_at", { withTimezone: true }),
});

export type PriceAlert = typeof priceAlertsTable.$inferSelect;
