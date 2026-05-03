import { Router, type IRouter } from "express";
import { eq, ne, desc } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/recommendations/:productId", async (req, res): Promise<void> => {
  const productId = parseInt(req.params.productId, 10);
  if (isNaN(productId)) { res.status(400).json({ error: "Geçersiz ürün ID" }); return; }

  const [product] = await db.select({
    id: productsTable.id,
    categoryId: productsTable.categoryId,
    brand: productsTable.brand,
    price: productsTable.price,
  }).from(productsTable).where(eq(productsTable.id, productId));

  if (!product) { res.status(404).json({ error: "Ürün bulunamadı" }); return; }

  const sameCategoryProducts = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      slug: productsTable.slug,
      price: productsTable.price,
      originalPrice: productsTable.originalPrice,
      imageUrl: productsTable.imageUrl,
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
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.categoryId, product.categoryId ?? 0))
    .orderBy(desc(productsTable.reviewCount))
    .limit(8);

  const results = sameCategoryProducts.filter(p => p.id !== productId).slice(0, 6);

  if (results.length < 4) {
    const popular = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        slug: productsTable.slug,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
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
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(ne(productsTable.id, productId))
      .orderBy(desc(productsTable.reviewCount))
      .limit(6);
    res.json(popular);
    return;
  }

  res.json(results);
});

export default router;
