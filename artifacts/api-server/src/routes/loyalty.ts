import { Router } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, loyaltyTable, loyaltyTransactionsTable } from "@workspace/db";

const router = Router();

function getTier(points: number): string {
  if (points >= 10000) return "platinum";
  if (points >= 5000) return "gold";
  if (points >= 1000) return "silver";
  return "bronze";
}

// ── Seed demo data ─────────────────────────────────────────────────────────────
(async () => {
  try {
    const existing = await db.select({ id: loyaltyTable.id }).from(loyaltyTable).limit(1);
    if (existing.length === 0) {
      const demoUsers = [
        { email: "ahmet@email.com", name: "Ahmet Yılmaz", totalPoints: 8450, usedPoints: 500, totalSpent: 84500, ordersCount: 5 },
        { email: "elif@email.com", name: "Elif Kaya", totalPoints: 2800, usedPoints: 0, totalSpent: 28000, ordersCount: 2 },
        { email: "mehmet@email.com", name: "Mehmet Demir", totalPoints: 12400, usedPoints: 2000, totalSpent: 142000, ordersCount: 8 },
        { email: "zeynep@email.com", name: "Zeynep Çelik", totalPoints: 650, usedPoints: 0, totalSpent: 6500, ordersCount: 1 },
        { email: "can@email.com", name: "Can Arslan", totalPoints: 5200, usedPoints: 200, totalSpent: 54000, ordersCount: 3 },
      ];
      for (const u of demoUsers) {
        const tier = getTier(u.totalPoints - u.usedPoints);
        const [ins] = await db.insert(loyaltyTable).values({ ...u, tier }).returning();
        await db.insert(loyaltyTransactionsTable).values([
          { loyaltyId: ins.id, type: "earn", points: u.totalPoints, description: "Alışveriş puanları", orderId: "TGM-DEMO" },
          ...(u.usedPoints > 0 ? [{ loyaltyId: ins.id, type: "redeem", points: -u.usedPoints, description: "Puan kullanımı" }] : []),
        ] as any[]);
      }
    }
  } catch {}
})();

// ── GET /admin/loyalty ─────────────────────────────────────────────────────────
router.get("/admin/loyalty", async (_req, res): Promise<void> => {
  const members = await db.select().from(loyaltyTable).orderBy(desc(loyaltyTable.totalPoints));
  const [stats] = await db.select({
    totalMembers: sql<number>`count(*)`,
    totalPoints: sql<number>`sum(${loyaltyTable.totalPoints})`,
    avgPoints: sql<number>`avg(${loyaltyTable.totalPoints})`,
  }).from(loyaltyTable);
  res.json({ members, stats });
});

// ── GET /admin/loyalty/:id/transactions ────────────────────────────────────────
router.get("/admin/loyalty/:id/transactions", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const txs = await db.select().from(loyaltyTransactionsTable)
    .where(eq(loyaltyTransactionsTable.loyaltyId, id))
    .orderBy(desc(loyaltyTransactionsTable.createdAt));
  res.json(txs);
});

// ── POST /admin/loyalty/add-points ─────────────────────────────────────────────
router.post("/admin/loyalty/add-points", async (req, res): Promise<void> => {
  const { email, points, description } = req.body;
  let member = await db.select().from(loyaltyTable).where(eq(loyaltyTable.email, email)).then(r => r[0]);
  if (!member) {
    [member] = await db.insert(loyaltyTable).values({ email, name: email.split("@")[0], totalPoints: 0, usedPoints: 0, tier: "bronze" }).returning();
  }
  const newTotal = member.totalPoints + parseInt(points);
  const tier = getTier(newTotal - member.usedPoints);
  await db.update(loyaltyTable).set({ totalPoints: newTotal, tier, updatedAt: new Date() }).where(eq(loyaltyTable.id, member.id));
  await db.insert(loyaltyTransactionsTable).values({ loyaltyId: member.id, type: "earn", points: parseInt(points), description: description || "Manuel puan ekleme" });
  res.json({ ok: true });
});

// ── PATCH /admin/loyalty/:id ───────────────────────────────────────────────────
router.patch("/admin/loyalty/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const { active } = req.body;
  await db.update(loyaltyTable).set({ active, updatedAt: new Date() }).where(eq(loyaltyTable.id, id));
  res.json({ ok: true });
});

// ── DELETE /admin/loyalty/:id ──────────────────────────────────────────────────
router.delete("/admin/loyalty/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  await db.delete(loyaltyTable).where(eq(loyaltyTable.id, id));
  res.status(204).end();
});

// ── Public: GET /loyalty/check/:email ──────────────────────────────────────────
router.get("/loyalty/check/:email", async (req, res): Promise<void> => {
  const member = await db.select().from(loyaltyTable).where(eq(loyaltyTable.email, req.params.email)).then(r => r[0] ?? null);
  res.json(member);
});

export default router;
