import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";

export const loyaltyTable = pgTable("loyalty", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  totalPoints: integer("total_points").notNull().default(0),
  usedPoints: integer("used_points").notNull().default(0),
  tier: text("tier").notNull().default("bronze"), // bronze, silver, gold, platinum
  totalSpent: integer("total_spent").notNull().default(0),
  ordersCount: integer("orders_count").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const loyaltyTransactionsTable = pgTable("loyalty_transactions", {
  id: serial("id").primaryKey(),
  loyaltyId: integer("loyalty_id").notNull().references(() => loyaltyTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // earn, redeem, expire, bonus
  points: integer("points").notNull(),
  description: text("description").notNull(),
  orderId: text("order_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Loyalty = typeof loyaltyTable.$inferSelect;
export type LoyaltyTransaction = typeof loyaltyTransactionsTable.$inferSelect;
