import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, productViewsTable, productViewCountsTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

// POST /products/:id/view — track a product view
router.post("/products/:id/view", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const sessionId = req.body.sessionId ?? req.headers["x-session-id"] ?? "anon";

  try {
    // Insert view record
    await db.insert(productViewsTable).values({
      productId: id,
      sessionId: String(sessionId),
    });

    // Upsert aggregate count
    await db.execute(sql`
      INSERT INTO product_view_counts (product_id, view_count, unique_view_count, last_viewed_at)
      VALUES (${id}, 1, 1, NOW())
      ON CONFLICT (product_id) DO UPDATE SET
        view_count = product_view_counts.view_count + 1,
        last_viewed_at = NOW()
    `);

    // Get current count
    const [counts] = await db.select().from(productViewCountsTable).where(eq(productViewCountsTable.productId, id)).limit(1);
    res.json({ productId: id, viewCount: counts?.viewCount ?? 1 });
  } catch {
    res.json({ productId: id, viewCount: 0 });
  }
});

// GET /products/:id/views — get view count for a product
router.get("/products/:id/views", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [counts] = await db.select().from(productViewCountsTable).where(eq(productViewCountsTable.productId, id)).limit(1);
  res.json({ productId: id, viewCount: counts?.viewCount ?? 0, uniqueViewCount: counts?.uniqueViewCount ?? 0 });
});

// GET /admin/popular-products — based on real view counts
router.get("/admin/popular-products", async (_req, res): Promise<void> => {
  try {
    const products = await db.select({
      id: productsTable.id,
      name: productsTable.name,
      brand: productsTable.brand,
      price: productsTable.price,
      imageUrl: productsTable.imageUrl,
      rating: productsTable.rating,
      reviewCount: productsTable.reviewCount,
      viewCount: productViewCountsTable.viewCount,
      lastViewedAt: productViewCountsTable.lastViewedAt,
    }).from(productViewCountsTable)
      .leftJoin(productsTable, eq(productViewCountsTable.productId, productsTable.id))
      .orderBy(desc(productViewCountsTable.viewCount))
      .limit(10);

    res.json(products);
  } catch {
    res.json([]);
  }
});

export default router;
