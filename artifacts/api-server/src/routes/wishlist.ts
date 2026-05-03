import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, wishlistItemsTable, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

// GET /wishlist/:sessionId — get all wishlist items
router.get("/wishlist/:sessionId", async (req, res): Promise<void> => {
  const { sessionId } = req.params;
  if (!sessionId) { res.status(400).json({ error: "sessionId gerekli" }); return; }

  try {
    const items = await db.select({
      id: wishlistItemsTable.id,
      sessionId: wishlistItemsTable.sessionId,
      productId: wishlistItemsTable.productId,
      priceAtAdd: wishlistItemsTable.priceAtAdd,
      addedAt: wishlistItemsTable.addedAt,
      productName: productsTable.name,
      productBrand: productsTable.brand,
      productPrice: productsTable.price,
      productOriginalPrice: productsTable.originalPrice,
      productImageUrl: productsTable.imageUrl,
      productStock: productsTable.stock,
      productRating: productsTable.rating,
      productSlug: productsTable.slug,
      categoryName: categoriesTable.name,
    }).from(wishlistItemsTable)
      .leftJoin(productsTable, eq(wishlistItemsTable.productId, productsTable.id))
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(wishlistItemsTable.sessionId, sessionId))
      .orderBy(desc(wishlistItemsTable.addedAt));

    res.json(items);
  } catch {
    res.json([]);
  }
});

// POST /wishlist/:sessionId — add item to wishlist
router.post("/wishlist/:sessionId", async (req, res): Promise<void> => {
  const { sessionId } = req.params;
  const { productId } = req.body;
  if (!sessionId || !productId) { res.status(400).json({ error: "sessionId ve productId gerekli" }); return; }

  const pid = parseInt(productId, 10);
  if (isNaN(pid)) { res.status(400).json({ error: "Geçersiz productId" }); return; }

  // Check if already exists
  const existing = await db.select().from(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.sessionId, sessionId), eq(wishlistItemsTable.productId, pid))).limit(1);

  if (existing.length > 0) {
    // Remove (toggle)
    await db.delete(wishlistItemsTable).where(eq(wishlistItemsTable.id, existing[0].id));
    res.json({ action: "removed", productId: pid });
    return;
  }

  // Get current price
  const [product] = await db.select({ price: productsTable.price }).from(productsTable).where(eq(productsTable.id, pid)).limit(1);
  if (!product) { res.status(404).json({ error: "Ürün bulunamadı" }); return; }

  const [item] = await db.insert(wishlistItemsTable).values({
    sessionId,
    productId: pid,
    priceAtAdd: product.price,
  }).returning();

  res.status(201).json({ action: "added", item });
});

// DELETE /wishlist/:sessionId/:productId — remove specific item
router.delete("/wishlist/:sessionId/:productId", async (req, res): Promise<void> => {
  const { sessionId } = req.params;
  const pid = parseInt(req.params.productId, 10);
  if (isNaN(pid)) { res.status(400).json({ error: "Geçersiz productId" }); return; }

  await db.delete(wishlistItemsTable)
    .where(and(eq(wishlistItemsTable.sessionId, sessionId), eq(wishlistItemsTable.productId, pid)));
  res.sendStatus(204);
});

// GET /admin/wishlist-stats — admin view of popular wishlist items
router.get("/admin/wishlist-stats", async (_req, res): Promise<void> => {
  try {
    const items = await db.select({
      productId: wishlistItemsTable.productId,
      productName: productsTable.name,
      productBrand: productsTable.brand,
      productPrice: productsTable.price,
      productImageUrl: productsTable.imageUrl,
    }).from(wishlistItemsTable)
      .leftJoin(productsTable, eq(wishlistItemsTable.productId, productsTable.id))
      .orderBy(desc(wishlistItemsTable.addedAt))
      .limit(100);

    // Count by product
    const counts: Record<number, { count: number; product: any }> = {};
    for (const item of items) {
      if (!counts[item.productId]) {
        counts[item.productId] = { count: 0, product: { name: item.productName, brand: item.productBrand, price: item.productPrice, imageUrl: item.productImageUrl } };
      }
      counts[item.productId].count++;
    }

    const sorted = Object.entries(counts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 20)
      .map(([productId, data]) => ({
        productId: parseInt(productId),
        wishlistCount: data.count,
        productName: data.product.name,
        brand: data.product.brand,
        currentPrice: data.product.price,
        imageUrl: data.product.imageUrl,
        avgPriceAtAdd: null,
      }));

    res.json(sorted);
  } catch {
    res.json([]);
  }
});

export default router;
