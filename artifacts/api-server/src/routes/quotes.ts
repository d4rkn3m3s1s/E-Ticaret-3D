import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, quotesTable, customersTable, productsTable } from "@workspace/db";

const router: IRouter = Router();

// GET /admin/quotes
router.get("/admin/quotes", async (req, res): Promise<void> => {
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  let quotes = await db.select({
    id: quotesTable.id,
    quoteNumber: quotesTable.quoteNumber,
    customerId: quotesTable.customerId,
    customerName: quotesTable.customerName,
    customerEmail: quotesTable.customerEmail,
    total: quotesTable.total,
    status: quotesTable.status,
    validUntil: quotesTable.validUntil,
    createdAt: quotesTable.createdAt,
    itemCount: sql<number>`jsonb_array_length(${quotesTable.items})`,
  }).from(quotesTable).orderBy(desc(quotesTable.createdAt));

  if (status && status !== "all") quotes = quotes.filter(q => q.status === status);
  res.json(quotes);
});

// GET /admin/quotes/:id
router.get("/admin/quotes/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, id));
  if (!quote) { res.status(404).json({ error: "Teklif bulunamadı" }); return; }
  res.json(quote);
});

// POST /admin/quotes
router.post("/admin/quotes", async (req, res): Promise<void> => {
  const {
    customerId, customerName, customerEmail, customerPhone, customerAddress,
    customerTaxId, customerTaxOffice, items, discountPercent, taxRate, notes, validUntil,
  } = req.body;

  if (!customerName) { res.status(400).json({ error: "Müşteri adı zorunlu" }); return; }
  if (!Array.isArray(items) || items.length === 0) { res.status(400).json({ error: "En az bir ürün ekleyin" }); return; }

  // Generate quote number
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(quotesTable);
  const year = new Date().getFullYear();
  const quoteNumber = `TG-${year}-${String(Number(count) + 1).padStart(4, "0")}`;

  // Calculate totals
  const subtotal = items.reduce((s: number, item: any) => s + (item.price * item.qty), 0);
  const discP = Number(discountPercent) || 0;
  const discAmount = subtotal * discP / 100;
  const afterDiscount = subtotal - discAmount;
  const taxR = Number(taxRate) ?? 20;
  const taxAmount = afterDiscount * taxR / 100;
  const total = afterDiscount + taxAmount;

  const [quote] = await db.insert(quotesTable).values({
    quoteNumber,
    customerId: customerId ? Number(customerId) : undefined,
    customerName, customerEmail, customerPhone, customerAddress,
    customerTaxId, customerTaxOffice,
    items,
    subtotal,
    discountPercent: discP,
    discountAmount: discAmount,
    taxRate: taxR,
    taxAmount,
    total,
    status: "draft",
    notes,
    validUntil,
  }).returning();

  res.status(201).json(quote);
});

// PATCH /admin/quotes/:id/status
router.patch("/admin/quotes/:id/status", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { status } = req.body;
  const valid = ["draft", "sent", "approved", "rejected", "invoiced"];
  if (!valid.includes(status)) { res.status(400).json({ error: "Geçersiz durum" }); return; }
  await db.update(quotesTable).set({ status }).where(eq(quotesTable.id, id));
  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, id));
  res.json(quote);
});

// DELETE /admin/quotes/:id
router.delete("/admin/quotes/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(quotesTable).where(eq(quotesTable.id, id));
  res.sendStatus(204);
});

export default router;
