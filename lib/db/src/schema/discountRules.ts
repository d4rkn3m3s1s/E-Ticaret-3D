import { pgTable, text, serial, timestamp, boolean, real, integer } from "drizzle-orm/pg-core";

export const discountRulesTable = pgTable("discount_rules", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // min_order, buy_x_get_y, free_shipping, bundle
  triggerValue: real("trigger_value").notNull(), // min order amount or buy X quantity
  discountValue: real("discount_value").notNull(), // discount amount/percent or get Y quantity
  discountType: text("discount_type").notNull().default("percent"), // percent | fixed
  priority: integer("priority").notNull().default(0),
  active: boolean("active").notNull().default(true),
  description: text("description"),
  startDate: timestamp("start_date", { withTimezone: true }),
  endDate: timestamp("end_date", { withTimezone: true }),
  usageCount: integer("usage_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DiscountRule = typeof discountRulesTable.$inferSelect;
