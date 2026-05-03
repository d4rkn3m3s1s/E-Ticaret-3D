import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const rmaRequestsTable = pgTable("rma_requests", {
  id: serial("id").primaryKey(),
  rmaCode: text("rma_code").notNull().unique(),
  orderId: text("order_id").notNull(),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  productName: text("product_name").notNull(),
  reason: text("reason").notNull(), // defective, wrong_item, not_as_described, changed_mind, other
  description: text("description"),
  status: text("status").notNull().default("pending"), // pending, approved, received, processing, resolved, rejected
  resolution: text("resolution"), // refund, replacement, repair, store_credit
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type RmaRequest = typeof rmaRequestsTable.$inferSelect;
