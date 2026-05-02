import { Router, type IRouter } from "express";
import crypto from "crypto";

const router: IRouter = Router();

// ── In-memory shipment store ──────────────────────────────────────────────────
const shipments: Array<{
  id: string; trackingNumber: string; carrier: string; orderId?: string;
  recipientName: string; recipientPhone: string; recipientAddress: string;
  recipientCity: string; weight: number; desi: number; cost: number;
  status: "hazırlanıyor" | "teslim_edildi_kargo" | "dağıtımda" | "teslim_edildi" | "iade";
  estimatedDelivery: string; events: Array<{ date: string; location: string; message: string }>;
  createdAt: string;
}> = [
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
    createdAt: "2024-05-01T10:00:00",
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
    createdAt: "2024-04-28T09:00:00",
  },
];

// ── Carrier rates ─────────────────────────────────────────────────────────────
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

// GET /admin/cargo/shipments
router.get("/admin/cargo/shipments", (_req, res): void => {
  res.json(shipments);
});

// GET /admin/cargo/rates — calculate rates for all carriers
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

// GET /admin/cargo/track/:trackingNumber
router.get("/admin/cargo/track/:trackingNumber", (req, res): void => {
  const { trackingNumber } = req.params;
  const shipment = shipments.find(s => s.trackingNumber === trackingNumber);
  if (!shipment) {
    // Simulate not found for unknown tracking numbers
    res.status(404).json({ error: "Takip numarası bulunamadı" });
    return;
  }
  res.json(shipment);
});

// POST /admin/cargo/shipments — create new shipment
router.post("/admin/cargo/shipments", (req, res): void => {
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

  const shipment = {
    id: `shp-${Date.now()}`,
    trackingNumber,
    carrier: carrier.name,
    orderId: orderId ?? undefined,
    recipientName,
    recipientPhone: recipientPhone ?? "",
    recipientAddress,
    recipientCity,
    weight: w,
    desi: d,
    cost,
    status: "hazırlanıyor" as const,
    estimatedDelivery: delivery.toISOString().split("T")[0],
    events: [
      {
        date: now.toISOString().replace("T", " ").slice(0, 16),
        location: "İstanbul Merkez Şube",
        message: "Kargo oluşturuldu, teslim bekleniyor",
      },
    ],
    createdAt: now.toISOString(),
  };

  shipments.unshift(shipment);
  res.status(201).json(shipment);
});

// PATCH /admin/cargo/shipments/:id/status
router.patch("/admin/cargo/shipments/:id/status", (req, res): void => {
  const shipment = shipments.find(s => s.id === req.params.id);
  if (!shipment) { res.status(404).json({ error: "Gönderi bulunamadı" }); return; }
  const validStatuses = ["hazırlanıyor", "teslim_edildi_kargo", "dağıtımda", "teslim_edildi", "iade"];
  if (!validStatuses.includes(req.body.status)) { res.status(400).json({ error: "Geçersiz durum" }); return; }
  shipment.status = req.body.status;
  const now = new Date().toISOString().replace("T", " ").slice(0, 16);
  const statusMessages: Record<string, string> = {
    teslim_edildi_kargo: "Kargoya teslim edildi",
    dağıtımda: "Dağıtıma çıktı",
    teslim_edildi: "Alıcıya teslim edildi",
    iade: "İade başlatıldı",
  };
  if (statusMessages[req.body.status]) {
    shipment.events.push({ date: now, location: `${shipment.recipientCity} Şube`, message: statusMessages[req.body.status] });
  }
  res.json(shipment);
});

export { CARRIERS };
export default router;
