import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { AddToCartBody, GetCartQueryParams, RemoveFromCartParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function buildCart(sessionId: string) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImageUrl: productsTable.imageUrl,
      price: productsTable.price,
      quantity: cartItemsTable.quantity,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.sessionId, sessionId));

  const cartItems = items.map(i => ({
    ...i,
    subtotal: (i.price ?? 0) * i.quantity,
  }));

  const total = cartItems.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return { sessionId, items: cartItems, total, itemCount };
}

router.get("/cart", async (req, res): Promise<void> => {
  const parsed = GetCartQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cart = await buildCart(parsed.data.sessionId);
  res.json(cart);
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { sessionId, productId, quantity } = parsed.data;

  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ sessionId, productId, quantity });
  }

  const cart = await buildCart(sessionId);
  res.json(cart);
});

router.put("/cart/:productId/quantity", async (req, res): Promise<void> => {
  const productId = parseInt(req.params.productId, 10);
  const { sessionId, quantity } = req.body;
  if (isNaN(productId) || !sessionId || typeof quantity !== "number") {
    res.status(400).json({ error: "Invalid params" }); return;
  }
  if (quantity <= 0) {
    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));
  } else {
    const [existing] = await db.select().from(cartItemsTable).where(and(eq(cartItemsTable.sessionId, sessionId), eq(cartItemsTable.productId, productId)));
    if (existing) {
      await db.update(cartItemsTable).set({ quantity }).where(eq(cartItemsTable.id, existing.id));
    } else {
      await db.insert(cartItemsTable).values({ sessionId, productId, quantity });
    }
  }
  const cart = await buildCart(sessionId);
  res.json(cart);
});

router.delete("/cart/:itemId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.itemId) ? req.params.itemId[0] : req.params.itemId;
  const itemId = parseInt(raw, 10);
  if (isNaN(itemId)) {
    res.status(400).json({ error: "Invalid item id" });
    return;
  }

  const [item] = await db.select().from(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  if (!item) {
    res.status(404).json({ error: "Cart item not found" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  const cart = await buildCart(item.sessionId);
  res.json(cart);
});

export default router;
