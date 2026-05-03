import { pgTable, text, serial, timestamp, real, jsonb } from "drizzle-orm/pg-core";

export const shipmentsTable = pgTable("shipments", {
  id: text("id").primaryKey(),
  trackingNumber: text("tracking_number").notNull().unique(),
  carrier: text("carrier").notNull(),
  orderId: text("order_id"),
  recipientName: text("recipient_name").notNull(),
  recipientPhone: text("recipient_phone").notNull().default(""),
  recipientAddress: text("recipient_address").notNull(),
  recipientCity: text("recipient_city").notNull(),
  weight: real("weight").notNull().default(1),
  desi: real("desi").notNull().default(3),
  cost: real("cost").notNull().default(0),
  status: text("status").notNull().default("hazırlanıyor"),
  estimatedDelivery: text("estimated_delivery"),
  events: jsonb("events").$type<Array<{ date: string; location: string; message: string }>>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Shipment = typeof shipmentsTable.$inferSelect;
export type InsertShipment = typeof shipmentsTable.$inferInsert;
