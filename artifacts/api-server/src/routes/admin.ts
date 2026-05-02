import { Router, type IRouter } from "express";
import { eq, sql, desc, lte, asc, and, gte, like } from "drizzle-orm";
import { db, productsTable, categoriesTable, cartItemsTable } from "@workspace/db";

const router: IRouter = Router();

// ── In-memory coupon store ────────────────────────────────────────────────────
const coupons: Array<{
  code: string; discount: number; type: "percent" | "fixed";
  description: string; usageCount: number; maxUsage: number; active: boolean;
  createdAt: string;
}> = [
  { code: "TEKDEN10", discount: 10, type: "percent", description: "Genel %10 indirim", usageCount: 47, maxUsage: 1000, active: true, createdAt: "2024-01-15" },
  { code: "GAMER5", discount: 5, type: "percent", description: "Yeni üyeye %5 hoş geldin", usageCount: 23, maxUsage: 500, active: true, createdAt: "2024-02-01" },
  { code: "RTX500", discount: 500, type: "fixed", description: "GPU alımında 500₺ indirim", usageCount: 12, maxUsage: 100, active: true, createdAt: "2024-03-10" },
  { code: "HAZIRPC", discount: 8, type: "percent", description: "Hazır sistem %8 indirim", usageCount: 8, maxUsage: 200, active: false, createdAt: "2024-03-20" },
];

// ── Simulated orders ──────────────────────────────────────────────────────────
let simOrders: Array<{
  id: string; customerName: string; customerEmail: string; items: number;
  total: number; status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  city: string; paymentMethod: string; createdAt: string;
}> = [
  { id: "TGM-001892", customerName: "Ahmet Yılmaz", customerEmail: "ahmet@email.com", items: 3, total: 42999, status: "delivered", city: "İstanbul", paymentMethod: "Kredi Kartı", createdAt: "2024-05-01T10:32:00" },
  { id: "TGM-001891", customerName: "Elif Kaya", customerEmail: "elif@email.com", items: 1, total: 28999, status: "shipped", city: "Ankara", paymentMethod: "Havale", createdAt: "2024-05-01T09:15:00" },
  { id: "TGM-001890", customerName: "Mehmet Demir", customerEmail: "mehmet@email.com", items: 5, total: 67500, status: "processing", city: "İzmir", paymentMethod: "Kredi Kartı", createdAt: "2024-04-30T16:45:00" },
  { id: "TGM-001889", customerName: "Zeynep Çelik", customerEmail: "zeynep@email.com", items: 2, total: 19800, status: "pending", city: "Bursa", paymentMethod: "Havale", createdAt: "2024-04-30T14:20:00" },
  { id: "TGM-001888", customerName: "Can Arslan", customerEmail: "can@email.com", items: 1, total: 89999, status: "delivered", city: "İstanbul", paymentMethod: "Kredi Kartı", createdAt: "2024-04-29T11:00:00" },
  { id: "TGM-001887", customerName: "Selin Öztürk", customerEmail: "selin@email.com", items: 4, total: 34200, status: "cancelled", city: "Antalya", paymentMethod: "Kapıda Ödeme", createdAt: "2024-04-29T08:30:00" },
  { id: "TGM-001886", customerName: "Burak Şahin", customerEmail: "burak@email.com", items: 2, total: 53400, status: "shipped", city: "Gaziantep", paymentMethod: "Kredi Kartı", createdAt: "2024-04-28T19:10:00" },
  { id: "TGM-001885", customerName: "Fatma Yıldız", customerEmail: "fatma@email.com", items: 3, total: 15600, status: "delivered", city: "Konya", paymentMethod: "Havale", createdAt: "2024-04-28T13:25:00" },
  { id: "TGM-001884", customerName: "Emre Koç", customerEmail: "emre@email.com", items: 1, total: 12999, status: "delivered", city: "İstanbul", paymentMethod: "Kredi Kartı", createdAt: "2024-04-27T10:00:00" },
  { id: "TGM-001883", customerName: "Ayşe Güneş", customerEmail: "ayse@email.com", items: 6, total: 78300, status: "processing", city: "Adana", paymentMethod: "Havale", createdAt: "2024-04-27T15:40:00" },
  { id: "TGM-001882", customerName: "Serkan Polat", customerEmail: "serkan@email.com", items: 2, total: 23400, status: "shipped", city: "Eskişehir", paymentMethod: "Kredi Kartı", createdAt: "2024-04-26T09:55:00" },
  { id: "TGM-001881", customerName: "Hande Aydın", customerEmail: "hande@email.com", items: 1, total: 4999, status: "delivered", city: "Trabzon", paymentMethod: "Kapıda Ödeme", createdAt: "2024-04-26T17:30:00" },
];

// ── GET /admin/stats ──────────────────────────────────────────────────────────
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

  const [categoryStats] = await db.select({ totalCategories: sql<number>`count(*)` }).from(categoriesTable);

  const [cartStats] = await db.select({
    totalSessions: sql<number>`count(distinct ${cartItemsTable.sessionId})`,
    totalCartItems: sql<number>`count(*)`,
    totalCartValue: sql<number>`sum(${productsTable.price} * ${cartItemsTable.quantity})`,
  }).from(cartItemsTable).leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id));

  const topProducts = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    price: productsTable.price, stock: productsTable.stock, rating: productsTable.rating, imageUrl: productsTable.imageUrl,
  }).from(productsTable).orderBy(desc(productsTable.reviewCount)).limit(5);

  const lowStockProducts = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    stock: productsTable.stock, price: productsTable.price, imageUrl: productsTable.imageUrl,
  }).from(productsTable).where(lte(productsTable.stock, 5)).orderBy(asc(productsTable.stock)).limit(10);

  const categoryBreakdown = await db.select({
    id: categoriesTable.id, name: categoriesTable.name, slug: categoriesTable.slug,
    productCount: sql<number>`count(${productsTable.id})`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
  }).from(categoriesTable)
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
    categories: { total: Number(categoryStats.totalCategories) },
    cart: {
      totalSessions: Number(cartStats.totalSessions),
      totalCartItems: Number(cartStats.totalCartItems),
      totalCartValue: Number(cartStats.totalCartValue ?? 0),
    },
    orders: {
      total: simOrders.length,
      pending: simOrders.filter(o => o.status === "pending").length,
      processing: simOrders.filter(o => o.status === "processing").length,
      shipped: simOrders.filter(o => o.status === "shipped").length,
      delivered: simOrders.filter(o => o.status === "delivered").length,
      cancelled: simOrders.filter(o => o.status === "cancelled").length,
      totalRevenue: simOrders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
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

// ── GET /admin/analytics ──────────────────────────────────────────────────────
router.get("/admin/analytics", async (_req, res): Promise<void> => {
  // Generate last 30 days of simulated revenue data
  const now = new Date();
  const dailyRevenue = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (29 - i));
    const base = 45000 + Math.sin(i * 0.5) * 15000;
    const noise = (Math.random() - 0.4) * 20000;
    const weekend = (d.getDay() === 0 || d.getDay() === 6) ? 1.4 : 1;
    const revenue = Math.max(8000, Math.round((base + noise) * weekend));
    const orders = Math.round(revenue / 12000 + Math.random() * 3);
    return {
      date: d.toISOString().split("T")[0],
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      revenue,
      orders,
      visitors: Math.round(orders * (15 + Math.random() * 10)),
    };
  });

  const weeklyRevenue = Array.from({ length: 12 }, (_, i) => {
    const base = 280000 + i * 15000 + (Math.random() - 0.4) * 60000;
    return {
      week: `H${i + 1}`,
      revenue: Math.max(50000, Math.round(base)),
      orders: Math.round(base / 11000),
    };
  });

  // Brand performance from real data
  const brandStats = await db.select({
    brand: productsTable.brand,
    productCount: sql<number>`count(*)`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
    totalStock: sql<number>`sum(${productsTable.stock})`,
    avgRating: sql<number>`avg(${productsTable.rating})`,
  }).from(productsTable)
    .groupBy(productsTable.brand)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  const categoryRevenue = await db.select({
    name: categoriesTable.name,
    productCount: sql<number>`count(${productsTable.id})`,
    stockValue: sql<number>`sum(${productsTable.price} * ${productsTable.stock})`,
    avgPrice: sql<number>`avg(${productsTable.price})`,
  }).from(categoriesTable)
    .leftJoin(productsTable, eq(categoriesTable.id, productsTable.categoryId))
    .groupBy(categoriesTable.id, categoriesTable.name)
    .orderBy(desc(sql`sum(${productsTable.price} * ${productsTable.stock})`))
    .limit(8);

  res.json({
    dailyRevenue,
    weeklyRevenue,
    brandStats: brandStats.map(b => ({
      brand: b.brand,
      productCount: Number(b.productCount),
      avgPrice: Math.round(Number(b.avgPrice ?? 0)),
      totalStock: Number(b.totalStock ?? 0),
      avgRating: Number(b.avgRating ?? 0).toFixed(1),
      estimatedRevenue: Math.round(Number(b.avgPrice ?? 0) * Number(b.totalStock ?? 0)),
    })),
    categoryRevenue: categoryRevenue.map(c => ({
      name: c.name,
      productCount: Number(c.productCount),
      stockValue: Math.round(Number(c.stockValue ?? 0)),
      avgPrice: Math.round(Number(c.avgPrice ?? 0)),
    })),
    summary: {
      totalRevenue30d: dailyRevenue.reduce((s, d) => s + d.revenue, 0),
      totalOrders30d: dailyRevenue.reduce((s, d) => s + d.orders, 0),
      avgOrderValue: Math.round(dailyRevenue.reduce((s, d) => s + d.revenue, 0) / dailyRevenue.reduce((s, d) => s + d.orders, 0)),
      conversionRate: (2.3 + Math.random() * 0.5).toFixed(1),
      revenueGrowth: (12.4 + Math.random() * 5).toFixed(1),
    },
  });
});

// ── GET /admin/products ───────────────────────────────────────────────────────
router.get("/admin/products", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? parseInt(req.query.categoryId) : undefined;
  const brand = typeof req.query.brand === "string" ? req.query.brand : undefined;

  const products = await db.select({
    id: productsTable.id, name: productsTable.name, slug: productsTable.slug,
    description: productsTable.description, price: productsTable.price, originalPrice: productsTable.originalPrice,
    imageUrl: productsTable.imageUrl, images: productsTable.images,
    categoryId: productsTable.categoryId, categoryName: categoriesTable.name,
    brand: productsTable.brand, rating: productsTable.rating, reviewCount: productsTable.reviewCount,
    stock: productsTable.stock, featured: productsTable.featured, newArrival: productsTable.newArrival,
    isReadySystem: productsTable.isReadySystem, specs: productsTable.specs, createdAt: productsTable.createdAt,
  }).from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .orderBy(desc(productsTable.createdAt))
    .limit(500);

  const filtered = products.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryId && !isNaN(categoryId) && p.categoryId !== categoryId) return false;
    if (brand && p.brand !== brand) return false;
    return true;
  });

  res.json(filtered);
});

// ── GET /admin/orders ─────────────────────────────────────────────────────────
router.get("/admin/orders", async (req, res): Promise<void> => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;
  const search = typeof req.query.search === "string" ? req.query.search : undefined;

  let orders = [...simOrders];
  if (status && status !== "all") orders = orders.filter(o => o.status === status);
  if (search) orders = orders.filter(o =>
    o.id.toLowerCase().includes(search.toLowerCase()) ||
    o.customerName.toLowerCase().includes(search.toLowerCase()) ||
    o.customerEmail.toLowerCase().includes(search.toLowerCase())
  );
  res.json(orders);
});

// ── PATCH /admin/orders/:id/status ───────────────────────────────────────────
router.patch("/admin/orders/:id/status", async (req, res): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }

  const order = simOrders.find(o => o.id === id);
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  order.status = status;
  res.json(order);
});

// ── GET /admin/coupons ───────────────────────────────────────────────────────
router.get("/admin/coupons", async (_req, res): Promise<void> => {
  res.json(coupons);
});

// ── POST /admin/coupons ──────────────────────────────────────────────────────
router.post("/admin/coupons", async (req, res): Promise<void> => {
  const { code, discount, type, description, maxUsage } = req.body;
  if (!code || !discount || !type) { res.status(400).json({ error: "code, discount, type required" }); return; }
  if (coupons.find(c => c.code === code.toUpperCase())) { res.status(409).json({ error: "Bu kod zaten mevcut" }); return; }

  const coupon = {
    code: code.toUpperCase(), discount: Number(discount), type: type as "percent" | "fixed",
    description: description ?? "", usageCount: 0, maxUsage: Number(maxUsage) || 100,
    active: true, createdAt: new Date().toISOString().split("T")[0],
  };
  coupons.push(coupon);
  res.status(201).json(coupon);
});

// ── PATCH /admin/coupons/:code/toggle ────────────────────────────────────────
router.patch("/admin/coupons/:code/toggle", async (req, res): Promise<void> => {
  const coupon = coupons.find(c => c.code === req.params.code);
  if (!coupon) { res.status(404).json({ error: "Not found" }); return; }
  coupon.active = !coupon.active;
  res.json(coupon);
});

// ── DELETE /admin/coupons/:code ──────────────────────────────────────────────
router.delete("/admin/coupons/:code", async (req, res): Promise<void> => {
  const idx = coupons.findIndex(c => c.code === req.params.code);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  coupons.splice(idx, 1);
  res.sendStatus(204);
});

// ── PUT /admin/products/:id/price ────────────────────────────────────────────
router.put("/admin/products/:id/price", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const price = parseFloat(req.body.price);
  if (isNaN(price) || price <= 0) { res.status(400).json({ error: "Invalid price" }); return; }
  await db.update(productsTable).set({ price }).where(eq(productsTable.id, id));
  res.json({ id, price });
});

// ── PUT /admin/categories/:id ─────────────────────────────────────────────────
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

// ── DELETE /admin/categories/:id ──────────────────────────────────────────────
router.delete("/admin/categories/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.categoryId, id));
  if (Number(count) > 0) {
    res.status(409).json({ error: `Bu kategoriye bağlı ${count} ürün var. Önce ürünleri taşıyın.` });
    return;
  }
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.sendStatus(204);
});

// ── PUT /admin/products/:id/stock ─────────────────────────────────────────────
router.put("/admin/products/:id/stock", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const stock = parseInt(req.body.stock, 10);
  if (isNaN(stock) || stock < 0) { res.status(400).json({ error: "Invalid stock" }); return; }
  await db.update(productsTable).set({ stock }).where(eq(productsTable.id, id));
  res.json({ id, stock });
});

// ── PUT /admin/products/:id/featured ─────────────────────────────────────────
router.put("/admin/products/:id/featured", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const featured = Boolean(req.body.featured);
  await db.update(productsTable).set({ featured }).where(eq(productsTable.id, id));
  res.json({ id, featured });
});

// ── PUT /admin/products/:id/newArrival ────────────────────────────────────────
router.put("/admin/products/:id/newArrival", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const newArrival = Boolean(req.body.newArrival);
  await db.update(productsTable).set({ newArrival }).where(eq(productsTable.id, id));
  res.json({ id, newArrival });
});

export default router;
