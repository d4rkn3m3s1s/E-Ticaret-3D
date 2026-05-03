import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Search, CheckCircle, Package, Truck, Wrench, CreditCard, AlertCircle, Loader2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const REASON_OPTIONS = [
  { value: "defective", label: "Arızalı / Hasarlı Ürün" },
  { value: "wrong_item", label: "Yanlış Ürün Gönderildi" },
  { value: "not_as_described", label: "Açıklamaya Uymuyor" },
  { value: "changed_mind", label: "Fikir Değişikliği" },
  { value: "other", label: "Diğer" },
];

const STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType; desc: string }> = {
  pending:    { label: "Bekliyor",      color: "#f59e0b", icon: AlertCircle, desc: "Talebiniz inceleme aşamasında." },
  approved:   { label: "Onaylandı",    color: "#3b82f6", icon: CheckCircle, desc: "Talebiniz onaylandı. Kargo etiketi için mail kontrol edin." },
  received:   { label: "Teslim Alındı",color: "#a78bfa", icon: Package, desc: "Ürününüzü aldık, işleme alıyoruz." },
  processing: { label: "İşlemde",      color: "#06b6d4", icon: Wrench, desc: "Ürün değerlendirme aşamasında." },
  resolved:   { label: "Çözümlendi",  color: "#00ff41", icon: CheckCircle, desc: "İşleminiz tamamlandı!" },
  rejected:   { label: "Reddedildi",  color: "#ef4444", icon: AlertCircle, desc: "Talebiniz değerlendirme kriterlerini karşılamıyor." },
};

const RESOLUTION_MAP: Record<string, string> = {
  refund: "İade",
  replacement: "Ürün Değişimi",
  repair: "Onarım",
  store_credit: "Mağaza Kredisi",
};

export function Returns() {
  const [view, setView] = useState<"form" | "track">("form");
  const [form, setForm] = useState({ orderId: "", customerName: "", email: "", phone: "", productName: "", reason: "defective", description: "" });
  const [trackCode, setTrackCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [tracked, setTracked] = useState<any>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const r = await fetch(`${BASE}/api/rma`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) { setError(d.error ?? "Hata oluştu"); return; }
      setSuccess(d.rmaCode);
    } catch { setError("Bağlantı hatası."); }
    finally { setLoading(false); }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError(""); setTracked(null);
    try {
      const r = await fetch(`${BASE}/api/rma/track/${trackCode.trim()}`);
      if (!r.ok) { setError("RMA kodu bulunamadı."); return; }
      setTracked(await r.json());
    } catch { setError("Bağlantı hatası."); }
    finally { setLoading(false); }
  };

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2"><div className="w-1 h-6 bg-secondary" /><span className="text-[9px] font-mono text-secondary/50 uppercase tracking-widest">/// TEKDEN GAMING</span></div>
        <h1 className="text-2xl font-black font-mono tracking-wider text-white">İADE & DEĞİŞİM</h1>
        <p className="text-white/40 text-sm mt-1">14 gün içinde koşulsuz iade hakkınızı kullanabilirsiniz</p>
      </div>

      {/* Tab switch */}
      <div className="flex gap-2 mb-6">
        {[{ v: "form", l: "İade/Değişim Başvurusu" }, { v: "track", l: "Başvuru Sorgula" }].map(({ v, l }) => (
          <button key={v} onClick={() => { setView(v as any); setError(""); setSuccess(null); setTracked(null); }}
            className={`flex-1 py-2 text-[10px] font-mono font-black uppercase tracking-widest border transition-colors ${view === v ? "border-primary/50 text-primary bg-primary/5" : "border-white/10 text-white/30 hover:border-white/25"}`}
            style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
            {l}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {view === "form" ? (
          <motion.div key="form" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {success ? (
              <div className="text-center py-12 border border-primary/20 bg-primary/3" style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                <CheckCircle className="h-14 w-14 text-primary mx-auto mb-4" />
                <h2 className="font-mono font-black text-xl text-white mb-2">Başvurunuz Alındı!</h2>
                <p className="text-white/40 text-sm mb-4">RMA kodunuzu saklayın</p>
                <div className="inline-block px-6 py-3 bg-white/5 border border-primary/30 font-mono font-black text-xl text-primary tracking-widest">
                  {success}
                </div>
                <p className="text-white/30 text-xs mt-4 font-mono">Bu kodu kullanarak başvurunuzu takip edebilirsiniz.</p>
                <button onClick={() => { setSuccess(null); setForm({ orderId: "", customerName: "", email: "", phone: "", productName: "", reason: "defective", description: "" }); }} className="mt-4 text-primary/50 text-xs font-mono hover:text-primary transition-colors">
                  Yeni başvuru yap →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 border border-white/8 p-6" style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest border-b border-white/6 pb-2 mb-4">/// BAŞVURU FORMU</div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { k: "orderId", l: "Sipariş No *", p: "TGM-001892", req: true },
                    { k: "productName", l: "Ürün Adı *", p: "ASUS ROG Z790...", req: true },
                    { k: "customerName", l: "Adınız Soyadınız *", p: "Ahmet Yılmaz", req: true },
                    { k: "email", l: "E-posta *", p: "ahmet@email.com", req: true },
                    { k: "phone", l: "Telefon", p: "0532 111 22 33", req: false },
                  ].map(({ k, l, p, req }) => (
                    <div key={k} className={k === "orderId" || k === "productName" ? "col-span-2" : ""}>
                      <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{l}</label>
                      <input required={req} value={(form as any)[k]} onChange={e => set(k, e.target.value)} placeholder={p}
                        className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 font-mono"
                        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                    </div>
                  ))}
                  <div className="col-span-2">
                    <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">İade Nedeni *</label>
                    <select required value={form.reason} onChange={e => set("reason", e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-xs bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 font-mono"
                      style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                      {REASON_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Açıklama</label>
                    <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} placeholder="Sorun hakkında detay verin..."
                      className="mt-1 w-full px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 font-mono resize-none"
                      style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                  </div>
                </div>
                {error && <p className="text-secondary text-xs font-mono">{error}</p>}
                <button type="submit" disabled={loading} className="w-full py-3 font-mono font-black text-xs uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2" style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><RotateCcw className="h-4 w-4" /> İade Başvurusu Yap</>}
                </button>
              </form>
            )}
          </motion.div>
        ) : (
          <motion.div key="track" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <form onSubmit={handleTrack} className="flex gap-2">
              <input value={trackCode} onChange={e => setTrackCode(e.target.value)} placeholder="RMA-119234-A1B" required
                className="flex-1 px-3 py-2 text-xs bg-white/4 border border-white/10 text-white/80 placeholder:text-white/25 outline-none focus:border-primary/50 font-mono"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }} />
              <button type="submit" disabled={loading} className="px-4 py-2 font-mono font-black text-xs text-black bg-primary hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center gap-1.5" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />} Sorgula
              </button>
            </form>
            {error && <p className="text-secondary text-xs font-mono">{error}</p>}
            {tracked && (() => {
              const st = STATUS_MAP[tracked.status] ?? STATUS_MAP.pending;
              const Icon = st.icon;
              return (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border border-white/10 p-5 space-y-4" style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-primary">{tracked.rmaCode}</span>
                    <span className="flex items-center gap-1.5 px-2 py-1 text-[9px] font-black font-mono" style={{ color: st.color, background: `${st.color}10`, border: `1px solid ${st.color}30` }}>
                      <Icon className="h-3 w-3" />{st.label}
                    </span>
                  </div>
                  <p className="text-xs text-white/50 font-mono">{st.desc}</p>
                  <div className="grid grid-cols-2 gap-3 text-[9px] font-mono">
                    {[
                      { l: "Sipariş No", v: tracked.orderId },
                      { l: "Ürün", v: tracked.productName },
                      { l: "Tarih", v: new Date(tracked.createdAt).toLocaleDateString("tr-TR") },
                      ...(tracked.resolution ? [{ l: "Çözüm", v: RESOLUTION_MAP[tracked.resolution] ?? tracked.resolution }] : []),
                      ...(tracked.adminNote ? [{ l: "Admin Notu", v: tracked.adminNote }] : []),
                    ].map(({ l, v }) => (
                      <div key={l} className="p-2.5 border border-white/6" style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                        <div className="text-white/25 text-[7px] uppercase tracking-widest mb-0.5">{l}</div>
                        <div className="text-white/70 font-black">{v}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── İade Süreci Akış Şeması ── */}
      <div className="mt-8 border border-white/6 p-5" style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
        <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-5">/// İADE SÜRECİ</div>
        <div className="relative">
          <div className="absolute top-5 left-[calc(10%-6px)] right-[calc(10%-6px)] h-px" style={{ background: "linear-gradient(90deg,rgba(0,255,65,0.3),rgba(59,130,246,0.3),rgba(245,158,11,0.3),rgba(167,139,250,0.3),rgba(0,255,65,0.3))" }} />
          <div className="grid grid-cols-5 gap-1 relative z-10">
            {[
              { step: 1, label: "Başvuru", desc: "Formu doldur", color: "#00ff41", icon: "📋" },
              { step: 2, label: "Onay",    desc: "1-2 iş günü", color: "#3b82f6", icon: "✅" },
              { step: 3, label: "Kargo",   desc: "Etiketi al",  color: "#f59e0b", icon: "📦" },
              { step: 4, label: "İnceleme",desc: "3-5 gün",    color: "#a78bfa", icon: "🔍" },
              { step: 5, label: "Çözüm",   desc: "İade/Değişim",color: "#00ff41",icon: "🎉" },
            ].map(({ step, label, desc, color, icon }) => (
              <div key={step} className="flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 bg-[#0a0a0a]"
                  style={{ borderColor: `${color}50`, boxShadow: `0 0 10px ${color}20` }}>
                  {icon}
                </div>
                <div>
                  <div className="text-[9px] font-black font-mono" style={{ color }}>{label}</div>
                  <div className="text-[7px] text-white/25 mt-0.5">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* SSS kısa */}
        <div className="mt-5 pt-4 border-t border-white/6 space-y-2">
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-3">/// SIK SORULAN SORULAR</div>
          {[
            { q: "Ürün açılmışsa iade olur mu?", a: "Arıza/yanlış ürün durumunda açılmış ürün iade edilebilir. Fikir değişikliği için orijinal ambalaj gerekli." },
            { q: "Kargo ücretini ben mi ödüyorum?", a: "Hayır. Onaylanan iade taleplerinde kargo etiketi tarafımızdan sağlanır, ücret alınmaz." },
            { q: "Para iademim ne zaman gelir?", a: "Ürün kontrolü tamamlandıktan sonra 3-5 iş günü içinde ödeme yönteminize yansıtılır." },
          ].map(({ q, a }) => (
            <details key={q} className="group border border-white/6 bg-white/2" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
              <summary className="flex items-center justify-between px-3 py-2 cursor-pointer text-[9px] font-black font-mono text-white/50 group-open:text-primary/70 transition-colors list-none select-none">
                {q}
                <span className="text-white/20 group-open:rotate-180 transition-transform text-xs">▼</span>
              </summary>
              <div className="px-3 pb-3 text-[9px] text-white/35 font-mono leading-relaxed">{a}</div>
            </details>
          ))}
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        {[
          { icon: RotateCcw, title: "14 Gün İade", desc: "Ürünü açmamış olmanız yeterli", color: "#00ff41" },
          { icon: Package, title: "Hızlı İşlem", desc: "3-5 iş günü içinde çözüm", color: "#3b82f6" },
          { icon: Truck, title: "Kargo İade", desc: "Onay sonrası etiket gönderilir", color: "#f59e0b" },
          { icon: CreditCard, title: "Para İadesi", desc: "3-5 iş günü içinde yansır", color: "#a78bfa" },
        ].map(({ icon: Icon, title, desc, color }) => (
          <div key={title} className="p-3 border border-white/6" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
            <Icon className="h-4 w-4 mb-2" style={{ color }} />
            <div className="font-mono font-black text-[10px] text-white/70">{title}</div>
            <div className="text-[9px] text-white/30 mt-0.5">{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
