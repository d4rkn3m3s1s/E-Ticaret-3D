import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const stockNotificationsTable = pgTable("stock_notifications", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  notified: boolean("notified").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  notifiedAt: timestamp("notified_at", { withTimezone: true }),
});

export type StockNotification = typeof stockNotificationsTable.$inferSelect;
