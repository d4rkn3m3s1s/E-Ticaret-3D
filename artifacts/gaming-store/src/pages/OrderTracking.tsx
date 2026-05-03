import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Package, Truck, Check, Clock, X, MapPin, Phone, Receipt, ArrowRight, ExternalLink } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType; step: number }> = {
  pending: { label: "Sipariş Alındı", color: "#f59e0b", icon: Clock, step: 1 },
  processing: { label: "Hazırlanıyor", color: "#3b82f6", icon: Package, step: 2 },
  shipped: { label: "Kargoda", color: "#a78bfa", icon: Truck, step: 3 },
  delivered: { label: "Teslim Edildi", color: "#00ff41", icon: Check, step: 4 },
  cancelled: { label: "İptal Edildi", color: "#ef4444", icon: X, step: 0 },
};

const STEPS = [
  { label: "Sipariş Alındı", icon: Receipt },
  { label: "Hazırlanıyor", icon: Package },
  { label: "Kargoda", icon: Truck },
  { label: "Teslim Edildi", icon: Check },
];

export function OrderTracking() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setError(""); setOrder(null);
    try {
      const r = await fetch(`${BASE}/api/order-tracking/${encodeURIComponent(query.trim())}`);
      if (!r.ok) { const d = await r.json(); setError(d.error ?? "Sipariş bulunamadı."); }
      else setOrder(await r.json());
    } catch { setError("Sunucuya bağlanılamadı. Lütfen tekrar deneyin."); }
    finally { setLoading(false); }
  };

  const status = order ? STATUS_MAP[order.status] : null;
  const step = status?.step ?? 0;

  return (
    <div className="min-h-screen bg-[#050505] py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex p-4 mb-4 border border-primary/20 bg-primary/6" style={{ clipPath: clip(10) }}>
            <Truck className="h-8 w-8 text-primary" />
          </div>
          <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-1">/// LOJİSTİK TAKİP</div>
          <h1 className="font-mono font-black text-3xl tracking-wider">SİPARİŞ TAKİP</h1>
          <p className="text-white/30 text-sm mt-2">Sipariş numaranızı girerek kargonuzun durumunu takip edin</p>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} className="flex gap-0">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Sipariş numarası (örn: TGM-001892)"
              className="w-full pl-10 pr-4 py-3.5 text-sm font-mono bg-[#0d0d0d] border border-white/10 border-r-0 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
            />
          </div>
          <button type="submit" disabled={loading}
            className="px-6 py-3.5 font-mono font-black text-[11px] uppercase tracking-widest text-black transition-all hover:brightness-110 disabled:opacity-50"
            style={{ background: "#00ff41", clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 0 100%)" }}>
            {loading ? <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : <><ArrowRight className="h-4 w-4 inline" /></>}
          </button>
        </form>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div key="error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 p-4 border border-red-500/30 bg-red-500/5 text-red-400 text-sm font-mono"
              style={{ clipPath: clip(8) }}>
              <X className="h-4 w-4 shrink-0" />
              {error}
            </motion.div>
          )}

          {order && status && (
            <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {/* Order header */}
              <div className="border p-5" style={{ clipPath: clip(12), borderColor: `${status.color}30`, background: `${status.color}06` }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Sipariş No</div>
                    <div className="font-mono font-black text-lg" style={{ color: status.color }}>{order.id}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Fatura No</div>
                    <div className="font-mono text-white/50 text-sm">{order.invoiceNumber}</div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono font-black uppercase"
                    style={{ background: `${status.color}18`, border: `1px solid ${status.color}35`, color: status.color, clipPath: clip(6) }}>
                    <status.icon className="h-3.5 w-3.5" />
                    {status.label}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-[10px] font-mono">
                  <div><div className="text-white/25 mb-0.5">Müşteri</div><div className="text-white/70 font-black">{order.customerName}</div></div>
                  <div><div className="text-white/25 mb-0.5">Ödeme</div><div className="text-white/70">{order.paymentMethod}</div></div>
                  <div><div className="text-white/25 mb-0.5">Toplam</div><div className="font-black" style={{ color: status.color }}>{fmt(order.total)} ₺</div></div>
                </div>
              </div>

              {/* Tracking bar */}
              {order.status !== "cancelled" && (
                <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                  <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-5">/// KARGO DURUMU</div>
                  <div className="relative">
                    <div className="absolute top-5 left-0 right-0 h-px bg-white/8" />
                    <div className="absolute top-5 left-0 h-px transition-all duration-1000"
                      style={{ width: `${Math.max(0, (step - 1) / 3 * 100)}%`, background: "#00ff41", boxShadow: "0 0 8px #00ff41" }} />
                    <div className="relative flex justify-between">
                      {STEPS.map((s, i) => {
                        const done = i < step;
                        const active = i === step - 1;
                        const Icon = s.icon;
                        return (
                          <div key={s.label} className="flex flex-col items-center gap-2">
                            <div className="relative w-10 h-10 flex items-center justify-center border-2 transition-all"
                              style={{ background: done ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.03)", borderColor: done ? "#00ff41" : "rgba(255,255,255,0.1)", clipPath: clip(5) }}>
                              <Icon className="h-4 w-4" style={{ color: done ? "#00ff41" : "rgba(255,255,255,0.2)" }} />
                              {active && <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary animate-pulse" />}
                            </div>
                            <div className="text-[9px] font-mono text-center max-w-[70px] leading-tight"
                              style={{ color: done ? "#00ff41" : "rgba(255,255,255,0.2)" }}>{s.label}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {order.trackingNumber && (
                    <div className="mt-4 flex items-center gap-2 p-3 border border-white/6 bg-white/2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
                      <Truck className="h-3.5 w-3.5 text-white/30" />
                      <span className="text-white/30">Kargo Takip No:</span>
                      <span className="text-white/70 font-black">{order.trackingNumber}</span>
                      <span className="text-white/25 ml-1">(MNG Kargo)</span>
                    </div>
                  )}
                </div>
              )}

              {/* Timeline */}
              <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-4">/// DURUM GEÇMİŞİ</div>
                <div className="space-y-3">
                  {order.timeline?.map((ev: any, i: number) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border"
                          style={{ background: ev.done ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.03)", borderColor: ev.done ? "#00ff41" : "rgba(255,255,255,0.1)" }}>
                          {ev.done ? <Check className="h-2.5 w-2.5 text-primary" /> : <div className="w-1.5 h-1.5 rounded-full bg-white/15" />}
                        </div>
                        {i < order.timeline.length - 1 && <div className="w-px flex-1 mt-1" style={{ background: ev.done ? "rgba(0,255,65,0.2)" : "rgba(255,255,255,0.06)" }} />}
                      </div>
                      <div className="pb-3">
                        <div className="text-[10px] font-mono font-black" style={{ color: ev.done ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.2)" }}>{ev.event}</div>
                        <div className="text-[8px] font-mono text-white/20 mt-0.5">{ev.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tahmini Teslimat */}
              {order.status !== "cancelled" && order.status !== "delivered" && (
                <div className="border border-primary/15 p-4" style={{ clipPath: clip(10), background: "rgba(0,255,65,0.03)" }}>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// TAHMİNİ TESLİMAT SÜRESİ</div>
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-primary/70" />
                        <span className="font-mono font-black text-sm text-white/70">MNG Kargo</span>
                        <span className="text-[8px] font-mono text-white/25">→</span>
                        <span className="font-mono font-black text-primary">
                          {order.status === "pending" ? "3–4 İş Günü" : order.status === "processing" ? "2–3 İş Günü" : "1–2 İş Günü"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {[
                        { label: "Gün", value: order.status === "pending" ? "3–4" : order.status === "processing" ? "2–3" : "1–2" },
                        { label: "Teslimat Ücreti", value: order.total >= 5000 ? "Ücretsiz" : "39 ₺" },
                        { label: "Kargo Firması", value: "MNG Kargo" },
                      ].map(({ label, value }) => (
                        <div key={label} className="text-center border border-white/6 px-3 py-2" style={{ clipPath: clip(4) }}>
                          <div className="font-mono font-black text-sm text-primary">{value}</div>
                          <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {order.status === "shipped" && (
                    <div className="mt-3 pt-3 border-t border-white/6 flex items-center gap-2">
                      <ExternalLink className="h-3 w-3 text-primary/50" />
                      <span className="text-[9px] font-mono text-white/35">MNG Kargo takip:</span>
                      <a
                        href={`https://www.mng.com.tr/surec-sorgulama?takipNo=${order.trackingNumber ?? ""}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-mono font-black text-primary hover:underline"
                      >
                        {order.trackingNumber ?? "—"} →
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Order items */}
              <div className="border border-white/6" style={{ clipPath: clip(10) }}>
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest p-4 pb-2 border-b border-white/6">/// SİPARİŞ İÇERİĞİ ({order.itemList?.length ?? 0} ürün)</div>
                <div className="divide-y divide-white/4">
                  {order.itemList?.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 text-[10px] font-mono">
                      <div className="w-8 h-8 border border-white/6 flex items-center justify-center text-lg shrink-0" style={{ clipPath: clip(4) }}>{item.imageUrl ? <Package className="h-4 w-4 text-white/20" /> : "📦"}</div>
                      <div className="flex-1"><div className="text-white/70 font-black">{item.name}</div><div className="text-white/25">{item.brand}</div></div>
                      <div className="text-primary font-black">{fmt(item.price)} ₺</div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 border-t border-white/6 flex justify-between text-[11px] font-mono">
                  <span className="text-white/30">Genel Toplam</span>
                  <span className="font-black text-white/80">{fmt(order.total)} ₺</span>
                </div>
              </div>

              {/* Delivery address */}
              <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-3">/// TESLİMAT ADRESİ</div>
                <div className="flex gap-3 text-[11px] font-mono">
                  <MapPin className="h-4 w-4 text-white/25 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-white/70 font-black">{order.customerName}</div>
                    <div className="text-white/40 mt-0.5">{order.address}</div>
                    <div className="text-white/40">{order.district} / {order.city}</div>
                    {order.phone && <div className="flex items-center gap-1 text-white/30 mt-1"><Phone className="h-3 w-3" />{order.phone}</div>}
                    {order.notes && <div className="text-amber-400/60 mt-1.5 text-[9px] border-l-2 border-amber-400/20 pl-2">{order.notes}</div>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Help */}
        {!order && !error && (
          <div className="text-center py-8 space-y-3">
            <div className="text-[10px] font-mono text-white/15 uppercase tracking-widest">/// ÖRNEK SİPARİŞ NUMARALARI</div>
            <div className="flex flex-wrap gap-2 justify-center">
              {["TGM-001892", "TGM-001891", "TGM-001890", "TGM-001889"].map(id => (
                <button key={id} onClick={() => { setQuery(id); }}
                  className="px-3 py-1.5 text-[9px] font-mono text-white/30 border border-white/8 hover:border-primary/30 hover:text-primary/60 transition-all"
                  style={{ clipPath: clip(4) }}>{id}</button>
              ))}
            </div>
          </div>
        )}

        {/* ── SSS & İletişim ── */}
        <div className="mt-6 space-y-3">
          <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-3">/// SIK SORULAN SORULAR</div>
            <div className="space-y-2">
              {[
                { q: "Sipariş numaram nerede yazıyor?", a: "Sipariş onay e-postanızda 'TGM-XXXXXX' formatında belirtilmiştir." },
                { q: "Kargom ne zaman teslim edilir?", a: "Onay sonrası MNG Kargo ile 1-3 iş günü içinde teslim edilmektedir. İstanbul içi genellikle ertesi gün." },
                { q: "Takip numaramı nasıl bulurum?", a: "Kargoya verildiğinde 'Kargoya Verildi' SMS/e-postasında MNG takip numaranız yer alır." },
                { q: "Siparişimi iptal edebilir miyim?", a: "Siparişiniz 'Bekliyor' veya 'İşlemde' aşamasındaysa iptal talebinde bulunabilirsiniz. destek@tekdengaming.com adresine yazın." },
                { q: "Ürün hasar görmüş geldiyse ne yapmalıyım?", a: "Kargo tesliminde paketi açmadan fotoğrafını çekin, iade sayfasından başvurun. Hasar ücreti tarafımıza aittir." },
              ].map(({ q, a }) => (
                <details key={q} className="group border border-white/5 bg-white/1" style={{ clipPath: clip(5) }}>
                  <summary className="flex items-center justify-between px-3 py-2.5 cursor-pointer list-none select-none">
                    <span className="text-[9px] font-black font-mono text-white/45 group-open:text-primary/70 transition-colors">{q}</span>
                    <span className="text-white/15 group-open:rotate-180 transition-transform text-[10px] shrink-0 ml-2">▼</span>
                  </summary>
                  <div className="px-3 pb-3 text-[9px] text-white/30 font-mono leading-relaxed">{a}</div>
                </details>
              ))}
            </div>
          </div>

          {/* Contact strip */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: "📧", label: "E-posta", value: "destek@tekden.com", color: "#00ff41" },
              { icon: "📞", label: "Telefon", value: "0850 123 45 67", color: "#3b82f6" },
              { icon: "💬", label: "Canlı Destek", value: "09:00 – 22:00", color: "#f59e0b" },
            ].map(({ icon, label, value, color }) => (
              <div key={label} className="flex flex-col items-center gap-1.5 p-3 border border-white/6 text-center" style={{ clipPath: clip(6) }}>
                <span className="text-xl">{icon}</span>
                <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest">{label}</div>
                <div className="text-[9px] font-black font-mono" style={{ color }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
