import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  reviewer: text("reviewer").notNull(),
  email: text("email"),
  rating: real("rating").notNull().default(5),
  title: text("title").notNull(),
  body: text("body"),
  verified: boolean("verified").notNull().default(false),
  status: text("status").notNull().default("pending"),
  helpful: integer("helpful").notNull().default(0),
  avatarColor: text("avatar_color").notNull().default("#00ff41"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Review = typeof reviewsTable.$inferSelect;
