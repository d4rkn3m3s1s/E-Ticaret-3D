import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const wishlistItemsTable = pgTable("wishlist_items", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  productId: integer("product_id").notNull().references(() => productsTable.id, { onDelete: "cascade" }),
  priceAtAdd: real("price_at_add"),
  addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
});

export type WishlistItem = typeof wishlistItemsTable.$inferSelect;
