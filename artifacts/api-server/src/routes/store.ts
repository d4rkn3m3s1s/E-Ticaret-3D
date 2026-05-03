import { Router, type IRouter } from "express";
import { eq, sql, desc, lte } from "drizzle-orm";
import { db, productsTable, categoriesTable, ordersTable } from "@workspace/db";

const router: IRouter = Router();

const productWithCategory = () =>
  db
    .select({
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
      categorySlug: categoriesTable.slug,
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
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

router.get("/store/summary", async (_req, res): Promise<void> => {
  const [totals] = await db.select({
    totalProducts: sql<number>`count(distinct ${productsTable.id})`,
    totalCategories: sql<number>`count(distinct ${productsTable.categoryId})`,
    featuredCount: sql<number>`count(distinct case when ${productsTable.featured} then ${productsTable.id} end)`,
    newArrivalsCount: sql<number>`count(distinct case when ${productsTable.newArrival} then ${productsTable.id} end)`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
    brandCount: sql<number>`count(distinct ${productsTable.brand})`,
  }).from(productsTable);

  res.json({
    totalProducts: Number(totals.totalProducts),
    totalCategories: Number(totals.totalCategories),
    featuredCount: Number(totals.featuredCount),
    newArrivalsCount: Number(totals.newArrivalsCount),
    avgPrice: Number(totals.avgPrice ?? 0),
    brandCount: Number(totals.brandCount),
  });
});

router.get("/store/featured", async (_req, res): Promise<void> => {
  const products = await productWithCategory()
    .where(eq(productsTable.featured, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(8);
  res.json(products);
});

router.get("/store/new-arrivals", async (_req, res): Promise<void> => {
  const products = await productWithCategory()
    .where(eq(productsTable.newArrival, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(8);
  res.json(products);
});

router.get("/store/popular", async (_req, res): Promise<void> => {
  const products = await productWithCategory()
    .orderBy(desc(productsTable.reviewCount))
    .limit(8);
  res.json(products);
});

router.get("/store/ready-systems", async (_req, res): Promise<void> => {
  const products = await productWithCategory()
    .where(eq(productsTable.isReadySystem, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(6);
  res.json(products);
});

// Public /api/stats endpoint (frontend uses this)
router.get("/stats", async (_req, res): Promise<void> => {
  try {
    const [productStats] = await db.select({
      total: sql<number>`count(*)`,
      totalStock: sql<number>`sum(${productsTable.stock})`,
      avgRating: sql<number>`avg(${productsTable.rating})`,
      brandCount: sql<number>`count(distinct ${productsTable.brand})`,
    }).from(productsTable);

    const [orderStats] = await db.select({
      total: sql<number>`count(*)`,
      totalRevenue: sql<number>`sum(total_amount)`,
    }).from(ordersTable);

    const [catCount] = await db.select({
      total: sql<number>`count(distinct id)`,
    }).from(categoriesTable);

    res.json({
      products: {
        total: Number(productStats.total),
        totalStock: Number(productStats.totalStock ?? 0),
        brandCount: Number(productStats.brandCount),
        avgRating: Math.round(Number(productStats.avgRating ?? 0) * 10) / 10,
      },
      categories: { total: Number(catCount.total) },
      orders: {
        total: Number(orderStats.total ?? 0),
        totalRevenue: Number(orderStats.totalRevenue ?? 0),
      },
    });
  } catch {
    res.json({ products: { total: 0 }, categories: { total: 0 }, orders: { total: 0 } });
  }
});

export default router;
