import { Router, type IRouter } from "express";
import { eq, asc, desc, and, lte, gte, or, isNull } from "drizzle-orm";
import { db, announcementsTable, siteSettingsTable } from "@workspace/db";

const router: IRouter = Router();

// ── Seed default announcements ──────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: announcementsTable.id }).from(announcementsTable).limit(1);
    if (existing.length === 0) {
      await db.insert(announcementsTable).values([
        { message: "⚡ RTX 4090'da %10 indirim — bugün sona eriyor!", link: "/products?category=gpu", linkText: "İncele", color: "#00ff41", bgColor: "rgba(0,255,65,0.08)", icon: "⚡", active: true, sortOrder: 1 },
        { message: "🚀 500₺ üzeri alışverişlerde ÜCRETSİZ KARGO", link: "/products", linkText: "Alışverişe Başla", color: "#f59e0b", bgColor: "rgba(245,158,11,0.08)", icon: "🚀", active: true, sortOrder: 2 },
        { message: "🔥 Ryzen 7 7800X3D STOKTA — Türkiye'nin en hızlı oyuncu işlemcisi", link: "/products?category=cpu", linkText: "Sipariş Ver", color: "#ef4444", bgColor: "rgba(239,68,68,0.06)", icon: "🔥", active: true, sortOrder: 3 },
        { message: "🎮 Hazır Gaming Sistemlerde 12 aya kadar 0 faiz taksit", link: "/products?category=hazir-sistem", linkText: "Keşfet", color: "#3b82f6", bgColor: "rgba(59,130,246,0.08)", icon: "🎮", active: true, sortOrder: 4 },
        { message: "⭐ 10.000+ mutlu müşteri — Türkiye'nin #1 gaming mağazası", link: null, linkText: null, color: "#a78bfa", bgColor: "rgba(167,139,250,0.06)", icon: "⭐", active: true, sortOrder: 5 },
      ]);
    }
  } catch {}
})();

// ── Seed default site settings ───────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: siteSettingsTable.id }).from(siteSettingsTable).limit(1);
    if (existing.length === 0) {
      await db.insert(siteSettingsTable).values([
        { key: "store_name", value: "Tekden Gaming", label: "Mağaza Adı", category: "general" },
        { key: "tagline", value: "Türkiye'nin En Hızlı Gaming Mağazası", label: "Slogan", category: "general" },
        { key: "free_shipping_threshold", value: "500", label: "Ücretsiz Kargo Limiti (₺)", category: "shipping" },
        { key: "tax_rate", value: "20", label: "KDV Oranı (%)", category: "finance" },
        { key: "phone", value: "+90 212 000 00 00", label: "Telefon", category: "contact" },
        { key: "email", value: "info@tekdengaming.com", label: "E-posta", category: "contact" },
        { key: "address", value: "Maslak Mah. Büyükdere Cad. No:255, Sarıyer / İstanbul", label: "Adres", category: "contact" },
        { key: "working_hours", value: "Pzt–Cmt 09:00–21:00", label: "Çalışma Saatleri", category: "general" },
        { key: "maintenance_mode", value: "false", label: "Bakım Modu", category: "system" },
        { key: "order_email_notify", value: "true", label: "Sipariş E-posta Bildirimi", category: "system" },
        { key: "low_stock_alert_threshold", value: "5", label: "Düşük Stok Uyarı Eşiği", category: "inventory" },
        { key: "instagram", value: "tekdengaming", label: "Instagram", category: "social" },
        { key: "twitter", value: "tekdengaming", label: "Twitter/X", category: "social" },
        { key: "youtube", value: "TekdenGaming", label: "YouTube", category: "social" },
        { key: "facebook", value: "tekdengaming", label: "Facebook", category: "social" },
        { key: "discord", value: "tekdengaming", label: "Discord Davet", category: "social" },
        { key: "announcement_speed", value: "30", label: "Duyuru Kaydırma Hızı (sn)", category: "ui" },
        { key: "hero_auto_play", value: "true", label: "Hero Otomatik Geçiş", category: "ui" },
        { key: "hero_interval", value: "5000", label: "Hero Geçiş Süresi (ms)", category: "ui" },
        { key: "show_price_history", value: "true", label: "Fiyat Geçmişini Göster", category: "ui" },
        { key: "show_view_count", value: "true", label: "Görüntülenme Sayısını Göster", category: "ui" },
        { key: "max_wishlist_items", value: "50", label: "Maksimum İstek Listesi Ürünü", category: "ui" },
      ]);
    }
  } catch {}
})();

// ── GET /announcements (public) ───────────────────────────────────────────────
router.get("/announcements", async (_req, res): Promise<void> => {
  try {
    const now = new Date();
    const rows = await db.select().from(announcementsTable)
      .where(and(
        eq(announcementsTable.active, true),
      ))
      .orderBy(asc(announcementsTable.sortOrder));
    res.json(rows);
  } catch {
    res.json([]);
  }
});

// ── GET /admin/announcements ──────────────────────────────────────────────────
router.get("/admin/announcements", async (_req, res): Promise<void> => {
  const rows = await db.select().from(announcementsTable).orderBy(asc(announcementsTable.sortOrder));
  res.json(rows);
});

// ── POST /admin/announcements ─────────────────────────────────────────────────
router.post("/admin/announcements", async (req, res): Promise<void> => {
  const { message, link, linkText, color, bgColor, icon, active, sortOrder } = req.body;
  if (!message) { res.status(400).json({ error: "Mesaj gerekli" }); return; }
  const [row] = await db.insert(announcementsTable).values({
    message,
    link: link || null,
    linkText: linkText || null,
    color: color ?? "#00ff41",
    bgColor: bgColor ?? "rgba(0,255,65,0.08)",
    icon: icon ?? "🎮",
    active: active !== false,
    sortOrder: Number(sortOrder) || 0,
  }).returning();
  res.status(201).json(row);
});

// ── PUT /admin/announcements/:id ──────────────────────────────────────────────
router.put("/admin/announcements/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { message, link, linkText, color, bgColor, icon, active, sortOrder } = req.body;
  const [row] = await db.update(announcementsTable)
    .set({ message, link: link || null, linkText: linkText || null, color, bgColor, icon, active, sortOrder: Number(sortOrder) || 0 })
    .where(eq(announcementsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

// ── PATCH /admin/announcements/:id/toggle ─────────────────────────────────────
router.patch("/admin/announcements/:id/toggle", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const [existing] = await db.select().from(announcementsTable).where(eq(announcementsTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Not found" }); return; }
  const [row] = await db.update(announcementsTable).set({ active: !existing.active }).where(eq(announcementsTable.id, id)).returning();
  res.json(row);
});

// ── DELETE /admin/announcements/:id ──────────────────────────────────────────
router.delete("/admin/announcements/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  res.sendStatus(204);
});

// ── GET /admin/site-settings ──────────────────────────────────────────────────
router.get("/admin/site-settings", async (_req, res): Promise<void> => {
  const rows = await db.select().from(siteSettingsTable).orderBy(asc(siteSettingsTable.category), asc(siteSettingsTable.key));
  res.json(rows);
});

// ── PUT /admin/site-settings ──────────────────────────────────────────────────
router.put("/admin/site-settings", async (req, res): Promise<void> => {
  const updates: Record<string, string> = req.body;
  const results: any[] = [];
  for (const [key, value] of Object.entries(updates)) {
    const [existing] = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key)).limit(1);
    if (existing) {
      const [updated] = await db.update(siteSettingsTable)
        .set({ value: String(value), updatedAt: new Date() })
        .where(eq(siteSettingsTable.key, key)).returning();
      results.push(updated);
    } else {
      const [inserted] = await db.insert(siteSettingsTable).values({ key, value: String(value), label: key }).returning();
      results.push(inserted);
    }
  }
  res.json(results);
});

// ── GET /site-settings (public) ───────────────────────────────────────────────
router.get("/site-settings", async (_req, res): Promise<void> => {
  const rows = await db.select().from(siteSettingsTable);
  const settings: Record<string, string> = {};
  for (const row of rows) settings[row.key] = row.value;
  res.json(settings);
});

export default router;
