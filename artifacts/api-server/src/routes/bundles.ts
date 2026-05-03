import { Router, type IRouter } from "express";
import { eq, desc, asc, and } from "drizzle-orm";
import { db, bundleDealsTable, productsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

// ── Seed default bundles ──────────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: bundleDealsTable.id }).from(bundleDealsTable).limit(1);
    if (existing.length === 0) {
      const gpuProducts = await db.select({ id: productsTable.id }).from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(eq(categoriesTable.slug, "gpu")).limit(2);
      const cpuProducts = await db.select({ id: productsTable.id }).from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(eq(categoriesTable.slug, "cpu")).limit(2);

      if (gpuProducts.length >= 1 && cpuProducts.length >= 1) {
        const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await db.insert(bundleDealsTable).values([
          {
            title: "Ultimate Gaming Bundle",
            description: "RTX 4080 + i9-14900K + 32GB DDR5 — hazır sistem performansı, ayrı ayrı esnekliği",
            badge: "BUNDLE DEAL",
            productIds: JSON.stringify(gpuProducts.slice(0, 1).map(p => p.id).concat(cpuProducts.slice(0, 1).map(p => p.id))),
            discountPercent: 8,
            discountAmount: 0,
            discountType: "percent",
            accentColor: "#00ff41",
            active: true,
            sortOrder: 1,
            endsAt: futureDate,
          },
          {
            title: "Starter Pack",
            description: "İlk kez bilgisayar kuruyorsun? Uzmanlarımızın seçtiği başlangıç paketi.",
            badge: "YENİ BAŞLAYAN",
            productIds: JSON.stringify(cpuProducts.slice(0, 2).map(p => p.id)),
            discountPercent: 5,
            discountAmount: 0,
            discountType: "percent",
            accentColor: "#3b82f6",
            active: true,
            sortOrder: 2,
            endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          },
        ]);
      }
    }
  } catch (e) {
    console.error("Bundle seed error:", e);
  }
})();

// Helper: enrich bundle with product details
async function enrichBundle(bundle: any) {
  let ids: number[] = [];
  try { ids = Array.isArray(bundle.productIds) ? bundle.productIds : JSON.parse(bundle.productIds || "[]"); } catch { ids = []; }

  if (ids.length === 0) return { ...bundle, products: [], totalOriginalPrice: 0, totalBundlePrice: 0, savings: 0 };

  const products = await db.select({
    id: productsTable.id, name: productsTable.name, price: productsTable.price,
    originalPrice: productsTable.originalPrice, imageUrl: productsTable.imageUrl,
    brand: productsTable.brand, rating: productsTable.rating,
    categoryName: categoriesTable.name,
  }).from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

  const bundleProducts = ids.map((id: number) => products.find(p => p.id === id)).filter(Boolean);
  const totalOriginalPrice = bundleProducts.reduce((s: number, p: any) => s + (p.originalPrice || p.price), 0);
  const totalPrice = bundleProducts.reduce((s: number, p: any) => s + p.price, 0);

  let totalBundlePrice = totalPrice;
  if (bundle.discountType === "percent") {
    totalBundlePrice = totalPrice * (1 - (bundle.discountPercent || 0) / 100);
  } else {
    totalBundlePrice = Math.max(0, totalPrice - (bundle.discountAmount || 0));
  }

  const savings = totalOriginalPrice - totalBundlePrice;

  return {
    ...bundle,
    products: bundleProducts,
    totalOriginalPrice: Math.round(totalOriginalPrice),
    totalPrice: Math.round(totalPrice),
    totalBundlePrice: Math.round(totalBundlePrice),
    savings: Math.round(savings),
    savingsPercent: totalOriginalPrice > 0 ? Math.round((savings / totalOriginalPrice) * 100) : 0,
  };
}

// ── GET /bundles (public) ─────────────────────────────────────────────────────
router.get("/bundles", async (_req, res): Promise<void> => {
  try {
    const rows = await db.select().from(bundleDealsTable)
      .where(eq(bundleDealsTable.active, true))
      .orderBy(asc(bundleDealsTable.sortOrder));

    const enriched = await Promise.all(rows.map(enrichBundle));
    res.json(enriched);
  } catch (e) {
    console.error("Bundle fetch error:", e);
    res.json([]);
  }
});

// ── GET /admin/bundles ────────────────────────────────────────────────────────
router.get("/admin/bundles", async (_req, res): Promise<void> => {
  const rows = await db.select().from(bundleDealsTable).orderBy(asc(bundleDealsTable.sortOrder));
  const enriched = await Promise.all(rows.map(enrichBundle));
  res.json(enriched);
});

// ── POST /admin/bundles ───────────────────────────────────────────────────────
router.post("/admin/bundles", async (req, res): Promise<void> => {
  const { title, description, badge, productIds, discountPercent, discountAmount, discountType, imageUrl, accentColor, active, sortOrder, startsAt, endsAt } = req.body;
  if (!title) { res.status(400).json({ error: "Başlık gerekli" }); return; }
  const ids = Array.isArray(productIds) ? productIds : [];
  const [row] = await db.insert(bundleDealsTable).values({
    title,
    description: description ?? "",
    badge: badge ?? "BUNDLE",
    productIds: JSON.stringify(ids),
    discountPercent: parseFloat(discountPercent) || 0,
    discountAmount: parseFloat(discountAmount) || 0,
    discountType: discountType ?? "percent",
    imageUrl: imageUrl ?? null,
    accentColor: accentColor ?? "#00ff41",
    active: active !== false,
    sortOrder: Number(sortOrder) || 0,
    startsAt: startsAt ? new Date(startsAt) : null,
    endsAt: endsAt ? new Date(endsAt) : null,
  }).returning();

  const enriched = await enrichBundle(row);
  res.status(201).json(enriched);
});

// ── PUT /admin/bundles/:id ────────────────────────────────────────────────────
router.put("/admin/bundles/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { title, description, badge, productIds, discountPercent, discountAmount, discountType, imageUrl, accentColor, active, sortOrder, endsAt } = req.body;
  const ids = Array.isArray(productIds) ? productIds : [];
  const [row] = await db.update(bundleDealsTable).set({
    title, description, badge,
    productIds: JSON.stringify(ids),
    discountPercent: parseFloat(discountPercent) || 0,
    discountAmount: parseFloat(discountAmount) || 0,
    discountType: discountType ?? "percent",
    imageUrl: imageUrl ?? null,
    accentColor: accentColor ?? "#00ff41",
    active: active !== false,
    sortOrder: Number(sortOrder) || 0,
    endsAt: endsAt ? new Date(endsAt) : null,
  }).where(eq(bundleDealsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  const enriched = await enrichBundle(row);
  res.json(enriched);
});

// ── PATCH /admin/bundles/:id/toggle ──────────────────────────────────────────
router.patch("/admin/bundles/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(bundleDealsTable).where(eq(bundleDealsTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(bundleDealsTable).set({ active: !existing.active }).where(eq(bundleDealsTable.id, id)).returning();
  res.json(row);
});

// ── DELETE /admin/bundles/:id ─────────────────────────────────────────────────
router.delete("/admin/bundles/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(bundleDealsTable).where(eq(bundleDealsTable.id, id));
  res.sendStatus(204);
});

export default router;
