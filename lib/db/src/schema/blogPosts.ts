import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const blogPostsTable = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  category: text("category").notNull().default("rehber"), // rehber, haber, inceleme, karsilastirma
  tags: text("tags"), // comma-separated
  author: text("author").notNull().default("Tekden Gaming"),
  imageUrl: text("image_url"),
  published: boolean("published").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  readingTime: integer("reading_time").notNull().default(5),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BlogPost = typeof blogPostsTable.$inferSelect;
