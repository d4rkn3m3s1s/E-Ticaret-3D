import { Router, type IRouter } from "express";
import { eq, sql, desc, lte, asc } from "drizzle-orm";
import { db, productsTable, categoriesTable, cartItemsTable } from "@workspace/db";

const router: IRouter = Router();

// GET /admin/stats — full dashboard stats
router.get("/admin/stats", async (_req, res): Promise<void> => {
  const [productStats] = await db.select({
    totalProducts: sql<number>`count(*)`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    stockValue: sql<number>`sum(${productsTable.price} * ${productsTable.stock})`,
    lowStockCount: sql<number>`count(case when ${productsTable.stock} <= 5 then 1 end)`,
    outOfStockCount: sql<number>`count(case when ${productsTable.stock} = 0 then 1 end)`,
    featuredCount: sql<number>`count(case when ${productsTable.featured} then 1 end)`,
    newArrivalCount: sql<number>`count(case when ${productsTable.newArrival} then 1 end)`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
    avgRating: sql<number>`avg(${productsTable.rating})`,
    brandCount: sql<number>`count(distinct ${productsTable.brand})`,
  }).from(productsTable);

  const [categoryStats] = await db.select({
    totalCategories: sql<number>`count(*)`,
  }).from(categoriesTable);

  const [cartStats] = await db.select({
    totalSessions: sql<number>`count(distinct ${cartItemsTable.sessionId})`,
    totalCartItems: sql<number>`count(*)`,
    totalCartValue: sql<number>`sum(${productsTable.price} * ${cartItemsTable.quantity})`,
  })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id));

  const topProducts = await db.select({
    id: productsTable.id,
    name: productsTable.name,
    brand: productsTable.brand,
    price: productsTable.price,
    stock: productsTable.stock,
    rating: productsTable.rating,
    imageUrl: productsTable.imageUrl,
  }).from(productsTable)
    .orderBy(desc(productsTable.reviewCount))
    .limit(5);

  const lowStockProducts = await db.select({
    id: productsTable.id,
    name: productsTable.name,
    brand: productsTable.brand,
    stock: productsTable.stock,
    price: productsTable.price,
    imageUrl: productsTable.imageUrl,
  }).from(productsTable)
    .where(lte(productsTable.stock, 5))
    .orderBy(asc(productsTable.stock))
    .limit(10);

  const categoryBreakdown = await db.select({
    id: categoriesTable.id,
    name: categoriesTable.name,
    slug: categoriesTable.slug,
    productCount: sql<number>`count(${productsTable.id})`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
  })
    .from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.id, categoriesTable.name, categoriesTable.slug)
    .orderBy(desc(sql`count(${productsTable.id})`));

  res.json({
    products: {
      total: Number(productStats.totalProducts),
      totalStock: Number(productStats.totalStock ?? 0),
      stockValue: Number(productStats.stockValue ?? 0),
      lowStockCount: Number(productStats.lowStockCount),
      outOfStockCount: Number(productStats.outOfStockCount),
      featuredCount: Number(productStats.featuredCount),
      newArrivalCount: Number(productStats.newArrivalCount),
      avgPrice: Number(productStats.avgPrice ?? 0),
      avgRating: Number(productStats.avgRating ?? 0),
      brandCount: Number(productStats.brandCount),
    },
    categories: {
      total: Number(categoryStats.totalCategories),
    },
    cart: {
      totalSessions: Number(cartStats.totalSessions),
      totalCartItems: Number(cartStats.totalCartItems),
      totalCartValue: Number(cartStats.totalCartValue ?? 0),
    },
    topProducts,
    lowStockProducts,
    categoryBreakdown: categoryBreakdown.map(c => ({
      ...c,
      productCount: Number(c.productCount),
      totalStock: Number(c.totalStock ?? 0),
      avgPrice: Number(c.avgPrice ?? 0),
    })),
  });
});

// GET /admin/products — all products, no limit
router.get("/admin/products", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? parseInt(req.query.categoryId) : undefined;

  let query = db.select({
    id: productsTable.id,
    name: productsTable.name,
    slug: productsTable.slug,
    description: productsTable.description,
    price: productsTable.price,
    originalPrice: productsTable.originalPrice,
    imageUrl: productsTable.imageUrl,
    images: productsTable.images,
    categoryId: productsTable.categoryId,
    categoryName: categoriesTable.name,
    brand: productsTable.brand,
    rating: productsTable.rating,
    reviewCount: productsTable.reviewCount,
    stock: productsTable.stock,
    featured: productsTable.featured,
    newArrival: productsTable.newArrival,
    isReadySystem: productsTable.isReadySystem,
    specs: productsTable.specs,
    createdAt: productsTable.createdAt,
  })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .$dynamic();

  const conditions = [];
  if (search) conditions.push(sql`lower(${productsTable.name}) like lower(${`%${search}%`})`);
  if (categoryId && !isNaN(categoryId)) conditions.push(eq(productsTable.categoryId, categoryId));

  const products = await query
    .orderBy(desc(productsTable.createdAt))
    .limit(200);

  const filtered = conditions.length > 0
    ? products.filter(p => {
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
        if (categoryId && p.categoryId !== categoryId) return false;
        return true;
      })
    : products;

  res.json(filtered);
});

// PUT /admin/categories/:id — update category
router.put("/admin/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { name, slug, description, imageUrl } = req.body;
  if (!name || !slug) { res.status(400).json({ error: "name and slug required" }); return; }

  await db.update(categoriesTable).set({ name, slug, description, imageUrl }).where(eq(categoriesTable.id, id));
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!cat) { res.status(404).json({ error: "Not found" }); return; }
  res.json(cat);
});

// DELETE /admin/categories/:id — delete category (only if no products)
router.delete("/admin/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [{ count }] = await db.select({ count: sql<number>`count(*)` })
    .from(productsTable).where(eq(productsTable.categoryId, id));

  if (Number(count) > 0) {
    res.status(409).json({ error: `Bu kategoriye bağlı ${count} ürün var. Önce ürünleri taşıyın.` });
    return;
  }

  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

// PUT /admin/products/:id/stock — quick stock update
router.put("/admin/products/:id/stock", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const stock = parseInt(req.body.stock, 10);
  if (isNaN(stock) || stock < 0) { res.status(400).json({ error: "Invalid stock" }); return; }

  await db.update(productsTable).set({ stock }).where(eq(productsTable.id, id));
  res.json({ id, stock });
});

// PUT /admin/products/:id/featured — toggle featured
router.put("/admin/products/:id/featured", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const featured = Boolean(req.body.featured);
  await db.update(productsTable).set({ featured }).where(eq(productsTable.id, id));
  res.json({ id, featured });
});

// PUT /admin/products/:id/newArrival — toggle new arrival
router.put("/admin/products/:id/newArrival", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const newArrival = Boolean(req.body.newArrival);
  await db.update(productsTable).set({ newArrival }).where(eq(productsTable.id, id));
  res.json({ id, newArrival });
});

export default router;
