import { Router } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, chatSessionsTable, chatMessagesTable } from "@workspace/db";

const router = Router();

function genKey() { return "cs_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8); }

// ── Seed demo chat ─────────────────────────────────────────────────────────────
(async () => {
  try {
    const ex = await db.select({ id: chatSessionsTable.id }).from(chatSessionsTable).limit(1);
    if (ex.length === 0) {
      const [s] = await db.insert(chatSessionsTable).values({ sessionKey: genKey(), visitorName: "Ahmet Y.", email: "ahmet@email.com", status: "open", page: "/products" }).returning();
      await db.insert(chatMessagesTable).values([
        { sessionId: String(s.id), sender: "visitor", message: "Merhaba, RTX 4090 stokta var mı?", read: true },
        { sessionId: String(s.id), sender: "admin", message: "Merhaba! Evet, RTX 4090 şu an stokta mevcut. Yardımcı olabilir miyim?", read: true },
        { sessionId: String(s.id), sender: "visitor", message: "Fiyatı ne kadar?", read: false },
      ] as any[]);
    }
  } catch {}
})();

// ── GET /admin/chat/sessions ───────────────────────────────────────────────────
router.get("/admin/chat/sessions", async (_req, res): Promise<void> => {
  const sessions = await db.select().from(chatSessionsTable).orderBy(desc(chatSessionsTable.updatedAt));
  const withCounts = await Promise.all(sessions.map(async s => {
    const [cnt] = await db.select({ unread: sql<number>`count(*)` }).from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, String(s.id)));
    const [last] = await db.select().from(chatMessagesTable)
      .where(eq(chatMessagesTable.sessionId, String(s.id)))
      .orderBy(desc(chatMessagesTable.createdAt)).limit(1);
    return { ...s, unreadCount: Number(cnt?.unread ?? 0), lastMessage: last?.message ?? "" };
  }));
  res.json(withCounts);
});

// ── GET /admin/chat/:id/messages ───────────────────────────────────────────────
router.get("/admin/chat/:id/messages", async (req, res): Promise<void> => {
  const messages = await db.select().from(chatMessagesTable)
    .where(eq(chatMessagesTable.sessionId, req.params.id))
    .orderBy(chatMessagesTable.createdAt);
  await db.update(chatMessagesTable).set({ read: true })
    .where(eq(chatMessagesTable.sessionId, req.params.id));
  res.json(messages);
});

// ── POST /admin/chat/:id/reply ─────────────────────────────────────────────────
router.post("/admin/chat/:id/reply", async (req, res): Promise<void> => {
  const { message } = req.body;
  const [msg] = await db.insert(chatMessagesTable).values({ sessionId: req.params.id, sender: "admin", message, read: true }).returning();
  await db.update(chatSessionsTable).set({ updatedAt: new Date(), status: "open" }).where(eq(chatSessionsTable.id, parseInt(req.params.id)));
  res.json(msg);
});

// ── PATCH /admin/chat/:id ──────────────────────────────────────────────────────
router.patch("/admin/chat/:id", async (req, res): Promise<void> => {
  const { status, resolved } = req.body;
  await db.update(chatSessionsTable).set({ status, resolved, updatedAt: new Date() }).where(eq(chatSessionsTable.id, parseInt(req.params.id)));
  res.json({ ok: true });
});

// ── DELETE /admin/chat/:id ─────────────────────────────────────────────────────
router.delete("/admin/chat/:id", async (req, res): Promise<void> => {
  await db.delete(chatSessionsTable).where(eq(chatSessionsTable.id, parseInt(req.params.id)));
  res.status(204).end();
});

// ── Public: POST /chat/start ───────────────────────────────────────────────────
router.post("/chat/start", async (req, res): Promise<void> => {
  const { name, email, page } = req.body;
  const sessionKey = genKey();
  const [session] = await db.insert(chatSessionsTable).values({ sessionKey, visitorName: name || "Ziyaretçi", email, page, status: "waiting" }).returning();
  await db.insert(chatMessagesTable).values({ sessionId: String(session.id), sender: "admin", message: "Merhaba! Tekden Gaming'e hoş geldiniz. Size nasıl yardımcı olabilirim?", read: false });
  res.json({ sessionId: session.id, sessionKey });
});

// ── Public: POST /chat/:id/message ────────────────────────────────────────────
router.post("/chat/:id/message", async (req, res): Promise<void> => {
  const { message } = req.body;
  const [msg] = await db.insert(chatMessagesTable).values({ sessionId: req.params.id, sender: "visitor", message, read: false }).returning();
  await db.update(chatSessionsTable).set({ updatedAt: new Date() }).where(eq(chatSessionsTable.id, parseInt(req.params.id)));
  res.json(msg);
});

// ── Public: GET /chat/:id/messages ────────────────────────────────────────────
router.get("/chat/:id/messages", async (req, res): Promise<void> => {
  const messages = await db.select().from(chatMessagesTable)
    .where(eq(chatMessagesTable.sessionId, req.params.id))
    .orderBy(chatMessagesTable.createdAt);
  res.json(messages);
});

export default router;
