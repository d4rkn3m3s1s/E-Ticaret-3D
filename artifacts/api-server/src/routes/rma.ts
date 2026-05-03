import { Router } from "express";
import { eq, desc } from "drizzle-orm";
import { db, rmaRequestsTable } from "@workspace/db";

const router = Router();

function genRmaCode() {
  return "RMA-" + Date.now().toString().slice(-6) + "-" + Math.random().toString(36).slice(2, 5).toUpperCase();
}

// ── Seed demo RMA ──────────────────────────────────────────────────────────────
(async () => {
  try {
    const ex = await db.select({ id: rmaRequestsTable.id }).from(rmaRequestsTable).limit(1);
    if (ex.length === 0) {
      await db.insert(rmaRequestsTable).values([
        { rmaCode: "RMA-119234-A1B", orderId: "TGM-001891", customerName: "Elif Kaya", email: "elif@email.com", phone: "0544 333 44 55", productName: "ASUS ROG STRIX Z790-E", reason: "defective", description: "USB portları çalışmıyor.", status: "approved", resolution: "replacement", adminNote: "Kargo etiketi gönderildi." },
        { rmaCode: "RMA-119235-C3D", orderId: "TGM-001890", customerName: "Mehmet Demir", email: "mehmet@email.com", productName: "Corsair DDR5 32GB Kit", reason: "wrong_item", description: "Yanlış kapasite gönderildi.", status: "received", resolution: "refund" },
        { rmaCode: "RMA-119236-E5F", orderId: "TGM-001889", customerName: "Zeynep Çelik", email: "zeynep@email.com", productName: "Noctua NH-D15", reason: "changed_mind", description: "Kasaya sığmıyor.", status: "pending" },
      ] as any[]);
    }
  } catch {}
})();

// ── GET /admin/rma ─────────────────────────────────────────────────────────────
router.get("/admin/rma", async (_req, res): Promise<void> => {
  const requests = await db.select().from(rmaRequestsTable).orderBy(desc(rmaRequestsTable.createdAt));
  res.json(requests);
});

// ── PATCH /admin/rma/:id ───────────────────────────────────────────────────────
router.patch("/admin/rma/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id);
  const { status, resolution, adminNote } = req.body;
  await db.update(rmaRequestsTable).set({ status, resolution, adminNote, updatedAt: new Date() }).where(eq(rmaRequestsTable.id, id));
  res.json({ ok: true });
});

// ── DELETE /admin/rma/:id ──────────────────────────────────────────────────────
router.delete("/admin/rma/:id", async (req, res): Promise<void> => {
  await db.delete(rmaRequestsTable).where(eq(rmaRequestsTable.id, parseInt(req.params.id)));
  res.status(204).end();
});

// ── Public: POST /rma ──────────────────────────────────────────────────────────
router.post("/rma", async (req, res): Promise<void> => {
  const { orderId, customerName, email, phone, productName, reason, description } = req.body;
  if (!orderId || !customerName || !email || !productName || !reason) {
    res.status(400).json({ error: "Zorunlu alanlar eksik" }); return;
  }
  const rmaCode = genRmaCode();
  const [rma] = await db.insert(rmaRequestsTable).values({ rmaCode, orderId, customerName, email, phone, productName, reason, description, status: "pending" }).returning();
  res.json({ rmaCode: rma.rmaCode, id: rma.id });
});

// ── Public: GET /rma/track/:code ──────────────────────────────────────────────
router.get("/rma/track/:code", async (req, res): Promise<void> => {
  const rma = await db.select().from(rmaRequestsTable).where(eq(rmaRequestsTable.rmaCode, req.params.code)).then(r => r[0] ?? null);
  if (!rma) { res.status(404).json({ error: "RMA bulunamadı" }); return; }
  res.json(rma);
});

export default router;
