import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck, Package, Search, Plus, X, Save, Check, Clock,
  MapPin, Weight, ArrowRight, ExternalLink, RefreshCw, Calculator,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}
function GSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <select className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props}>{children}</select>
    </div>
  );
}
function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning" | "outline";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }, outline: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" } };
  return <button type={type} onClick={onClick} disabled={disabled} className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  hazırlanıyor: { label: "Hazırlanıyor", color: "#6b7280" },
  teslim_edildi_kargo: { label: "Kargoda", color: "#3b82f6" },
  dağıtımda: { label: "Dağıtımda", color: "#f59e0b" },
  teslim_edildi: { label: "Teslim Edildi", color: "#00ff41" },
  iade: { label: "İade", color: "#ef4444" },
};

const CARRIER_COLORS: Record<string, string> = {
  "MNG Kargo": "#f97316", "Yurtiçi Kargo": "#3b82f6", "Aras Kargo": "#eab308",
  "PTT Kargo": "#8b5cf6", "Sürat Kargo": "#10b981",
};

export function CargoTab({ toast }: { toast: (t: any) => void }) {
  const [subTab, setSubTab] = useState<"shipments" | "rates" | "new">("shipments");
  const [shipments, setShipments] = useState<any[]>([]);
  const [trackingSearch, setTrackingSearch] = useState("");
  const [trackedShipment, setTrackedShipment] = useState<any>(null);
  const [trackError, setTrackError] = useState("");

  // Rate calculator
  const [weight, setWeight] = useState("2");
  const [desi, setDesi] = useState("8");
  const [city, setCity] = useState("İstanbul");
  const [rates, setRates] = useState<any[]>([]);
  const [ratesLoading, setRatesLoading] = useState(false);

  // New shipment form
  const [selectedCarrier, setSelectedCarrier] = useState("mng");
  const [orderId, setOrderId] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientAddress, setRecipientAddress] = useState("");
  const [recipientCity, setRecipientCity] = useState("");
  const [shipWeight, setShipWeight] = useState("1");
  const [shipDesi, setShipDesi] = useState("3");
  const [creating, setCreating] = useState(false);

  const loadShipments = useCallback(async () => {
    const r = await fetch(`${BASE}/api/admin/cargo/shipments`);
    setShipments(await r.json());
  }, []);

  useEffect(() => { loadShipments(); }, [loadShipments]);

  const calcRates = async () => {
    setRatesLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/cargo/rates?weight=${weight}&desi=${desi}&city=${encodeURIComponent(city)}`);
      const data = await r.json();
      setRates(data.rates);
    } finally { setRatesLoading(false); }
  };

  useEffect(() => { calcRates(); }, []);

  const trackShipment = async () => {
    if (!trackingSearch) return;
    setTrackError("");
    try {
      const r = await fetch(`${BASE}/api/admin/cargo/track/${trackingSearch}`);
      if (!r.ok) { setTrackError("Takip numarası bulunamadı"); setTrackedShipment(null); return; }
      setTrackedShipment(await r.json());
    } catch { setTrackError("Bağlantı hatası"); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`${BASE}/api/admin/cargo/shipments/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    toast({ title: "✓ Durum güncellendi" }); loadShipments();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName || !recipientAddress || !recipientCity) { toast({ title: "Alıcı bilgileri eksik", variant: "destructive" }); return; }
    setCreating(true);
    try {
      const r = await fetch(`${BASE}/api/admin/cargo/shipments`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carrierCode: selectedCarrier, orderId, recipientName, recipientPhone, recipientAddress, recipientCity, weight: shipWeight, desi: shipDesi }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      const shipment = await r.json();
      toast({ title: `✓ Gönderi oluşturuldu — ${shipment.trackingNumber}` });
      setSubTab("shipments"); loadShipments();
      setRecipientName(""); setRecipientAddress(""); setRecipientCity(""); setOrderId("");
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally { setCreating(false); }
  };

  // Compute stats
  const shipmentStats = shipments.reduce<{ byStatus: Record<string, number>; byCarrier: Record<string, number>; totalCost: number }>((acc, s) => {
    acc.byStatus[s.status] = (acc.byStatus[s.status] ?? 0) + 1;
    acc.byCarrier[s.carrier] = (acc.byCarrier[s.carrier] ?? 0) + 1;
    acc.totalCost += s.cost ?? 0;
    return acc;
  }, { byStatus: {}, byCarrier: {}, totalCost: 0 });
  const inTransit = (shipmentStats.byStatus["teslim_edildi_kargo"] ?? 0) + (shipmentStats.byStatus["dağıtımda"] ?? 0);
  const delivered = shipmentStats.byStatus["teslim_edildi"] ?? 0;
  const preparing = shipmentStats.byStatus["hazırlanıyor"] ?? 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// LOJİSTİK YÖNETİMİ</div>
          <h1 className="font-mono font-black text-2xl tracking-wider">KARGO</h1>
        </div>
        <div className="flex gap-2">
          {(["shipments", "rates", "new"] as const).map(t => (
            <button key={t} onClick={() => setSubTab(t)}
              className="px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ clipPath: clip(4), background: subTab === t ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${subTab === t ? "rgba(0,255,65,0.35)" : "rgba(255,255,255,0.08)"}`, color: subTab === t ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
              {t === "shipments" ? "Gönderiler" : t === "rates" ? "Fiyat Karşılaştır" : "Yeni Gönderi"}
            </button>
          ))}
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Hazırlanıyor", value: preparing, color: "#6b7280" },
          { label: "Kargoda", value: inTransit, color: "#3b82f6" },
          { label: "Teslim Edildi", value: delivered, color: "#00ff41" },
          { label: "Toplam Maliyet", value: `${fmt(Math.round(shipmentStats.totalCost))} ₺`, color: "#f59e0b" },
        ].map(s => (
          <div key={s.label} className="p-3 border border-white/6 text-center" style={{ clipPath: clip(8) }}>
            <div className="font-mono font-black text-xl" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Carrier distribution */}
      {Object.keys(shipmentStats.byCarrier).length > 0 && (
        <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
          <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3">/// KARGO FİRMASI DAĞILIMI</div>
          <div className="space-y-1.5">
            {Object.entries(shipmentStats.byCarrier).sort((a, b) => b[1] - a[1]).map(([carrier, count]) => {
              const color = CARRIER_COLORS[carrier] ?? "#6b7280";
              const total = shipments.length;
              return (
                <div key={carrier} className="flex items-center gap-3 text-[9px] font-mono">
                  <div className="w-28 text-white/50 truncate">{carrier}</div>
                  <div className="flex-1 h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: clip(3) }}>
                    <div className="h-full transition-all" style={{ width: `${(count / total) * 100}%`, background: color }} />
                  </div>
                  <div className="w-8 text-right font-black" style={{ color }}>{count}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Shipments tab ── */}
      {subTab === "shipments" && (
        <div className="space-y-4">
          {/* Track */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-3">/// KARGO TAKİP</div>
            <div className="flex gap-2">
              <input value={trackingSearch} onChange={e => setTrackingSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && trackShipment()}
                placeholder="Takip numarası girin (örn: MNG4892734651)"
                className="flex-1 px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
                style={{ clipPath: clip(6) }} />
              <Btn onClick={trackShipment}><Search className="h-3 w-3 inline mr-1" />Sorgula</Btn>
            </div>
            {trackError && <div className="mt-2 text-[10px] text-red-400 font-mono">{trackError}</div>}
            {trackedShipment && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                className="mt-4 border border-primary/20 p-4" style={{ clipPath: clip(8) }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-primary font-mono font-black text-sm">{trackedShipment.trackingNumber}</div>
                    <div className="text-white/40 text-[9px] font-mono">{trackedShipment.carrier} · {trackedShipment.recipientName} · {trackedShipment.recipientCity}</div>
                  </div>
                  <span className="px-2 py-1 text-[9px] font-mono font-black uppercase"
                    style={{ clipPath: clip(4), background: `${STATUS_LABELS[trackedShipment.status]?.color ?? "#6b7280"}15`, border: `1px solid ${STATUS_LABELS[trackedShipment.status]?.color ?? "#6b7280"}35`, color: STATUS_LABELS[trackedShipment.status]?.color ?? "#6b7280" }}>
                    {STATUS_LABELS[trackedShipment.status]?.label}
                  </span>
                </div>
                <div className="space-y-2">
                  {trackedShipment.events.map((ev: any, i: number) => (
                    <div key={i} className="flex gap-3 text-[9px] font-mono">
                      <div className="text-white/25 w-32 shrink-0">{ev.date}</div>
                      <div className="text-white/40 w-32 shrink-0">{ev.location}</div>
                      <div className="text-white/70">{ev.message}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Shipments list */}
          <div className="border border-white/6" style={{ clipPath: clip(10) }}>
            <div className="flex items-center justify-between p-4 border-b border-white/6">
              <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest">/// AKTİF GÖNDERİLER</div>
              <button onClick={loadShipments} className="flex items-center gap-1 text-[9px] font-mono text-white/25 hover:text-primary transition-colors"><RefreshCw className="h-2.5 w-2.5" /></button>
            </div>
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-white/6 bg-white/2">
                  {["Takip No", "Kargo", "Alıcı", "Şehir", "Ağırlık", "Maliyet", "Durum", "İşlem"].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shipments.map(s => {
                  const st = STATUS_LABELS[s.status];
                  const cc = CARRIER_COLORS[s.carrier] ?? "#6b7280";
                  return (
                    <tr key={s.id} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="font-black" style={{ color: cc }}>{s.trackingNumber}</div>
                        {s.orderId && <div className="text-white/25 text-[8px]">Sipariş: {s.orderId}</div>}
                      </td>
                      <td className="px-4 py-2.5 font-black text-white/60">{s.carrier}</td>
                      <td className="px-4 py-2.5">
                        <div className="text-white/70">{s.recipientName}</div>
                        <div className="text-white/25 text-[8px]">{s.recipientPhone}</div>
                      </td>
                      <td className="px-4 py-2.5 text-white/40">{s.recipientCity}</td>
                      <td className="px-4 py-2.5 text-white/40">{s.weight}kg / {s.desi} desi</td>
                      <td className="px-4 py-2.5 text-white/60 font-black">{fmt(s.cost)} ₺</td>
                      <td className="px-4 py-2.5">
                        {st && <span className="px-1.5 py-0.5 text-[8px] font-black uppercase" style={{ clipPath: clip(3), background: `${st.color}15`, border: `1px solid ${st.color}35`, color: st.color }}>{st.label}</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <select value={s.status} onChange={e => handleStatusChange(s.id, e.target.value)}
                          className="text-[9px] bg-white/4 border border-white/10 text-white/40 outline-none px-2 py-0.5 focus:border-primary/30 transition-colors"
                          style={{ clipPath: clip(4) }}>
                          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Rate Calculator tab ── */}
      {subTab === "rates" && (
        <div className="space-y-4">
          <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-4">/// KARGO FİYAT HESAPLAYICI</div>
            <div className="grid grid-cols-4 gap-3 mb-4">
              <GInput label="Ağırlık (kg)" type="number" step="0.1" value={weight} onChange={e => setWeight(e.target.value)} />
              <GInput label="Desi" type="number" step="0.5" value={desi} onChange={e => setDesi(e.target.value)} />
              <GInput label="Hedef Şehir" value={city} onChange={e => setCity(e.target.value)} />
              <div className="flex items-end">
                <Btn onClick={calcRates} disabled={ratesLoading} className="w-full">
                  <Calculator className="h-3 w-3 inline mr-1" />{ratesLoading ? "Hesaplanıyor..." : "Hesapla"}
                </Btn>
              </div>
            </div>
            <div className="text-[9px] font-mono text-white/20 mb-4">Faturalanan ağırlık: max(ağırlık, desi/3) formülüyle hesaplanır</div>

            {rates.length > 0 && (
              <div className="grid grid-cols-1 gap-2">
                {rates.sort((a, b) => a.cost - b.cost).map((r, i) => (
                  <div key={r.name} className="flex items-center gap-4 p-3 border transition-all"
                    style={{ clipPath: clip(8), borderColor: i === 0 ? "rgba(0,255,65,0.25)" : "rgba(255,255,255,0.06)", background: i === 0 ? "rgba(0,255,65,0.04)" : "transparent" }}>
                    <div className="text-2xl">{r.logo}</div>
                    <div className="flex-1">
                      <div className="font-mono font-black text-white/80 text-sm flex items-center gap-2">
                        {r.name}
                        {i === 0 && <span className="text-[8px] text-primary border border-primary/30 px-1.5 py-0.5" style={{ clipPath: clip(3) }}>EN UCUZ</span>}
                      </div>
                      <div className="text-[9px] font-mono text-white/30">{r.estimatedDelivery}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-black text-xl" style={{ color: i === 0 ? "#00ff41" : "rgba(255,255,255,0.7)" }}>{fmt(r.cost)} ₺</div>
                      <div className="text-[8px] font-mono text-white/25">KDV dahil</div>
                    </div>
                    <Btn variant={i === 0 ? "primary" : "ghost"} onClick={() => { setSelectedCarrier(r.code); setSubTab("new"); }}>
                      Seç →
                    </Btn>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── New Shipment tab ── */}
      {subTab === "new" && (
        <div className="max-w-xl">
          <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-4">/// YENİ GÖNDERİ OLUŞTUR</div>
            <form onSubmit={handleCreate} className="space-y-3">
              <GSelect label="Kargo Firması" value={selectedCarrier} onChange={e => setSelectedCarrier(e.target.value)}>
                {[["mng", "MNG Kargo 🟠"], ["yurtici", "Yurtiçi Kargo 🔵"], ["aras", "Aras Kargo 🟡"], ["ptt", "PTT Kargo 🟤"], ["surat", "Sürat Kargo 🟢"]].map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </GSelect>
              <GInput label="Sipariş ID (opsiyonel)" value={orderId} onChange={e => setOrderId(e.target.value)} placeholder="TGM-001892" />
              <div className="border-t border-white/6 pt-3 mt-3">
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// ALICI BİLGİLERİ</div>
                <div className="space-y-2">
                  <GInput label="Ad Soyad *" value={recipientName} onChange={e => setRecipientName(e.target.value)} required />
                  <GInput label="Telefon" value={recipientPhone} onChange={e => setRecipientPhone(e.target.value)} placeholder="0532 xxx xx xx" />
                  <GInput label="Adres *" value={recipientAddress} onChange={e => setRecipientAddress(e.target.value)} required />
                  <GInput label="Şehir *" value={recipientCity} onChange={e => setRecipientCity(e.target.value)} required />
                </div>
              </div>
              <div className="border-t border-white/6 pt-3">
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// PAKET BİLGİLERİ</div>
                <div className="grid grid-cols-2 gap-2">
                  <GInput label="Ağırlık (kg)" type="number" step="0.1" value={shipWeight} onChange={e => setShipWeight(e.target.value)} />
                  <GInput label="Desi" type="number" step="0.5" value={shipDesi} onChange={e => setShipDesi(e.target.value)} />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Btn type="submit" disabled={creating}><Truck className="h-3 w-3 inline mr-1" />{creating ? "Oluşturuluyor..." : "Gönderi Oluştur"}</Btn>
                <Btn variant="ghost" onClick={() => setSubTab("shipments")}>İptal</Btn>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
