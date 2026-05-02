import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const customersTable = pgTable("customers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  company: text("company"),
  type: text("type").notNull().default("bireysel"),
  email: text("email"),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  district: text("district"),
  taxId: text("tax_id"),
  taxOffice: text("tax_office"),
  notes: text("notes"),
  creditLimit: real("credit_limit").notNull().default(0),
  balance: real("balance").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customersTable).omit({ id: true, createdAt: true });
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customersTable.$inferSelect;
