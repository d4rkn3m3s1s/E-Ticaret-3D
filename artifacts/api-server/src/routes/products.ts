import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, sql, desc, asc } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductBody,
  UpdateProductParams,
  DeleteProductParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const buildProductSelect = () =>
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

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, featured, newArrival, isReadySystem, brand, search, minPrice, maxPrice, sort, limit = 50, offset = 0 } = parsed.data;

  const conditions = [];
  if (category) conditions.push(eq(categoriesTable.slug, category));
  if (featured !== undefined) conditions.push(eq(productsTable.featured, featured));
  if (newArrival !== undefined) conditions.push(eq(productsTable.newArrival, newArrival));
  if (isReadySystem !== undefined) conditions.push(eq(productsTable.isReadySystem, isReadySystem));
  if (brand) conditions.push(ilike(productsTable.brand, brand));
  if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
  if (minPrice !== undefined) conditions.push(gte(productsTable.price, minPrice));
  if (maxPrice !== undefined) conditions.push(lte(productsTable.price, maxPrice));

  let orderBy;
  switch (sort) {
    case "price_asc": orderBy = asc(productsTable.price); break;
    case "price_desc": orderBy = desc(productsTable.price); break;
    case "newest": orderBy = desc(productsTable.createdAt); break;
    case "popular": orderBy = desc(productsTable.reviewCount); break;
    case "rating": orderBy = desc(productsTable.rating); break;
    case "discount": orderBy = desc(sql`CASE WHEN ${productsTable.originalPrice} > 0 THEN (${productsTable.originalPrice} - ${productsTable.price}) * 100 / ${productsTable.originalPrice} ELSE 0 END`); break;
    default: orderBy = desc(productsTable.createdAt);
  }

  const query = buildProductSelect();
  const products = await (conditions.length > 0
    ? query.where(and(...conditions)).orderBy(orderBy).limit(limit).offset(offset)
    : query.orderBy(orderBy).limit(limit).offset(offset));

  const countQuery = db.select({ count: sql<number>`count(*)` }).from(productsTable).leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));
  const [{ count }] = await (conditions.length > 0
    ? countQuery.where(and(...conditions))
    : countQuery);

  res.json({ products, total: Number(count), offset, limit });
});

router.post("/products", async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    images: parsed.data.images ?? [],
    featured: parsed.data.featured ?? false,
    newArrival: parsed.data.newArrival ?? false,
    isReadySystem: parsed.data.isReadySystem ?? false,
    specs: parsed.data.specs ?? {},
  }).returning();

  const [full] = await buildProductSelect().where(eq(productsTable.id, product.id));
  res.status(201).json(full);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await buildProductSelect().where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.put("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db.update(productsTable).set(parsed.data).where(eq(productsTable.id, id));
  const [product] = await buildProductSelect().where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

// ── Search suggestions (typeahead) ──────────────────────────────────────────
router.get("/products/search-suggestions", async (req, res): Promise<void> => {
  const q = String(req.query.q ?? "").trim();
  if (q.length < 2) { res.json([]); return; }
  const rows = await db
    .select({ id: productsTable.id, name: productsTable.name, brand: productsTable.brand, price: productsTable.price, imageUrl: productsTable.imageUrl })
    .from(productsTable)
    .where(ilike(productsTable.name, `%${q}%`))
    .limit(6);
  res.json(rows);
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.sendStatus(204);
});

export default router;
