import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const brandPagesTable = pgTable("brand_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  logo: text("logo"),
  coverColor: text("cover_color").notNull().default("#00ff41"),
  description: text("description"),
  heroText: text("hero_text"),
  founded: text("founded"),
  origin: text("origin"),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BrandPage = typeof brandPagesTable.$inferSelect;
