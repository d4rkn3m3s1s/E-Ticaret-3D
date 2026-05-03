import { pgTable, text, serial, timestamp, real, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ordersTable = pgTable("orders", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  city: text("city"),
  address: text("address"),
  district: text("district"),
  paymentMethod: text("payment_method").notNull().default("Kredi Kartı"),
  status: text("status").notNull().default("pending"),
  items: jsonb("items").notNull().default([]),
  itemCount: integer("item_count").notNull().default(0),
  subtotal: real("subtotal").notNull().default(0),
  tax: real("tax").notNull().default(0),
  total: real("total").notNull(),
  couponCode: text("coupon_code"),
  discountAmount: real("discount_amount").notNull().default(0),
  shippingFee: real("shipping_fee").notNull().default(0),
  notes: text("notes"),
  trackingNumber: text("tracking_number"),
  invoiceNumber: text("invoice_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
