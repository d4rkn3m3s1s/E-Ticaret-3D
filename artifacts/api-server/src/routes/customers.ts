import { Router, type IRouter } from "express";
import { eq, sql, desc, ilike, or } from "drizzle-orm";
import { db, customersTable, quotesTable } from "@workspace/db";

const router: IRouter = Router();

// GET /admin/customers
router.get("/admin/customers", async (req, res): Promise<void> => {
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const type = typeof req.query.type === "string" ? req.query.type : undefined;

  let customers = await db.select().from(customersTable).orderBy(desc(customersTable.createdAt));

  if (search) {
    const q = search.toLowerCase();
    customers = customers.filter(c =>
      c.name.toLowerCase().includes(q) ||
      (c.company ?? "").toLowerCase().includes(q) ||
      (c.email ?? "").toLowerCase().includes(q) ||
      (c.phone ?? "").includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  }
  if (type && type !== "all") customers = customers.filter(c => c.type === type);

  res.json(customers);
});

// GET /admin/customers/:id
router.get("/admin/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!customer) { res.status(404).json({ error: "Müşteri bulunamadı" }); return; }

  const quotes = await db.select().from(quotesTable)
    .where(eq(quotesTable.customerId, id))
    .orderBy(desc(quotesTable.createdAt));

  res.json({ ...customer, quotes });
});

// POST /admin/customers
router.post("/admin/customers", async (req, res): Promise<void> => {
  const { name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit } = req.body;
  if (!name) { res.status(400).json({ error: "Ad zorunlu" }); return; }

  // Generate customer code
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(customersTable);
  const code = `CAR-${String(Number(count) + 1).padStart(4, "0")}`;

  const [customer] = await db.insert(customersTable).values({
    code, name, company, type: type ?? "bireysel", email, phone,
    address, city, district, taxId, taxOffice, notes,
    creditLimit: Number(creditLimit) || 0, balance: 0,
  }).returning();
  res.status(201).json(customer);
});

// PUT /admin/customers/:id
router.put("/admin/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const { name, company, type, email, phone, address, city, district, taxId, taxOffice, notes, creditLimit, balance } = req.body;
  if (!name) { res.status(400).json({ error: "Ad zorunlu" }); return; }

  await db.update(customersTable).set({
    name, company, type, email, phone, address, city, district,
    taxId, taxOffice, notes,
    creditLimit: Number(creditLimit) || 0,
    balance: Number(balance) || 0,
  }).where(eq(customersTable.id, id));

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  if (!customer) { res.status(404).json({ error: "Bulunamadı" }); return; }
  res.json(customer);
});

// DELETE /admin/customers/:id
router.delete("/admin/customers/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(customersTable).where(eq(customersTable.id, id));
  res.sendStatus(204);
});

// PATCH /admin/customers/:id/balance
router.patch("/admin/customers/:id/balance", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { amount, description } = req.body;
  if (isNaN(Number(amount))) { res.status(400).json({ error: "Geçersiz tutar" }); return; }

  await db.update(customersTable)
    .set({ balance: sql`${customersTable.balance} + ${Number(amount)}` })
    .where(eq(customersTable.id, id));

  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, id));
  res.json(customer);
});

export default router;
