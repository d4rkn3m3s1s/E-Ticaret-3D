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
function buildOrderDetail(order: typeof simOrders[0]) {
  const seed = order.id.split("-").pop()!;
  const rng = (n: number) => parseInt(seed, 10) % n;
  const count = order.items;
  const pool = [...orderItemPool]; const items = [];
  for (let i = 0; i < Math.min(count, pool.length); i++) {
    const idx = (rng(pool.length) + i) % pool.length;
    const item = pool.splice(idx, 1)[0];
    items.push({ ...item, qty: 1, subtotal: item.price });
  }
  const dist = (districts[order.city] ?? ["Merkez"])[rng((districts[order.city] ?? ["Merkez"]).length)];
  const address = `${dist} Mah. ${["Atatürk","Cumhuriyet","İstiklal","Gazi"][rng(4)]} Cad. No:${(rng(80) + 10)}`;
  const timeline = [
    { time: new Date(order.createdAt).toLocaleString("tr-TR"), event: "Sipariş Alındı", done: true, icon: "📦" },
    { time: new Date(new Date(order.createdAt).getTime() + 3_600_000).toLocaleString("tr-TR"), event: "Ödeme Onaylandı", done: ["processing","shipped","delivered"].includes(order.status), icon: "✅" },
    { time: new Date(new Date(order.createdAt).getTime() + 7_200_000).toLocaleString("tr-TR"), event: "Hazırlanıyor", done: ["processing","shipped","delivered"].includes(order.status), icon: "⚙️" },
    { time: new Date(new Date(order.createdAt).getTime() + 86_400_000).toLocaleString("tr-TR"), event: "Kargoya Verildi", done: ["shipped","delivered"].includes(order.status), icon: "🚚" },
    { time: new Date(new Date(order.createdAt).getTime() + 172_800_000).toLocaleString("tr-TR"), event: "Teslim Edildi", done: order.status === "delivered", icon: "🏠" },
  ];
  const trackingNumber = order.status !== "pending" && order.status !== "cancelled" ? `MNG${parseInt(seed, 10) + 4000000000}` : null;
  return { ...order, address, district: dist, phone: `0${["532","541","544","505","530"][rng(5)]} ${(parseInt(seed, 10) % 900 + 100)} ${(parseInt(seed, 10) % 90 + 10)}${(parseInt(seed, 10) % 9)}${(parseInt(seed, 10) % 9)}`, notes: rng(3) === 0 ? "Kapı zili çalışmıyor, lütfen arayın." : undefined, itemList: items, timeline, trackingNumber, invoiceNumber: `INV-2025-${parseInt(seed, 10) + 1000}`, subtotal: order.total * 0.833, tax: order.total * 0.167 };
}

router.get("/admin/orders/:id", (req, res): void => {
  const order = simOrders.find(o => o.id === req.params.id);
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı" }); return; }
  res.json(buildOrderDetail(order));
});

// ── GET /admin/notifications ──────────────────────────────────────────────────
router.get("/admin/notifications", async (_req, res): Promise<void> => {
  const [lowStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(lte(productsTable.stock, 3));
  const [outOfStock] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.stock, 0));
  const pending = simOrders.filter(o => o.status === "pending").length;
  const processing = simOrders.filter(o => o.status === "processing").length;
  const notifications = [];
  if (Number(outOfStock.count) > 0) notifications.push({ type: "error", title: "Tükenen Ürün", message: `${outOfStock.count} ürün stokta yok`, icon: "⚠️", tab: "stock" });
  if (Number(lowStock.count) > 0) notifications.push({ type: "warning", title: "Düşük Stok", message: `${lowStock.count} ürün kritik seviyede`, icon: "📦", tab: "stock" });
  if (pending > 0) notifications.push({ type: "info", title: "Bekleyen Sipariş", message: `${pending} sipariş onay bekliyor`, icon: "🛒", tab: "orders" });
  if (processing > 0) notifications.push({ type: "info", title: "Hazırlanan Sipariş", message: `${processing} sipariş hazırlanıyor`, icon: "⚙️", tab: "orders" });
  const recentOrders = simOrders.slice(0, 2).map(o => ({ type: "order", title: `Yeni Sipariş: ${o.id}`, message: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`, icon: "💳", tab: "orders" }));
  res.json({ notifications: [...notifications, ...recentOrders], unread: notifications.length });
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
router.get("/admin/export/orders", (_req, res): void => {
  const headers = ["Sipariş ID", "Müşteri Adı", "E-posta", "Şehir", "Ürün Sayısı", "Toplam (₺)", "Durum", "Ödeme", "Tarih"];
  const rows = simOrders.map(o => [o.id, `"${o.customerName}"`, o.customerEmail, o.city, o.items, o.total, o.status, o.paymentMethod, new Date(o.createdAt).toLocaleDateString("tr-TR")]);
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
router.post("/orders", (req, res): void => {
  const { customerName, customerEmail, customerPhone, city, address, paymentMethod, items, total, couponCode, discount } = req.body;
  if (!customerName || !customerEmail || !total) { res.status(400).json({ error: "Eksik sipariş bilgisi" }); return; }
  const id = `TG-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const order = {
    id,
    customerName: String(customerName),
    customerEmail: String(customerEmail),
    items: Array.isArray(items) ? items.length : 1,
    total: Number(total),
    status: "pending" as const,
    city: String(city || "Bilinmiyor"),
    paymentMethod: String(paymentMethod || "Kredi Kartı"),
    createdAt: new Date().toISOString(),
  };
  simOrders.unshift(order);
  res.status(201).json({ orderId: id, message: "Sipariş oluşturuldu", estimatedDelivery: "2-4 İş Günü" });
});

// ── POST /coupons/validate (public) ──────────────────────────────────────────
router.post("/coupons/validate", (req, res): void => {
  const { code, cartTotal } = req.body;
  if (!code) { res.status(400).json({ error: "Kupon kodu gerekli" }); return; }
  const coupon = coupons.find(c => c.code === String(code).toUpperCase() && c.active);
  if (!coupon) { res.status(404).json({ error: "Kupon kodu geçersiz veya aktif değil." }); return; }
  if (coupon.usageCount >= coupon.maxUsage) { res.status(409).json({ error: "Bu kupon maksimum kullanım sayısına ulaşmış." }); return; }
  const total = Number(cartTotal) || 0;
  const discountAmount = coupon.type === "percent"
    ? Math.round(total * coupon.discount / 100)
    : Math.min(coupon.discount, total);
  coupon.usageCount++;
  res.json({ code: coupon.code, discount: coupon.discount, type: coupon.type, discountAmount, description: coupon.description });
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

  const recentOrders = simOrders.slice(0, 5).map(o => ({
    type: "order",
    icon: "🛒",
    color: "#3b82f6",
    title: `Yeni sipariş: ${o.id}`,
    detail: `${o.customerName} — ${o.total.toLocaleString("tr-TR")} ₺`,
    time: fmt(new Date(o.createdAt)),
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
    { type: "order", icon: "🚚", color: "#3b82f6", title: "Sipariş kargoya verildi", detail: `${simOrders.find(o => o.status === "shipped")?.id ?? "TGM-001891"} — MNG Kargo`, time: fmt(new Date(now.getTime() - 5400000)), ago: "1.5 sa önce" },
    { type: "system", icon: "🔄", color: "#ec4899", title: "Yedekleme tamamlandı", detail: "Veritabanı yedekleme başarılı", time: fmt(new Date(now.getTime() - 7200000)), ago: "2 sa önce" },
  ];

  const feed = [...recentOrders, ...stockAlerts, ...systemEvents]
    .sort(() => Math.random() - 0.3)
    .slice(0, 12);

  res.json({ feed, updatedAt: now.toISOString() });
});

// ── GET /order-tracking/:id (public) ─────────────────────────────────────────
router.get("/order-tracking/:id", (req, res): void => {
  const order = simOrders.find(o => o.id.toLowerCase() === req.params.id.toLowerCase());
  if (!order) { res.status(404).json({ error: "Sipariş bulunamadı. Sipariş numaranızı kontrol edin." }); return; }
  res.json(buildOrderDetail(order));
});

export { simOrders };
export default router;
