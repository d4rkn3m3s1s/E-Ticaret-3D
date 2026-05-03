import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, discountRulesTable } from "@workspace/db";

const router = Router();

// ── Seed discount rules ────────────────────────────────────────────────────────
(async () => {
  try {
    const ex = await db.select({ id: discountRulesTable.id }).from(discountRulesTable).limit(1);
    if (ex.length === 0) {
      await db.insert(discountRulesTable).values([
        { name: "500₺ ve üzeri ücretsiz kargo", type: "free_shipping", triggerValue: 500, discountValue: 0, discountType: "fixed", priority: 1, active: true, description: "500₺ ve üzeri siparişlerde kargo bedava." },
        { name: "%5 Bundle İndirimi (2+ ürün)", type: "buy_x_get_y", triggerValue: 2, discountValue: 5, discountType: "percent", priority: 2, active: true, description: "2 veya daha fazla ürün alırken %5 ekstra indirim." },
        { name: "1000₺ üzeri %3 indirim", type: "min_order", triggerValue: 1000, discountValue: 3, discountType: "percent", priority: 3, active: true, description: "Sepet toplamı 1000₺ üzerinde olduğunda %3 indirim." },
        { name: "5000₺ üzeri %5 indirim", type: "min_order", triggerValue: 5000, discountValue: 5, discountType: "percent", priority: 4, active: true, description: "Sepet toplamı 5000₺ üzerinde olduğunda %5 indirim." },
        { name: "10000₺ üzeri %8 indirim", type: "min_order", triggerValue: 10000, discountValue: 8, discountType: "percent", priority: 5, active: false, description: "Büyük alışverişlerde ekstra indirim." },
      ] as any[]);
    }
  } catch {}
})();

// ── GET /admin/discount-rules ──────────────────────────────────────────────────
router.get("/admin/discount-rules", async (_req, res): Promise<void> => {
  const rules = await db.select().from(discountRulesTable).orderBy(discountRulesTable.priority);
  res.json(rules);
});

// ── POST /admin/discount-rules ─────────────────────────────────────────────────
router.post("/admin/discount-rules", async (req, res): Promise<void> => {
  const { name, type, triggerValue, discountValue, discountType, priority, active, description } = req.body;
  const [rule] = await db.insert(discountRulesTable).values({ name, type, triggerValue: parseFloat(triggerValue), discountValue: parseFloat(discountValue), discountType, priority: parseInt(priority) || 0, active: !!active, description }).returning();
  res.json(rule);
});

// ── PATCH /admin/discount-rules/:id ───────────────────────────────────────────
router.patch("/admin/discount-rules/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const { name, type, triggerValue, discountValue, discountType, priority, active, description } = req.body;
  await db.update(discountRulesTable).set({ name, type, triggerValue: parseFloat(triggerValue), discountValue: parseFloat(discountValue), discountType, priority: parseInt(priority), active, description }).where(eq(discountRulesTable.id, id));
  res.json({ ok: true });
});

// ── DELETE /admin/discount-rules/:id ──────────────────────────────────────────
router.delete("/admin/discount-rules/:id", async (req, res): Promise<void> => {
  await db.delete(discountRulesTable).where(eq(discountRulesTable.id, parseInt(req.params.id)));
  res.status(204).end();
});

// ── Public: GET /discount-rules ────────────────────────────────────────────────
router.get("/discount-rules", async (_req, res): Promise<void> => {
  const rules = await db.select().from(discountRulesTable).where(eq(discountRulesTable.active, true)).orderBy(discountRulesTable.priority);
  res.json(rules);
});

export default router;
