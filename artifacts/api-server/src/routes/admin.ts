import { Router, type IRouter } from "express";
import { eq, sql, desc, lte, asc, and, gte, like, ilike, or } from "drizzle-orm";
import { db, productsTable, categoriesTable, cartItemsTable, ordersTable, couponsTable, bannersTable, reviewsTable, flashSalesTable, newsletterTable } from "@workspace/db";

const router: IRouter = Router();

// ── Seed coupons on first run ─────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: couponsTable.id }).from(couponsTable).limit(1);
    if (existing.length === 0) {
      await db.insert(couponsTable).values([
        { code: "TEKDEN10", discount: 10, type: "percent", description: "Genel %10 indirim", usageCount: 47, maxUsage: 1000, active: true },
        { code: "GAMER5", discount: 5, type: "percent", description: "Yeni üyeye %5 hoş geldin", usageCount: 23, maxUsage: 500, active: true },
        { code: "RTX500", discount: 500, type: "fixed", description: "GPU alımında 500₺ indirim", usageCount: 12, maxUsage: 100, active: true },
        { code: "HAZIRPC", discount: 8, type: "percent", description: "Hazır sistem %8 indirim", usageCount: 8, maxUsage: 200, active: false },
        { code: "YENI15", discount: 15, type: "percent", description: "Yeni üyelere özel %15 indirim", usageCount: 0, maxUsage: 300, active: true },
      ]);
    }
  } catch {}
})();

// ── Seed orders on first run ──────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: ordersTable.id }).from(ordersTable).limit(1);
    if (existing.length === 0) {
      const seedOrders = [
        { id: "TGM-001892", customerName: "Ahmet Yılmaz", customerEmail: "ahmet@email.com", customerPhone: "0532 111 22 33", city: "İstanbul", district: "Kadıköy", address: "Kadıköy Mah. Atatürk Cad. No:42", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 3, subtotal: 36000, tax: 6999, total: 42999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1001", trackingNumber: "MNG4001892000" },
        { id: "TGM-001891", customerName: "Elif Kaya", customerEmail: "elif@email.com", customerPhone: "0544 333 44 55", city: "Ankara", district: "Çankaya", address: "Çankaya Mah. Cumhuriyet Cad. No:15", paymentMethod: "Havale", status: "shipped", itemCount: 1, subtotal: 24000, tax: 4999, total: 28999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1002", trackingNumber: "MNG4001891000" },
        { id: "TGM-001890", customerName: "Mehmet Demir", customerEmail: "mehmet@email.com", customerPhone: "0212 555 66 77", city: "İzmir", district: "Bornova", address: "Bornova Mah. İstiklal Cad. No:8", paymentMethod: "Kredi Kartı", status: "processing", itemCount: 5, subtotal: 56000, tax: 11500, total: 67500, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1003", trackingNumber: null },
        { id: "TGM-001889", customerName: "Zeynep Çelik", customerEmail: "zeynep@email.com", customerPhone: "0533 777 88 99", city: "Bursa", district: "Nilüfer", address: "Nilüfer Mah. Gazi Cad. No:23", paymentMethod: "Havale", status: "pending", itemCount: 2, subtotal: 16500, tax: 3300, total: 19800, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1004", trackingNumber: null },
        { id: "TGM-001888", customerName: "Can Arslan", customerEmail: "can@email.com", customerPhone: "0505 222 33 44", city: "İstanbul", district: "Beşiktaş", address: "Beşiktaş Mah. Atatürk Cad. No:11", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 75000, tax: 14999, total: 89999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1005", trackingNumber: "MNG4001888000" },
        { id: "TGM-001887", customerName: "Selin Öztürk", customerEmail: "selin@email.com", customerPhone: "0530 444 55 66", city: "Antalya", district: "Muratpaşa", address: "Muratpaşa Mah. Cumhuriyet Cad. No:7", paymentMethod: "Kapıda Ödeme", status: "cancelled", itemCount: 4, subtotal: 28500, tax: 5700, total: 34200, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1006", trackingNumber: null },
        { id: "TGM-001886", customerName: "Burak Şahin", customerEmail: "burak@email.com", customerPhone: "0541 666 77 88", city: "Gaziantep", district: "Şahinbey", address: "Şahinbey Mah. İstiklal Cad. No:34", paymentMethod: "Kredi Kartı", status: "shipped", itemCount: 2, subtotal: 44500, tax: 8900, total: 53400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1007", trackingNumber: "MNG4001886000" },
        { id: "TGM-001885", customerName: "Fatma Yıldız", customerEmail: "fatma@email.com", customerPhone: "0544 888 99 00", city: "Konya", district: "Selçuklu", address: "Selçuklu Mah. Gazi Cad. No:19", paymentMethod: "Havale", status: "delivered", itemCount: 3, subtotal: 13000, tax: 2600, total: 15600, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1008", trackingNumber: "MNG4001885000" },
        { id: "TGM-001884", customerName: "Emre Koç", customerEmail: "emre@email.com", customerPhone: "0532 000 11 22", city: "İstanbul", district: "Şişli", address: "Şişli Mah. Atatürk Cad. No:5", paymentMethod: "Kredi Kartı", status: "delivered", itemCount: 1, subtotal: 10833, tax: 2166, total: 12999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1009", trackingNumber: "MNG4001884000" },
        { id: "TGM-001883", customerName: "Ayşe Güneş", customerEmail: "ayse@email.com", customerPhone: "0505 333 44 55", city: "Adana", district: "Seyhan", address: "Seyhan Mah. Cumhuriyet Cad. No:28", paymentMethod: "Havale", status: "processing", itemCount: 6, subtotal: 65250, tax: 13050, total: 78300, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1010", trackingNumber: null },
        { id: "TGM-001882", customerName: "Serkan Polat", customerEmail: "serkan@email.com", customerPhone: "0541 555 66 77", city: "Eskişehir", district: "Tepebaşı", address: "Tepebaşı Mah. Gazi Cad. No:14", paymentMethod: "Kredi Kartı", status: "shipped", itemCount: 2, subtotal: 19500, tax: 3900, total: 23400, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1011", trackingNumber: "MNG4001882000" },
        { id: "TGM-001881", customerName: "Hande Aydın", customerEmail: "hande@email.com", customerPhone: "0530 777 88 99", city: "Trabzon", district: "Ortahisar", address: "Ortahisar Mah. Atatürk Cad. No:3", paymentMethod: "Kapıda Ödeme", status: "delivered", itemCount: 1, subtotal: 4166, tax: 833, total: 4999, shippingFee: 0, discountAmount: 0, invoiceNumber: "INV-2025-1012", trackingNumber: "MNG4001881000" },
      ];
      for (const o of seedOrders) {
        await db.insert(ordersTable).values({ ...o, items: [], createdAt: new Date(Date.now() - Math.random() * 7 * 86400000) } as any).onConflictDoNothing();
      }
    }
  } catch {}
})();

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
    orders: await (async () => {
      const [os] = await db.select({
        total: sql<number>`count(*)`,
        pending: sql<number>`count(case when ${ordersTable.status}='pending' then 1 end)`,
        processing: sql<number>`count(case when ${ordersTable.status}='processing' then 1 end)`,
        shipped: sql<number>`count(case when ${ordersTable.status}='shipped' then 1 end)`,
        delivered: sql<number>`count(case when ${ordersTable.status}='delivered' then 1 end)`,
        cancelled: sql<number>`count(case when ${ordersTable.status}='cancelled' then 1 end)`,
        totalRevenue: sql<number>`coalesce(sum(case when ${ordersTable.status}!='cancelled' then ${ordersTable.total} end),0)`,
      }).from(ordersTable);
      return { total: Number(os.total), pending: Number(os.pending), processing: Number(os.processing), shipped: Number(os.shipped), delivered: Number(os.delivered), cancelled: Number(os.cancelled), totalRevenue: Number(os.totalRevenue) };
    })(),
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
  const search = typeof req.query.search === "string" ? req.query.search.toLowerCase() : undefined;

  let query = db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)) as any;
  const conditions: any[] = [];
  if (status && status !== "all") conditions.push(eq(ordersTable.status, status));
  if (conditions.length) query = query.where(and(...conditions));

  const orders = await query;
  const filtered = search
    ? orders.filter((o: any) =>
        o.id.toLowerCase().includes(search) ||
        o.customerName.toLowerCase().includes(search) ||
        o.customerEmail.toLowerCase().includes(search)
      )
    : orders;

  res.json(filtered.map((o: any) => ({
    ...o,
    items: o.itemCount,
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt,
  })));
});

// ── PATCH /admin/orders/:id/status ───────────────────────────────────────────
router.patch("/admin/orders/:id/status", async (req, res): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }

  const [updated] = await db.update(ordersTable).set({ status, updatedAt: new Date() }).where(eq(ordersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Order not found" }); return; }
  res.json({ ...updated, items: updated.itemCount });
});

// ── GET /admin/coupons ───────────────────────────────────────────────────────
router.get("/admin/coupons", async (_req, res): Promise<void> => {
  const rows = await db.select().from(couponsTable).orderBy(desc(couponsTable.createdAt));
  res.json(rows.map(c => ({ ...c, createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString().split("T")[0] : c.createdAt })));
});

// ── POST /admin/coupons ──────────────────────────────────────────────────────
router.post("/admin/coupons", async (req, res): Promise<void> => {
  const { code, discount, type, description, maxUsage, minCartAmount } = req.body;
  if (!code || !discount || !type) { res.status(400).json({ error: "code, discount, type required" }); return; }
  const upperCode = String(code).toUpperCase();
  const existing = await db.select({ id: couponsTable.id }).from(couponsTable).where(eq(couponsTable.code, upperCode)).limit(1);
  if (existing.length) { res.status(409).json({ error: "Bu kupon kodu zaten mevcut" }); return; }
  const [coupon] = await db.insert(couponsTable).values({
    code: upperCode, discount: Number(discount), type: type as "percent" | "fixed",
    description: description ?? "", usageCount: 0, maxUsage: Number(maxUsage) || 100,
    active: true, minCartAmount: Number(minCartAmount) || 0,
  }).returning();
  res.status(201).json({ ...coupon, createdAt: coupon.createdAt instanceof Date ? coupon.createdAt.toISOString().split("T")[0] : coupon.createdAt });
});

// ── PATCH /admin/coupons/:code/toggle ────────────────────────────────────────
router.patch("/admin/coupons/:code/toggle", async (req, res): Promise<void> => {
  const [existing] = await db.select().from(couponsTable).where(eq(couponsTable.code, req.params.code)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(couponsTable).set({ active: !existing.active }).where(eq(couponsTable.code, req.params.code)).returning();
  res.json({ ...updated, createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString().split("T")[0] : updated.createdAt });
});

// ── DELETE /admin/coupons/:code ──────────────────────────────────────────────
router.delete("/admin/coupons/:code", async (req, res): Promise<void> => {
  const result = await db.delete(couponsTable).where(eq(couponsTable.code, req.params.code)).returning();
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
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

// ── GET /admin/orders/:id ─────────────────────────────────────────────────────
const orderItemPool = [
  { name: "ASUS ROG STRIX RTX 4080 Super", brand: "ASUS", price: 32999, imageUrl: "/images/gpu.png" },
  { name: "AMD Ryzen 9 7900X", brand: "AMD", price: 8999, imageUrl: "/images/cpu.png" },
  { name: "Corsair Vengeance DDR5 32GB", brand: "Corsair", price: 3299, imageUrl: "/images/ram.png" },
  { name: "Samsung 980 Pro 2TB NVMe", brand: "Samsung", price: 2499, imageUrl: "/images/ssd.png" },
  { name: "MSI MEG X670E GODLIKE", brand: "MSI", price: 14999, imageUrl: "/images/mb.png" },
  { name: "Noctua NH-D15 CPU Cooler", brand: "Noctua", price: 1799, imageUrl: "/images/cooler.png" },
  { name: "Corsair HX1000i 1000W PSU", brand: "Corsair", price: 3599, imageUrl: "/images/psu.png" },
  { name: "Lian Li O11 Dynamic EVO", brand: "Lian Li", price: 2999, imageUrl: "/images/case.png" },
];
const districts: Record<string, string[]> = {
  "İstanbul": ["Kadıköy", "Beşiktaş", "Şişli", "Üsküdar", "Bağcılar"],
  "Ankara": ["Çankaya", "Keçiören", "Yenimahalle"],
  "İzmir": ["Bornova", "Karşıyaka", "Konak"],
  "Bursa": ["Nilüfer", "Osmangazi"], "Antalya": ["Muratpaşa", "Konyaaltı"],
  "Gaziantep": ["Şahinbey", "Şehitkamil"], "Konya": ["Selçuklu", "Meram"],
  "Adana": ["Seyhan", "Çukurova"], "Eskişehir": ["Tepebaşı"], "Trabzon": ["Ortahisar"],
};
function buildOrderDetailFromDB(order: any) {
  const seed = order.id.replace(/\D/g, "") || "12345";
  const rng = (n: number) => Math.abs(parseInt(seed.slice(-5), 10)) % Math.max(n, 1);
  const count = order.itemCount || 1;
  // If items stored in DB, use them; otherwise generate from pool
  const storedItems = Array.isArray(order.items) && order.items.length > 0 ? order.items : null;
  const pool = [...orderItemPool]; const generatedItems = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const idx = (rng(pool.length) + i) % pool.length;
    const item = pool.splice(idx, 1)[0];
    generatedItems.push({ ...item, qty: 1, subtotal: item.price });
  }
  const itemList = storedItems ?? generatedItems;
  const createdAt = order.createdAt instanceof Date ? order.createdAt.toISOString() : (order.createdAt ?? new Date().toISOString());
  const timeline = [
    { time: new Date(createdAt).toLocaleString("tr-TR"), event: "Sipariş Alındı", done: true, icon: "📦" },
    { time: new Date(new Date(createdAt).getTime() + 3_600_000).toLocaleString("tr-TR"), event: "Ödeme Onaylandı", done: ["processing","shipped","delivered"].includes(order.status), icon: "✅" },
    { time: new Date(new Date(createdAt).getTime() + 7_200_000).toLocaleString("tr-TR"), event: "Hazırlanıyor", done: ["processing","shipped","delivered"].includes(order.status), icon: "⚙️" },
    { time: new Date(new Date(createdAt).getTime() + 86_400_000).toLocaleString("tr-TR"), event: "Kargoya Verildi", done: ["shipped","delivered"].includes(order.status), icon: "🚚" },
    { time: new Date(new Date(createdAt).getTime() + 172_800_000).toLocaleString("tr-TR"), event: "Teslim Edildi", done: order.status === "delivered", icon: "🏠" },
  ];
  return {
    ...order,
    items: order.itemCount,
    createdAt,
    updatedAt: order.updatedAt instanceof Date ? order.updatedAt.toISOString() : order.updatedAt,
    itemList,
    timeline,
    subtotal: order.subtotal || order.total * 0.833,
    tax: order.tax || order.total * 0.167,
    invoiceNumber: order.invoiceNumber || `INV-2025-${rng(9000) + 1000}`,
    trackingNumber: order.trackingNumber || (["shipped","delivered"].includes(order.status) ? `MNG${4000000000 + rng(999999)}` : null),
  };
}

router.get("/admin/orders/:id", async (req, res): Promise<void> => {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, req.params.id)).limit(1);
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı" }); return; }
  res.json(buildOrderDetailFromDB(order));
});

// ── GET /admin/notifications ──────────────────────────────────────────────────
router.get("/admin/notifications", async (_req, res): Promise<void> => {
  const [lowStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(lte(productsTable.stock, 3));
  const [outOfStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.stock, 0));
  const [orderCounts] = await db.select({
    pending: sql<number>`count(case when ${ordersTable.status}='pending' then 1 end)`,
    processing: sql<number>`count(case when ${ordersTable.status}='processing' then 1 end)`,
  }).from(ordersTable);
  const pending = Number(orderCounts.pending);
  const processing = Number(orderCounts.processing);
  const notifications: any[] = [];
  if (Number(outOfStock.count) > 0) notifications.push({ type: "error", title: "Tükenen Ürün", message: `${outOfStock.count} ürün stokta yok`, icon: "⚠️", tab: "stock" });
  if (Number(lowStock.count) > 0) notifications.push({ type: "warning", title: "Düşük Stok", message: `${lowStock.count} ürün kritik seviyede`, icon: "📦", tab: "stock" });
  if (pending > 0) notifications.push({ type: "info", title: "Bekleyen Sipariş", message: `${pending} sipariş onay bekliyor`, icon: "🛒", tab: "orders" });
  if (processing > 0) notifications.push({ type: "info", title: "Hazırlanan Sipariş", message: `${processing} sipariş hazırlanıyor`, icon: "⚙️", tab: "orders" });
  const recentOrders = await db.select({ id: ordersTable.id, customerName: ordersTable.customerName, total: ordersTable.total }).from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(2);
  const recentNotifs = recentOrders.map(o => ({ type: "order", title: `Yeni Sipariş: ${o.id}`, message: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`, icon: "💳", tab: "orders" }));
  res.json({ notifications: [...notifications, ...recentNotifs], unread: notifications.length });
});

// ── POST /admin/products/bulk-price ───────────────────────────────────────────
router.post("/admin/products/bulk-price", async (req, res): Promise<void> => {
  const { filter, filterValue, operation, value } = req.body;
  if (!["all", "brand", "category"].includes(filter)) { res.status(400).json({ error: "Geçersiz filtre" }); return; }
  if (!["percent_increase", "percent_decrease", "fixed_increase", "fixed_decrease", "set"].includes(operation)) { res.status(400).json({ error: "Geçersiz işlem" }); return; }
  const val = parseFloat(value);
  if (isNaN(val) || val < 0) { res.status(400).json({ error: "Geçersiz değer" }); return; }

  let products = await db.select({ id: productsTable.id, price: productsTable.price, brand: productsTable.brand, categoryId: productsTable.categoryId }).from(productsTable);
  if (filter === "brand" && filterValue) products = products.filter(p => p.brand === filterValue);
  if (filter === "category" && filterValue) products = products.filter(p => p.categoryId === parseInt(filterValue));

  let updated = 0;
  for (const p of products) {
    let newPrice = p.price;
    if (operation === "percent_increase") newPrice = p.price * (1 + val / 100);
    else if (operation === "percent_decrease") newPrice = p.price * (1 - val / 100);
    else if (operation === "fixed_increase") newPrice = p.price + val;
    else if (operation === "fixed_decrease") newPrice = Math.max(1, p.price - val);
    else if (operation === "set") newPrice = val;
    newPrice = Math.round(newPrice * 100) / 100;
    if (newPrice !== p.price && newPrice > 0) {
      await db.update(productsTable).set({ price: newPrice }).where(eq(productsTable.id, p.id));
      updated++;
    }
  }
  res.json({ updated, message: `${updated} ürünün fiyatı güncellendi` });
});

// ── GET /admin/export/products ────────────────────────────────────────────────
router.get("/admin/export/products", async (_req, res): Promise<void> => {
  const products = await db.select({
    id: productsTable.id, name: productsTable.name, brand: productsTable.brand,
    price: productsTable.price, originalPrice: productsTable.originalPrice,
    stock: productsTable.stock, rating: productsTable.rating, reviewCount: productsTable.reviewCount,
    featured: productsTable.featured, newArrival: productsTable.newArrival, category: categoriesTable.name,
    createdAt: productsTable.createdAt,
  }).from(productsTable).leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id)).orderBy(desc(productsTable.id));

  const headers = ["ID", "Ürün Adı", "Marka", "Kategori", "Fiyat (₺)", "Eski Fiyat (₺)", "Stok", "Puan", "Yorum", "Öne Çıkan", "Yeni", "Tarih"];
  const rows = products.map(p => [p.id, `"${p.name.replace(/"/g, '""')}"`, p.brand, p.category ?? "", p.price, p.originalPrice ?? "", p.stock, p.rating, p.reviewCount, p.featured ? "Evet" : "Hayır", p.newArrival ? "Evet" : "Hayır", new Date(p.createdAt).toLocaleDateString("tr-TR")]);
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="tekden-urunler-${new Date().toISOString().split("T")[0]}.csv"`);
  res.send("\uFEFF" + csv);
});

// ── In-memory customers store ─────────────────────────────────────────────────
let customerIdSeq = 100;
let customers: Array<{
  id: number; code: string; name: string; company?: string; type: string;
  email?: string; phone?: string; address?: string; city?: string; district?: string;
  taxId?: string; taxOffice?: string; notes?: string; creditLimit: number; balance: number;
  createdAt: string;
}> = [
  { id: 1, code: "MUS-001", name: "Ahmet Yılmaz", company: undefined, type: "bireysel", email: "ahmet@email.com", phone: "0532 111 22 33", address: "Kadıköy Mah.", city: "İstanbul", district: "Kadıköy", taxId: undefined, taxOffice: undefined, notes: "VIP müşteri", creditLimit: 50000, balance: 12500, createdAt: "2024-01-15T10:00:00" },
  { id: 2, code: "MUS-002", name: "Elif Kaya", company: undefined, type: "bireysel", email: "elif@email.com", phone: "0544 333 44 55", address: "Çankaya Mah.", city: "Ankara", district: "Çankaya", taxId: undefined, taxOffice: undefined, notes: "", creditLimit: 20000, balance: 3200, createdAt: "2024-02-01T09:00:00" },
  { id: 3, code: "MUS-003", name: "Mert Demir", company: "TechSol A.Ş.", type: "kurumsal", email: "mert@techsol.com", phone: "0212 555 66 77", address: "Maslak Cad. No:10", city: "İstanbul", district: "Sarıyer", taxId: "1234567890", taxOffice: "Maslak VD", notes: "Kurumsal sözleşme var", creditLimit: 200000, balance: -45000, createdAt: "2024-01-20T14:00:00" },
  { id: 4, code: "MUS-004", name: "Zeynep Çelik", company: undefined, type: "bireysel", email: "zeynep@email.com", phone: "0533 777 88 99", address: "Bornova Mah.", city: "İzmir", district: "Bornova", taxId: undefined, taxOffice: undefined, notes: "", creditLimit: 10000, balance: 0, createdAt: "2024-02-15T11:00:00" },
  { id: 5, code: "MUS-005", name: "Can Arslan", company: "GameZone Ltd.", type: "kurumsal", email: "can@gamezone.com", phone: "0224 000 11 22", address: "Nilüfer Cad. No:5", city: "Bursa", district: "Nilüfer", taxId: "9876543210", taxOffice: "Nilüfer VD", notes: "Bayilik anlaşması", creditLimit: 500000, balance: 87000, createdAt: "2023-12-10T08:00:00" },
  { id: 6, code: "MUS-006", name: "Selin Öztürk", company: undefined, type: "bireysel", email: "selin@email.com", phone: "0505 222 33 44", address: "Muratpaşa Mah.", city: "Antalya", district: "Muratpaşa", taxId: undefined, taxOffice: undefined, notes: "", creditLimit: 15000, balance: 5600, createdAt: "2024-03-01T15:00:00" },
];

// ── GET /admin/customers ──────────────────────────────────────────────────────
router.get("/admin/customers", (req, res): void => {
  const search = typeof req.query.search === "string" ? req.query.search.toLowerCase() : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;

  let result = [...customers];
  if (search) result = result.filter(c =>
    c.name.toLowerCase().includes(search) ||
    (c.company ?? "").toLowerCase().includes(search) ||
    (c.email ?? "").toLowerCase().includes(search) ||
    c.code.toLowerCase().includes(search)
  );
  if (type && type !== "all") result = result.filter(c => c.type === type);
  res.json(result);
});

// ── POST /admin/customers ─────────────────────────────────────────────────────
router.post("/admin/customers", (req, res): void => {
  const { name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit } = req.body;
  if (!name) { res.status(400).json({ error: "Ad gerekli" }); return; }
  const id = ++customerIdSeq;
  const code = `MUS-${String(id).padStart(3, "0")}`;
  const customer = { id, code, name, company, type: type ?? "bireysel", email, phone, address, city, district, taxId, taxOffice, notes, creditLimit: Number(creditLimit) || 0, balance: 0, createdAt: new Date().toISOString() };
  customers.push(customer);
  res.status(201).json(customer);
});

// ── PUT /admin/customers/:id ──────────────────────────────────────────────────
router.put("/admin/customers/:id", (req, res): void => {
  const id = parseInt(req.params.id);
  const idx = customers.findIndex(c => c.id === id);
  if (idx === -1) { res.status(404).json({ error: "Müşteri bulunamadı" }); return; }
  customers[idx] = { ...customers[idx], ...req.body, id, code: customers[idx].code, balance: customers[idx].balance, createdAt: customers[idx].createdAt };
  res.json(customers[idx]);
});

// ── DELETE /admin/customers/:id ───────────────────────────────────────────────
router.delete("/admin/customers/:id", (req, res): void => {
  const id = parseInt(req.params.id);
  customers = customers.filter(c => c.id !== id);
  res.status(204).send();
});

// ── PATCH /admin/customers/:id/balance ───────────────────────────────────────
router.patch("/admin/customers/:id/balance", (req, res): void => {
  const id = parseInt(req.params.id);
  const customer = customers.find(c => c.id === id);
  if (!customer) { res.status(404).json({ error: "Müşteri bulunamadı" }); return; }
  customer.balance += Number(req.body.amount) || 0;
  res.json(customer);
});

// ── GET /admin/export/orders ──────────────────────────────────────────────────
router.get("/admin/export/orders", async (_req, res): Promise<void> => {
  const allOrders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  const headers = ["Sipariş ID", "Müşteri Adı", "E-posta", "Telefon", "Şehir", "Ürün Sayısı", "Toplam (₺)", "İndirim (₺)", "Durum", "Ödeme", "Tarih"];
  const rows = allOrders.map(o => [o.id, `"${o.customerName}"`, o.customerEmail, o.customerPhone ?? "", o.city ?? "", o.itemCount, o.total, o.discountAmount, o.status, o.paymentMethod, new Date(o.createdAt).toLocaleDateString("tr-TR")]);
  const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="tekden-siparisler-${new Date().toISOString().split("T")[0]}.csv"`);
  res.send("\uFEFF" + csv);
});

// ── In-memory store settings ──────────────────────────────────────────────────
let storeSettings = {
  storeName: "Tekden Gaming",
  tagline: "Türkiye'nin En Hızlı Gaming Mağazası",
  email: "info@tekdengaming.com",
  phone: "+90 212 000 00 00",
  address: "Maslak Mah. Büyükdere Cad. No:255, Sarıyer / İstanbul",
  freeShippingThreshold: 500,
  taxRate: 20,
  announcements: [
    "⚡ RTX 4090'da %10 indirim — bugün sona eriyor!",
    "🚀 500₺ üzeri alışverişlerde ÜCRETSİZ KARGO",
    "🔥 Ryzen 7 7800X3D STOKTA — Türkiye'nin en hızlı oyuncu işlemcisi",
    "🎮 Hazır Gaming Sistemlerde 12 aya kadar 0 faiz taksit",
    "⭐ 10.000+ mutlu müşteri — Türkiye'nin #1 gaming mağazası",
  ],
  social: { instagram: "tekdengaming", twitter: "tekdengaming", youtube: "TekdenGaming" },
  workingHours: "Pzt–Cmt 09:00–21:00",
  orderEmailNotify: true,
  lowStockAlert: true,
  maintenanceMode: false,
};

// ── GET /admin/settings ───────────────────────────────────────────────────────
router.get("/admin/settings", (_req, res): void => {
  res.json(storeSettings);
});

// ── PUT /admin/settings ───────────────────────────────────────────────────────
router.put("/admin/settings", (req, res): void => {
  storeSettings = { ...storeSettings, ...req.body };
  res.json(storeSettings);
});

// ── POST /orders (public — storefront order creation) ─────────────────────────
router.post("/orders", async (req, res): Promise<void> => {
  const { customerName, customerEmail, customerPhone, city, address, district, paymentMethod, items, total, couponCode, discountAmount, shippingFee, notes } = req.body;
  if (!customerName || !customerEmail || !total) { res.status(400).json({ error: "Eksik sipariş bilgisi" }); return; }
  const now = Date.now();
  const id = `TG-${now.toString(36).toUpperCase().slice(-6)}`;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(now).slice(-6)}`;
  const subTotal = Number(total) * 0.833;
  const tax = Number(total) * 0.167;
  const [order] = await db.insert(ordersTable).values({
    id,
    customerName: String(customerName),
    customerEmail: String(customerEmail),
    customerPhone: customerPhone ? String(customerPhone) : undefined,
    city: String(city || "Bilinmiyor"),
    address: address ? String(address) : undefined,
    district: district ? String(district) : undefined,
    paymentMethod: String(paymentMethod || "Kredi Kartı"),
    status: "pending",
    items: Array.isArray(items) ? items : [],
    itemCount: Array.isArray(items) ? items.length : 1,
    subtotal: subTotal,
    tax,
    total: Number(total),
    couponCode: couponCode ? String(couponCode) : undefined,
    discountAmount: Number(discountAmount) || 0,
    shippingFee: Number(shippingFee) || 0,
    notes: notes ? String(notes) : undefined,
    invoiceNumber,
  }).returning();
  res.status(201).json({ orderId: id, message: "Sipariş oluşturuldu", estimatedDelivery: "2-4 İş Günü", order });
});

// ── POST /coupons/validate (public) ──────────────────────────────────────────
router.post("/coupons/validate", async (req, res): Promise<void> => {
  const { code, cartTotal } = req.body;
  if (!code) { res.status(400).json({ error: "Kupon kodu gerekli" }); return; }
  const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, String(code).toUpperCase())).limit(1);
  if (!coupon || !coupon.active) { res.status(404).json({ error: "Kupon kodu geçersiz veya aktif değil." }); return; }
  if (coupon.usageCount >= coupon.maxUsage) { res.status(409).json({ error: "Bu kupon maksimum kullanım sayısına ulaşmış." }); return; }
  const total = Number(cartTotal) || 0;
  if (coupon.minCartAmount && total < coupon.minCartAmount) {
    res.status(400).json({ error: `Bu kupon için minimum ${coupon.minCartAmount.toLocaleString("tr-TR")} ₺ sepet tutarı gerekli.` });
    return;
  }
  const discountAmt = coupon.type === "percent"
    ? Math.round(total * coupon.discount / 100)
    : Math.min(coupon.discount, total);
  await db.update(couponsTable).set({ usageCount: coupon.usageCount + 1 }).where(eq(couponsTable.id, coupon.id));
  res.json({ code: coupon.code, discount: coupon.discount, type: coupon.type, discountAmount: discountAmt, description: coupon.description });
});

// ── GET /settings (public — for storefront) ───────────────────────────────────
router.get("/settings", (_req, res): void => {
  res.json({
    announcements: storeSettings.announcements,
    freeShippingThreshold: storeSettings.freeShippingThreshold,
    storeName: storeSettings.storeName,
    tagline: storeSettings.tagline,
    workingHours: storeSettings.workingHours,
    phone: storeSettings.phone,
    email: storeSettings.email,
  });
});

// ── GET /admin/activity ───────────────────────────────────────────────────────
router.get("/admin/activity", async (_req, res): Promise<void> => {
  const now = new Date();
  const fmt = (d: Date) => d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });

  const dbRecentOrders = await db.select({ id: ordersTable.id, customerName: ordersTable.customerName, total: ordersTable.total, createdAt: ordersTable.createdAt }).from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(5);
  const recentOrders = dbRecentOrders.map(o => ({
    type: "order",
    icon: "🛒",
    color: "#3b82f6",
    title: `Yeni sipariş: ${o.id}`,
    detail: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`,
    time: fmt(o.createdAt instanceof Date ? o.createdAt : new Date(o.createdAt)),
    ago: "az önce",
  }));

  const lowStockProducts = await db.select({
    name: productsTable.name, stock: productsTable.stock, brand: productsTable.brand,
  }).from(productsTable).where(lte(productsTable.stock, 3)).orderBy(asc(productsTable.stock)).limit(3);

  const stockAlerts = lowStockProducts.map(p => ({
    type: "stock",
    icon: "⚠️",
    color: p.stock === 0 ? "#ef4444" : "#f59e0b",
    title: p.stock === 0 ? `Stok tükendi: ${p.brand}` : `Kritik stok: ${p.brand}`,
    detail: `${p.name} — ${p.stock} adet kaldı`,
    time: fmt(new Date(now.getTime() - Math.random() * 3600000)),
    ago: `${Math.round(Math.random() * 50 + 5)} dk önce`,
  }));

  const systemEvents = [
    { type: "system", icon: "✅", color: "#00ff41", title: "Sistem sağlık kontrolü", detail: "Tüm servisler aktif", time: fmt(new Date(now.getTime() - 600000)), ago: "10 dk önce" },
    { type: "coupon", icon: "🎟️", color: "#a78bfa", title: "Kupon kullanıldı: TEKDEN10", detail: "Ahmet Y. — %10 indirim uygulandı", time: fmt(new Date(now.getTime() - 1800000)), ago: "30 dk önce" },
    { type: "product", icon: "📦", color: "#00ff41", title: "Ürün güncellendi", detail: "Fiyat değişikliği — 3 ürün", time: fmt(new Date(now.getTime() - 3600000)), ago: "1 sa önce" },
    { type: "order", icon: "🚚", color: "#3b82f6", title: "Sipariş kargoya verildi", detail: `${dbRecentOrders.find((o: any) => true)?.id ?? "TGM-001891"} — MNG Kargo`, time: fmt(new Date(now.getTime() - 5400000)), ago: "1.5 sa önce" },
    { type: "system", icon: "🔄", color: "#ec4899", title: "Yedekleme tamamlandı", detail: "Veritabanı yedekleme başarılı", time: fmt(new Date(now.getTime() - 7200000)), ago: "2 sa önce" },
  ];

  const feed = [...recentOrders, ...stockAlerts, ...systemEvents]
    .sort(() => Math.random() - 0.3)
    .slice(0, 12);

  res.json({ feed, updatedAt: now.toISOString() });
});

// ── GET /order-tracking/:id (public) ─────────────────────────────────────────
router.get("/order-tracking/:id", async (req, res): Promise<void> => {
  const id = req.params.id.toUpperCase();
  const [order] = await db.select().from(ordersTable)
    .where(sql`upper(${ordersTable.id}) = ${id}`)
    .limit(1);
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı. Sipariş numaranızı kontrol edin." }); return; }
  res.json(buildOrderDetailFromDB(order));
});

// ── GET /admin/banners ────────────────────────────────────────────────────────
router.get("/admin/banners", async (req, res): Promise<void> => {
  const { type } = req.query as any;
  const rows = type
    ? await db.select().from(bannersTable).where(eq(bannersTable.bannerType, type)).orderBy(asc(bannersTable.sortOrder), desc(bannersTable.createdAt))
    : await db.select().from(bannersTable).orderBy(asc(bannersTable.sortOrder), desc(bannersTable.createdAt));
  res.json(rows);
});

// Seed default hero & campaign banners
async function seedBanners() {
  const existing = await db.select().from(bannersTable).limit(1);
  if (existing.length > 0) return;
  await db.insert(bannersTable).values([
    { bannerType: "hero", title: "GÜCÜNÜ HİSSET", subtitle: "RTX 4090 ile 4K'da limitlerini aş. Yeni nesil oyun deneyimi.", badge: "YENİ NESİL", badgeColor: "#00ff41", ctaText: "Ekran Kartlarını Gör", ctaHref: "/products?category=ekran-kartlari", accentColor: "#00ff41", active: true, sortOrder: 1 },
    { bannerType: "hero", title: "FİŞE TAK OYNA", subtitle: "Test edilmiş, dengeli, garantili hazır gaming sistemleri.", badge: "HAZIR SİSTEM", badgeColor: "#f97316", ctaText: "Sistemleri İncele", ctaHref: "/products?ready=true", accentColor: "#f97316", active: true, sortOrder: 2 },
    { bannerType: "campaign", title: "En İyi Kampanyalar", subtitle: "Tek Noktada", badge: "🏆", badgeColor: "#3b82f6", ctaText: "İncele", ctaHref: "/products?featured=true", accentColor: "#3b82f6", active: true, sortOrder: 1 },
    { bannerType: "campaign", title: "GeForce RTX 50 Serisi", subtitle: "Geleceğe Hazır Ol", badge: "🎮", badgeColor: "#00ff41", ctaText: "İncele", ctaHref: "/products?category=ekran-kartlari", accentColor: "#00ff41", active: true, sortOrder: 2 },
    { bannerType: "campaign", title: "Ryzen 9000 Serisi", subtitle: "Zen 5 Devrimde", badge: "⚡", badgeColor: "#f97316", ctaText: "İncele", ctaHref: "/products?category=islemciler", accentColor: "#f97316", active: true, sortOrder: 3 },
  ]);
}
seedBanners().catch(() => {});

// ── POST /admin/banners ───────────────────────────────────────────────────────
router.post("/admin/banners", async (req, res): Promise<void> => {
  const { bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder } = req.body;
  if (!title) { res.status(400).json({ error: "Başlık gerekli" }); return; }
  const [banner] = await db.insert(bannersTable).values({
    bannerType: bannerType ?? "hero", title, subtitle, badge, badgeColor: badgeColor ?? "#ff2200",
    ctaText, ctaHref, accentColor: accentColor ?? "#00ff41",
    active: active !== false, sortOrder: Number(sortOrder) || 0,
  }).returning();
  res.status(201).json(banner);
});

// ── PUT /admin/banners/:id ────────────────────────────────────────────────────
router.put("/admin/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder } = req.body;
  const [banner] = await db.update(bannersTable).set({ bannerType, title, subtitle, badge, badgeColor, ctaText, ctaHref, accentColor, active, sortOrder: Number(sortOrder) || 0 }).where(eq(bannersTable.id, id)).returning();
  if (!banner) { res.status(404).json({ error: "Not found" }); return; }
  res.json(banner);
});

// ── PATCH /admin/banners/:id/toggle ──────────────────────────────────────────
router.patch("/admin/banners/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(bannersTable).where(eq(bannersTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [updated] = await db.update(bannersTable).set({ active: !existing.active }).where(eq(bannersTable.id, id)).returning();
  res.json(updated);
});

// ── DELETE /admin/banners/:id ─────────────────────────────────────────────────
router.delete("/admin/banners/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const result = await db.delete(bannersTable).where(eq(bannersTable.id, id)).returning();
  if (!result.length) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

// ── GET /banners (public) ─────────────────────────────────────────────────────
router.get("/banners", async (_req, res): Promise<void> => {
  const banners = await db.select().from(bannersTable).where(eq(bannersTable.active, true)).orderBy(asc(bannersTable.sortOrder));
  res.json(banners);
});

// ── GET /coupons/public (public — active coupons for storefront) ──────────────
router.get("/coupons/public", async (_req, res): Promise<void> => {
  const rows = await db.select().from(couponsTable)
    .where(eq(couponsTable.active, true))
    .orderBy(asc(couponsTable.id))
    .limit(6);
  res.json(rows.map(c => ({
    id: c.id, code: c.code, discount: c.discount, type: c.type,
    description: c.description, usageCount: c.usageCount, maxUsage: c.maxUsage,
    minCartAmount: c.minCartAmount,
  })));
});

// ── REVIEWS ───────────────────────────────────────────────────────────────────

router.get("/admin/reviews", async (req, res): Promise<void> => {
  const { productId, status, rating } = req.query as any;
  const conditions: any[] = [];
  if (productId) conditions.push(eq(reviewsTable.productId, parseInt(productId)));
  if (status && status !== "all") conditions.push(eq(reviewsTable.status, status));
  if (rating && rating !== "all") conditions.push(eq(reviewsTable.rating, parseFloat(rating)));
  const rows = conditions.length > 0
    ? await db.select().from(reviewsTable).where(and(...conditions)).orderBy(desc(reviewsTable.createdAt)).limit(200)
    : await db.select().from(reviewsTable).orderBy(desc(reviewsTable.createdAt)).limit(200);
  // join product name
  const products = await db.select({ id: productsTable.id, name: productsTable.name }).from(productsTable);
  const productMap = Object.fromEntries(products.map(p => [p.id, p.name]));
  res.json(rows.map(r => ({ ...r, productName: productMap[r.productId] ?? "Bilinmiyor" })));
});

router.post("/admin/reviews", async (req, res): Promise<void> => {
  const { productId, reviewer, email, rating, title, body, verified, status, avatarColor } = req.body;
  if (!productId || !reviewer || !title) { res.status(400).json({ error: "Eksik alan" }); return; }
  const [row] = await db.insert(reviewsTable).values({
    productId: parseInt(productId), reviewer, email, rating: parseFloat(rating) || 5,
    title, body, verified: !!verified, status: status ?? "pending",
    avatarColor: avatarColor ?? "#00ff41",
  }).returning();
  // update product rating
  const allReviews = await db.select().from(reviewsTable).where(and(eq(reviewsTable.productId, row.productId), eq(reviewsTable.status, "approved")));
  if (allReviews.length > 0) {
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await db.update(productsTable).set({ rating: Math.round(avg * 10) / 10, reviewCount: allReviews.length }).where(eq(productsTable.id, row.productId));
  }
  res.status(201).json(row);
});

router.patch("/admin/reviews/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;
  const [row] = await db.update(reviewsTable).set({ status }).where(eq(reviewsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  // recalc product rating
  const approved = await db.select().from(reviewsTable).where(and(eq(reviewsTable.productId, row.productId), eq(reviewsTable.status, "approved")));
  if (approved.length > 0) {
    const avg = approved.reduce((s, r) => s + r.rating, 0) / approved.length;
    await db.update(productsTable).set({ rating: Math.round(avg * 10) / 10, reviewCount: approved.length }).where(eq(productsTable.id, row.productId));
  }
  res.json(row);
});

router.delete("/admin/reviews/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [deleted] = await db.delete(reviewsTable).where(eq(reviewsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

// Public: get reviews for a product
router.get("/reviews/:productId", async (req, res): Promise<void> => {
  const productId = parseInt(req.params.productId, 10);
  const rows = await db.select().from(reviewsTable)
    .where(and(eq(reviewsTable.productId, productId), eq(reviewsTable.status, "approved")))
    .orderBy(desc(reviewsTable.createdAt)).limit(50);
  res.json(rows);
});

// ── FLASH SALES ───────────────────────────────────────────────────────────────

async function seedFlashSales() {
  const existing = await db.select().from(flashSalesTable).limit(1);
  if (existing.length > 0) return;
  const featuredProducts = await db.select().from(productsTable).where(eq(productsTable.featured, true)).limit(3);
  for (const p of featuredProducts) {
    const starts = new Date();
    const ends = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await db.insert(flashSalesTable).values({
      productId: p.id, label: "FLASH FIRSAT", discountPercent: 15,
      durationHours: 24, targetStock: 100, soldCount: Math.floor(Math.random() * 50),
      active: true, startsAt: starts, endsAt: ends,
    });
  }
}
seedFlashSales().catch(() => {});

router.get("/admin/flash-sales", async (_req, res): Promise<void> => {
  const rows = await db.select().from(flashSalesTable).orderBy(desc(flashSalesTable.createdAt));
  const products = await db.select({ id: productsTable.id, name: productsTable.name, price: productsTable.price, imageUrl: productsTable.imageUrl }).from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

router.post("/admin/flash-sales", async (req, res): Promise<void> => {
  const { productId, label, discountPercent, durationHours, targetStock, active } = req.body;
  if (!productId) { res.status(400).json({ error: "productId gerekli" }); return; }
  const starts = new Date();
  const ends = new Date(Date.now() + (parseFloat(durationHours) || 24) * 60 * 60 * 1000);
  const [row] = await db.insert(flashSalesTable).values({
    productId: parseInt(productId), label: label ?? "FLASH FIRSAT",
    discountPercent: parseFloat(discountPercent) || 10,
    durationHours: parseFloat(durationHours) || 24,
    targetStock: parseInt(targetStock) || 100,
    soldCount: 0, active: active !== false, startsAt: starts, endsAt: ends,
  }).returning();
  res.status(201).json(row);
});

router.patch("/admin/flash-sales/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(flashSalesTable).where(eq(flashSalesTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(flashSalesTable).set({ active: !existing.active }).where(eq(flashSalesTable.id, id)).returning();
  res.json(row);
});

router.delete("/admin/flash-sales/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(flashSalesTable).where(eq(flashSalesTable.id, id));
  res.sendStatus(204);
});

// Public flash sales
router.get("/flash-sales", async (_req, res): Promise<void> => {
  const now = new Date();
  const rows = await db.select().from(flashSalesTable)
    .where(and(eq(flashSalesTable.active, true), lte(flashSalesTable.startsAt, now)))
    .orderBy(asc(flashSalesTable.endsAt)).limit(5);
  const products = await db.select().from(productsTable);
  const pm = Object.fromEntries(products.map(p => [p.id, p]));
  res.json(rows.map(r => ({ ...r, product: pm[r.productId] ?? null })));
});

// ── NEWSLETTER ────────────────────────────────────────────────────────────────

router.get("/admin/newsletter", async (req, res): Promise<void> => {
  const rows = await db.select().from(newsletterTable).orderBy(desc(newsletterTable.createdAt));
  res.json(rows);
});

router.delete("/admin/newsletter/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(newsletterTable).where(eq(newsletterTable.id, id));
  res.sendStatus(204);
});

router.patch("/admin/newsletter/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(newsletterTable).where(eq(newsletterTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(newsletterTable).set({ active: !existing.active }).where(eq(newsletterTable.id, id)).returning();
  res.json(row);
});

// Public subscribe
router.post("/newsletter/subscribe", async (req, res): Promise<void> => {
  const { email, source } = req.body;
  if (!email) { res.status(400).json({ error: "E-posta gerekli" }); return; }
  const existing = await db.select().from(newsletterTable).where(eq(newsletterTable.email, email.toLowerCase())).limit(1);
  if (existing.length > 0) { res.json({ ok: true, alreadySubscribed: true }); return; }
  await db.insert(newsletterTable).values({ email: email.toLowerCase(), source: source ?? "home", active: true });
  res.status(201).json({ ok: true });
});

// ── UPDATE banners route to include bannerType ────────────────────────────────

router.get("/banners/:type", async (req, res): Promise<void> => {
  const type = req.params.type;
  const rows = await db.select().from(bannersTable)
    .where(and(eq(bannersTable.active, true), eq(bannersTable.bannerType, type)))
    .orderBy(asc(bannersTable.sortOrder));
  res.json(rows);
});

export default router;
