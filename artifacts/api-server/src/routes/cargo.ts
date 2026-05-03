import { Router, type IRouter } from "express";
import crypto from "crypto";
import { db, shipmentsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

const CARRIERS = [
  { name: "MNG Kargo", code: "mng", baseRate: 35, perKgRate: 5, perDesiRate: 2.5, logo: "🟠", minDelivery: 1, maxDelivery: 3 },
  { name: "Yurtiçi Kargo", code: "yurtici", baseRate: 38, perKgRate: 4.5, perDesiRate: 2.2, logo: "🔵", minDelivery: 1, maxDelivery: 2 },
  { name: "Aras Kargo", code: "aras", baseRate: 32, perKgRate: 5.5, perDesiRate: 2.8, logo: "🟡", minDelivery: 2, maxDelivery: 4 },
  { name: "PTT Kargo", code: "ptt", baseRate: 28, perKgRate: 6, perDesiRate: 3, logo: "🟤", minDelivery: 3, maxDelivery: 5 },
  { name: "Sürat Kargo", code: "surat", baseRate: 40, perKgRate: 4, perDesiRate: 2, logo: "🟢", minDelivery: 1, maxDelivery: 2 },
];

function calcCost(carrier: typeof CARRIERS[0], weight: number, desi: number): number {
  const billable = Math.max(weight, desi / 3);
  return Math.round((carrier.baseRate + billable * carrier.perKgRate + desi * carrier.perDesiRate) * 100) / 100;
}

function generateTrackingNumber(carrierCode: string): string {
  const prefix: Record<string, string> = { mng: "MNG", yurtici: "YK", aras: "ARS", ptt: "PTT", surat: "SRT" };
  return (prefix[carrierCode] ?? "TG") + crypto.randomInt(1000000000, 9999999999);
}

(async () => {
  try {
    const existing = await db.select({ id: shipmentsTable.id }).from(shipmentsTable).limit(1);
    if (existing.length === 0) {
      await db.insert(shipmentsTable).values([
        {
          id: "shp-001",
          trackingNumber: "MNG4892734651",
          carrier: "MNG Kargo",
          orderId: "TGM-001891",
          recipientName: "Elif Kaya",
          recipientPhone: "0532 111 2233",
          recipientAddress: "Kızılay Mah. Atatürk Cad. No:45",
          recipientCity: "Ankara",
          weight: 2.5,
          desi: 8,
          cost: 52.9,
          status: "dağıtımda",
          estimatedDelivery: "2024-05-02",
          events: [
            { date: "2024-05-01 18:30", location: "İstanbul Transfer Merkezi", message: "Paket transfer merkezine teslim edildi" },
            { date: "2024-05-01 22:15", location: "Ankara Dağıtım Merkezi", message: "Ankara dağıtım merkezine ulaştı" },
            { date: "2024-05-02 08:00", location: "Ankara Kavaklıdere Şube", message: "Dağıtıma çıktı" },
          ],
        },
        {
          id: "shp-002",
          trackingNumber: "YK9923847561",
          carrier: "Yurtiçi Kargo",
          orderId: "TGM-001886",
          recipientName: "Burak Şahin",
          recipientPhone: "0544 888 9900",
          recipientAddress: "Şahinbey Mah. Türkçe Sok. No:12",
          recipientCity: "Gaziantep",
          weight: 5.8,
          desi: 22,
          cost: 89.5,
          status: "teslim_edildi_kargo",
          estimatedDelivery: "2024-05-03",
          events: [
            { date: "2024-04-28 15:00", location: "İstanbul Teslimat Merkezi", message: "Paket kargo teslim alındı" },
            { date: "2024-04-28 21:00", location: "Gaziantep Transfer", message: "Bölge deposuna ulaştı" },
          ],
        },
      ]);
    }
  } catch {}
})();

router.get("/admin/cargo/shipments", async (_req, res): Promise<void> => {
  const rows = await db.select().from(shipmentsTable).orderBy(desc(shipmentsTable.createdAt));
  res.json(rows);
});

router.get("/admin/cargo/rates", (req, res): void => {
  const weight = parseFloat(String(req.query.weight ?? "1"));
  const desi = parseFloat(String(req.query.desi ?? "3"));
  const city = String(req.query.city ?? "İstanbul");
  const rates = CARRIERS.map(c => ({
    ...c,
    cost: calcCost(c, weight, desi),
    currency: "₺",
    estimatedDelivery: `${c.minDelivery}-${c.maxDelivery} iş günü`,
  }));
  res.json({ weight, desi, city, rates });
});

router.get("/admin/cargo/track/:trackingNumber", async (req, res): Promise<void> => {
  const [shipment] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.trackingNumber, req.params.trackingNumber));
  if (!shipment) { res.status(404).json({ error: "Takip numarası bulunamadı" }); return; }
  res.json(shipment);
});

router.post("/admin/cargo/shipments", async (req, res): Promise<void> => {
  const { carrierCode, orderId, recipientName, recipientPhone, recipientAddress, recipientCity, weight, desi } = req.body;
  const carrier = CARRIERS.find(c => c.code === carrierCode);
  if (!carrier) { res.status(400).json({ error: "Geçersiz kargo firması" }); return; }
  if (!recipientName || !recipientAddress) { res.status(400).json({ error: "Alıcı bilgileri eksik" }); return; }

  const w = parseFloat(weight) || 1;
  const d = parseFloat(desi) || 3;
  const cost = calcCost(carrier, w, d);
  const trackingNumber = generateTrackingNumber(carrierCode);
  const now = new Date();
  const delivery = new Date(now);
  delivery.setDate(delivery.getDate() + carrier.minDelivery + 1);
  const id = `shp-${Date.now()}`;
  const events = [{ date: now.toISOString().replace("T", " ").slice(0, 16), location: "İstanbul Merkez Şube", message: "Kargo oluşturuldu, teslim bekleniyor" }];

  const [shipment] = await db.insert(shipmentsTable).values({
    id, trackingNumber, carrier: carrier.name, orderId: orderId ?? null,
    recipientName, recipientPhone: recipientPhone ?? "", recipientAddress, recipientCity,
    weight: w, desi: d, cost, status: "hazırlanıyor",
    estimatedDelivery: delivery.toISOString().split("T")[0], events,
  }).returning();

  res.status(201).json(shipment);
});

router.patch("/admin/cargo/shipments/:id/status", async (req, res): Promise<void> => {
  const [shipment] = await db.select().from(shipmentsTable).where(eq(shipmentsTable.id, req.params.id));
  if (!shipment) { res.status(404).json({ error: "Gönderi bulunamadı" }); return; }

  const validStatuses = ["hazırlanıyor", "teslim_edildi_kargo", "dağıtımda", "teslim_edildi", "iade"];
  if (!validStatuses.includes(req.body.status)) { res.status(400).json({ error: "Geçersiz durum" }); return; }

  const now = new Date().toISOString().replace("T", " ").slice(0, 16);
  const statusMessages: Record<string, string> = {
    teslim_edildi_kargo: "Kargoya teslim edildi",
    dağıtımda: "Dağıtıma çıktı",
    teslim_edildi: "Alıcıya teslim edildi",
    iade: "İade başlatıldı",
  };

  const newEvents = [...(shipment.events ?? [])];
  if (statusMessages[req.body.status]) {
    newEvents.push({ date: now, location: `${shipment.recipientCity} Şube`, message: statusMessages[req.body.status] });
  }

  const [updated] = await db.update(shipmentsTable)
    .set({ status: req.body.status, events: newEvents })
    .where(eq(shipmentsTable.id, req.params.id))
    .returning();

  res.json(updated);
});

export { CARRIERS };
export default router;
