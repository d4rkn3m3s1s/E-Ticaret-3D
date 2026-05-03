import { Router, type IRouter } from "express";
import { eq, desc, and } from "drizzle-orm";
import { db, priceHistoryTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

// POST /products/:id/price-history — admin records a price change
router.post("/admin/products/:id/price-history", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.select({ price: productsTable.price, originalPrice: productsTable.originalPrice })
    .from(productsTable).where(eq(productsTable.id, id)).limit(1);
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }

  const { price, originalPrice, changeType, note } = req.body;
  const newPrice = parseFloat(price) || product.price;

  // Record history entry
  const [entry] = await db.insert(priceHistoryTable).values({
    productId: id,
    price: newPrice,
    originalPrice: originalPrice ? parseFloat(originalPrice) : product.originalPrice,
    changeType: changeType ?? "manual",
    note: note ?? undefined,
  }).returning();

  // Update the product price
  await db.update(productsTable).set({ price: newPrice, ...(originalPrice ? { originalPrice: parseFloat(originalPrice) } : {}) })
    .where(eq(productsTable.id, id));

  res.status(201).json(entry);
});

// GET /products/:id/price-history — public price history for chart
router.get("/products/:id/price-history", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const history = await db.select().from(priceHistoryTable)
    .where(eq(priceHistoryTable.productId, id))
    .orderBy(desc(priceHistoryTable.createdAt))
    .limit(60);

  res.json(history);
});

// GET /admin/price-history — admin view all recent price changes
router.get("/admin/price-history", async (req, res): Promise<void> => {
  const limit = parseInt(req.query.limit as string) || 50;
  const history = await db.select({
    id: priceHistoryTable.id,
    productId: priceHistoryTable.productId,
    productName: productsTable.name,
    price: priceHistoryTable.price,
    originalPrice: priceHistoryTable.originalPrice,
    changeType: priceHistoryTable.changeType,
    note: priceHistoryTable.note,
    createdAt: priceHistoryTable.createdAt,
  }).from(priceHistoryTable)
    .leftJoin(productsTable, eq(priceHistoryTable.productId, productsTable.id))
    .orderBy(desc(priceHistoryTable.createdAt))
    .limit(limit);

  res.json(history);
});

export default router;
