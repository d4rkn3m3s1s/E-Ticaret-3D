import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, MapPin, CreditCard, CheckCircle,
  ShieldCheck, Lock, Truck, ArrowLeft, Zap, AlertTriangle,
  Tag, Check
} from "lucide-react";

function CouponInput({ total, onApply, appliedDiscount }: {
  total: number; onApply: (discount: number, couponCode?: string) => void; appliedDiscount: number;
}) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle"|"ok"|"error"|"loading">("idle");
  const [msg, setMsg] = useState("");

  const apply = async () => {
    const trimmed = code.toUpperCase().trim();
    if (!trimmed) return;
    setStatus("loading");
    try {
      const r = await fetch(`${BASE}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed, cartTotal: total }),
      });
      const data = await r.json();
      if (!r.ok) {
        onApply(0);
        setStatus("error");
        setMsg(data.error ?? "Geçersiz kupon kodu.");
      } else {
        const pct = data.type === "percent" ? data.discount : 0;
        onApply(pct, data.code);
        setStatus("ok");
        const label = data.type === "percent"
          ? `%${data.discount} indirim uygulandı — ${Math.round(total * data.discount / 100).toLocaleString("tr-TR")} ₺ tasarruf!`
          : `${data.discountAmount?.toLocaleString("tr-TR") ?? ""} ₺ indirim uygulandı!`;
        setMsg(label);
      }
    } catch {
      setStatus("error");
      setMsg("Kupon doğrulanamadı, lütfen tekrar deneyin.");
    }
  };

  const remove = () => { onApply(0); setStatus("idle"); setCode(""); setMsg(""); };

  return (
    <div className="border border-white/8 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
      <div className="px-3 py-2 border-b border-white/5 flex items-center gap-1.5">
        <Tag className="h-3 w-3 text-primary/50" />
        <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">Kupon Kodu</span>
        {appliedDiscount > 0 && <span className="ml-auto text-[8px] font-black text-primary">%{appliedDiscount} AKTİF</span>}
      </div>
      <div className="p-3">
        {status === "ok" ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0">
                <Check className="h-2.5 w-2.5 text-black" />
              </div>
              <span className="text-[9px] font-mono text-primary">{msg}</span>
            </div>
            <button onClick={remove} className="text-[8px] font-mono text-white/25 hover:text-white/50 transition-colors">Kaldır</button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input value={code} onChange={e => setCode(e.target.value)} onKeyDown={e => e.key === "Enter" && apply()}
                disabled={status === "loading"}
                placeholder="Kupon kodunu girin..." className="flex-1 px-2.5 py-1.5 text-[10px] font-mono bg-black/40 border border-white/8 focus:border-primary/40 text-white/60 placeholder:text-white/15 outline-none transition-colors uppercase tracking-wider disabled:opacity-50"
                style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }} />
              <button onClick={apply} disabled={status === "loading"} className="px-3 py-1.5 text-[9px] font-black text-black bg-primary hover:bg-primary/90 transition-colors uppercase tracking-wider disabled:opacity-60"
                style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                {status === "loading" ? "..." : "Uygula"}
              </button>
            </div>
            {status === "error" && <div className="text-[8px] text-red-400 font-mono mt-1.5">{msg}</div>}
          </>
        )}
      </div>
    </div>
  );
}

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Gaziantep", "Samsun", "Trabzon", "Eskişehir", "Kayseri"];

type DeliveryForm = { name: string; email: string; phone: string; address: string; city: string; zip: string; shipping: string };
type PaymentForm = { method: "card" | "transfer"; cardNumber: string; cardName: string; expiry: string; cvv: string; installment: number };

const STEPS = [
  { id: 1, label: "Teslimat", icon: MapPin },
  { id: 2, label: "Ödeme", icon: CreditCard },
  { id: 3, label: "Onay", icon: CheckCircle },
];

function CheckoutProgressBar({ step }: { step: number }) {
  const pct = step === 1 ? 33 : step === 2 ? 66 : 100;
  return (
    <div className="mb-6 space-y-1">
      <div className="flex justify-between text-[7px] font-mono text-white/15 uppercase tracking-widest">
        <span>Adım {step}/3</span>
        <span>{step === 1 ? "Teslimat bilgileri" : step === 2 ? "Ödeme yöntemi" : "Tamamlandı"}</span>
      </div>
      <div className="h-0.5 w-full bg-white/6 overflow-hidden relative">
        <motion.div
          className="h-full"
          style={{ background: step === 3 ? "#00ff41" : "linear-gradient(90deg,#00ff41,#00d4ff)", boxShadow: "0 0 8px rgba(0,255,65,0.4)" }}
          initial={{ width: "0%" }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function StepIndicator({ current }: { current: number }) {
  const pct = ((current - 1) / (STEPS.length - 1)) * 100;
  return (
    <div className="mb-10">
      <div className="flex items-center justify-center gap-0 mb-4">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const done = current > step.id;
          const active = current === step.id;
          return (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-9 h-9 flex items-center justify-center border-2 transition-all duration-300"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                    background: done ? "#00ff41" : active ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
                    borderColor: done || active ? "#00ff41" : "rgba(255,255,255,0.12)",
                  }}>
                  <Icon className="h-4 w-4" style={{ color: done ? "#000" : active ? "#00ff41" : "rgba(255,255,255,0.25)" }} />
                </div>
                <span className="text-[9px] font-mono font-black uppercase tracking-widest"
                  style={{ color: active ? "#00ff41" : done ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="w-24 h-[1px] mx-2 mb-5 transition-colors duration-300"
                  style={{ background: current > step.id ? "#00ff41" : "rgba(255,255,255,0.08)" }} />
              )}
            </div>
          );
        })}
      </div>
      {/* Progress bar */}
      <div className="max-w-xs mx-auto h-0.5 bg-white/6 overflow-hidden"
        style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
        <div className="h-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, background: "#00ff41", boxShadow: "0 0 8px rgba(0,255,65,0.6)" }} />
      </div>
      <div className="text-center text-[8px] font-mono text-white/20 mt-1">
        Adım {current} / {STEPS.length} — {Math.round(pct)}% tamamlandı
      </div>
    </div>
  );
}

function InputField({ label, placeholder, type = "text", required = true, value, onChange, children }: {
  label: string; placeholder?: string; type?: string; required?: boolean;
  value: string; onChange: (v: string) => void; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">{label}</label>
      {children ?? (
        <input
          type={type} placeholder={placeholder} required={required} value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2.5 text-sm bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
          style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
        />
      )}
    </div>
  );
}

/* ── Step 1: Delivery ── */
function StepDelivery({ form, setForm, onNext }: {
  form: DeliveryForm; setForm: (f: DeliveryForm) => void; onNext: () => void;
}) {
  const set = (k: keyof DeliveryForm) => (v: string) => setForm({ ...form, [k]: v });
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onNext(); };

  return (
    <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-2 p-2.5 border border-primary/10 bg-primary/4 text-[9px] font-mono text-primary/60"
        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
        <span>🔒</span> Tüm bilgileriniz güvenli şifrelenmiş bağlantı ile iletilmektedir.
      </div>
      <div className="grid grid-cols-2 gap-4">
        <InputField label="Ad Soyad" placeholder="Kaan Yılmaz" value={form.name} onChange={set("name")} />
        <InputField label="E-posta" type="email" placeholder="kaan@tekden.com" value={form.email} onChange={set("email")} />
      </div>
      <InputField label="Telefon" placeholder="0532 000 00 00" value={form.phone} onChange={set("phone")} />
      <InputField label="Adres" placeholder="Mahalle, Cadde, Daire" value={form.address} onChange={set("address")} />
      <div className="grid grid-cols-2 gap-4">
        <InputField label="Şehir" value={form.city} onChange={set("city")}>
          <select value={form.city} onChange={(e) => set("city")(e.target.value)} required
            className="w-full px-3 py-2.5 text-sm bg-white/4 border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
            <option value="">Şehir Seç</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </InputField>
        <InputField label="Posta Kodu" placeholder="34000" value={form.zip} onChange={set("zip")} />
      </div>

      <div>
        <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Kargo Seçimi</p>
        {[
          { id: "standard", label: "Standart Teslimat", sub: "2–4 iş günü", price: "Ücretsiz", accent: true },
          { id: "express", label: "Ekspres Teslimat", sub: "Aynı gün (16:00 öncesi sipariş)", price: "39 ₺", accent: false },
        ].map((opt) => (
          <label key={opt.id} className="flex items-center gap-3 p-3 border mb-2 cursor-pointer transition-all"
            style={{
              clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
              borderColor: form.shipping === opt.id ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
              background: form.shipping === opt.id ? "rgba(0,255,65,0.05)" : "transparent",
            }}
            onClick={() => set("shipping")(opt.id)}>
            <input type="radio" name="shipping" checked={form.shipping === opt.id} onChange={() => {}} className="accent-primary" />
            <div className="flex-1">
              <div className="text-xs font-bold text-white/70">{opt.label}</div>
              <div className="text-[10px] text-white/30">{opt.sub}</div>
            </div>
            <span className={`text-xs font-mono font-black ${form.shipping === opt.id ? "text-primary" : "text-white/50"}`}>{opt.price}</span>
          </label>
        ))}
      </div>

      <button type="submit"
        className="w-full py-3.5 font-mono font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 mt-2"
        style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
        Ödemeye Devam Et <ChevronRight className="h-4 w-4" />
      </button>
    </motion.form>
  );
}

/* ── Step 2: Payment ── */
function StepPayment({ payment, setPayment, onConfirm, onBack, submitting, error }: {
  payment: PaymentForm; setPayment: (f: PaymentForm) => void;
  onConfirm: () => void; onBack: () => void;
  submitting: boolean; error: string | null;
}) {
  const set = (k: keyof PaymentForm) => (v: any) => setPayment({ ...payment, [k]: v });
  const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})/g, "$1 ").trim();
  const formatExpiry = (v: string) => v.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2");

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onConfirm(); };

  return (
    <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit} className="space-y-5">

      <div>
        <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Ödeme Yöntemi</p>
        <div className="flex gap-2">
          {[
            { id: "card" as const, label: "Kredi / Banka Kartı", icon: CreditCard },
            { id: "transfer" as const, label: "Havale / EFT", icon: Truck },
          ].map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => set("method")(id)}
              className="flex-1 flex items-center gap-2 px-3 py-2.5 text-xs font-bold border transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))",
                background: payment.method === id ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.02)",
                borderColor: payment.method === id ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)",
                color: payment.method === id ? "#00ff41" : "rgba(255,255,255,0.4)",
              }}>
              <Icon className="h-4 w-4 shrink-0" /> {label}
            </button>
          ))}
        </div>
      </div>

      {payment.method === "card" && (
        <>
          <div className="relative h-44 p-5 overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #0a1a0a 0%, #0d0d14 50%, #0a0a0a 100%)",
              clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
              border: "1px solid rgba(0,255,65,0.2)",
            }}>
            <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,255,65,0.02)_10px,rgba(0,255,65,0.02)_11px)]" />
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-primary/5 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-xs text-primary/60 tracking-widest">TEKDEN GAMING PAY</span>
                <div className="flex -space-x-2">
                  <div className="w-7 h-7 rounded-full bg-secondary/60" />
                  <div className="w-7 h-7 rounded-full bg-secondary/40" />
                </div>
              </div>
              <div className="font-mono font-bold text-xl text-white/60 tracking-[0.15em]">
                {payment.cardNumber || "•••• •••• •••• ••••"}
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[8px] text-white/25 uppercase mb-0.5">Kart Sahibi</div>
                  <div className="font-mono text-sm text-white/70">{payment.cardName || "AD SOYAD"}</div>
                </div>
                <div>
                  <div className="text-[8px] text-white/25 uppercase mb-0.5">Son Kull.</div>
                  <div className="font-mono text-sm text-white/70">{payment.expiry || "MM/YY"}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <InputField label="Kart Numarası" value={payment.cardNumber} onChange={(v) => set("cardNumber")(formatCard(v))} placeholder="0000 0000 0000 0000" />
            <InputField label="Kart Üzerindeki İsim" value={payment.cardName} onChange={(v) => set("cardName")(v.toUpperCase())} placeholder="KAAN YILMAZ" />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Son Kullanma" value={payment.expiry} onChange={(v) => set("expiry")(formatExpiry(v))} placeholder="AA/YY" />
              <InputField label="CVV" value={payment.cvv} onChange={(v) => set("cvv")(v.replace(/\D/g, "").slice(0, 3))} placeholder="•••" type="password" />
            </div>
          </div>

          {/* Card brand detection */}
          {payment.cardNumber.length >= 2 && (
            <div className="flex items-center gap-2 text-[9px] font-mono text-white/30 py-1">
              <span>
                {payment.cardNumber.startsWith("4") ? "💳 Visa" :
                 payment.cardNumber.startsWith("5") ? "💳 Mastercard" :
                 payment.cardNumber.startsWith("3") ? "💳 Amex" :
                 "💳 Kart"}
              </span>
              {payment.cardNumber.replace(/\s/g, "").length === 16 && (
                <span className="text-primary/60 font-black">✓ Geçerli format</span>
              )}
            </div>
          )}

          <div>
            <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Taksit Seçeneği</p>
            <div className="grid grid-cols-3 gap-2">
              {[1, 3, 6, 9, 12, 18].map((n) => (
                <label key={n} className="flex items-center gap-2 p-2 border cursor-pointer hover:border-primary/30 transition-colors text-[10px] font-mono text-white/40"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    borderColor: payment.installment === n ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                    color: payment.installment === n ? "#00ff41" : undefined,
                  }}>
                  <input type="radio" name="installment" className="accent-primary" checked={payment.installment === n} onChange={() => set("installment")(n)} />
                  {n === 1 ? "Peşin" : `${n} Taksit`}
                </label>
              ))}
            </div>
          </div>
        </>
      )}

      {payment.method === "transfer" && (
        <div className="p-4 border border-white/8 bg-white/2 space-y-2"
          style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
          <p className="text-xs font-bold text-white/50 mb-3">Havale Bilgileri</p>
          {[
            { label: "Banka", value: "Garanti BBVA" },
            { label: "IBAN", value: "TR12 3456 7890 1234 5678 9012 34" },
            { label: "Hesap Adı", value: "Tekden Gaming A.Ş." },
            { label: "Açıklama", value: "Sipariş numaranızı yazın" },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-xs border-b border-white/5 pb-1.5">
              <span className="text-white/30 font-mono">{label}</span>
              <span className="text-white/70 font-bold">{value}</span>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 border border-red-500/30 bg-red-500/6 text-[11px] text-red-400"
          style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
        </div>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onBack}
          className="px-5 py-3 text-xs font-black uppercase tracking-wider border border-white/12 text-white/40 hover:border-white/25 transition-colors flex items-center gap-1.5"
          style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Geri
        </button>
        <button type="submit" disabled={submitting}
          className="flex-1 py-3.5 font-mono font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))", boxShadow: "0 0 20px rgba(0,255,65,0.2)" }}>
          {submitting ? <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> İşleniyor...</> : <><Lock className="h-4 w-4" /> Siparişi Onayla</>}
        </button>
      </div>
    </motion.form>
  );
}

/* ── Step 3: Confirmation ── */
function StepConfirmation({ orderId, total }: { orderId: string; total: number }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 border border-primary/20 animate-ping" style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }} />
        <div className="w-24 h-24 flex items-center justify-center border-2 border-primary bg-primary/10 mx-auto"
          style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
          <CheckCircle className="h-12 w-12 text-primary" style={{ filter: "drop-shadow(0 0 8px rgba(0,255,65,0.6))" }} />
        </div>
      </div>

      <div className="font-mono font-black text-2xl text-white mb-1">SİPARİŞİNİZ ALINDI!</div>
      <div className="text-sm text-white/40 mb-6">Ödemeniz başarıyla gerçekleşti. Teşekkür ederiz!</div>

      <div className="border border-primary/20 bg-primary/4 p-5 mb-6 text-left"
        style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
        <div className="grid grid-cols-2 gap-y-3">
          {[
            { label: "Sipariş No", value: orderId },
            { label: "Toplam", value: `${total.toLocaleString("tr-TR")} ₺` },
            { label: "Tahmini Teslimat", value: "2–4 İş Günü" },
            { label: "Durum", value: "İşleme Alındı ✓" },
          ].map(({ label, value }) => (
            <div key={label}>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-wider">{label}</div>
              <div className="text-sm font-bold text-white/80 mt-0.5 font-mono">{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 justify-center text-xs text-white/30 mb-4">
        <Zap className="h-3.5 w-3.5 text-primary/50" />
        Sipariş bilgileri e-posta adresinize gönderildi.
      </div>

      {/* Loyalty Points Earned */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
        className="flex items-center gap-3 p-4 border border-amber-500/25 bg-amber-500/5 mb-4 mx-auto max-w-sm"
        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
        <div className="text-2xl shrink-0">⭐</div>
        <div className="flex-1">
          <div className="text-[9px] font-mono text-amber-300/60 uppercase tracking-wider">Kazanılan Sadakat Puanı</div>
          <div className="text-xl font-black font-mono text-amber-400">{Math.floor(total / 10).toLocaleString("tr-TR")} <span className="text-sm font-bold">puan</span></div>
          <div className="text-[8px] text-amber-300/40 font-mono">Bir sonraki alışverişinizde kullanabilirsiniz</div>
        </div>
        <div className="text-right">
          <div className="text-[8px] text-amber-400/40 font-mono">= {Math.floor(total / 100).toLocaleString("tr-TR")} ₺</div>
          <div className="text-[7px] text-white/20 font-mono">değerinde indirim</div>
        </div>
      </motion.div>

      {/* Referral nudge after order */}
      <div className="flex items-center gap-3 p-3 border border-white/6 bg-white/2 mb-6 mx-auto max-w-sm"
        style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
        <span className="text-lg shrink-0">🎁</span>
        <div className="flex-1 min-w-0">
          <div className="text-[9px] font-black text-white/50 uppercase tracking-wider">Arkadaşını Davet Et</div>
          <div className="text-[8px] text-white/25">Her başarılı alışverişte 150₺ kazan</div>
        </div>
        <button onClick={() => navigator.clipboard.writeText(window.location.origin + "?ref=TEKDEN")}
          className="text-[8px] font-mono font-black text-primary/60 hover:text-primary border border-primary/20 px-2 py-1 transition-colors shrink-0"
          style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
          Link Kopyala
        </button>
      </div>

      <div className="flex gap-3 justify-center">
        <Link href="/order-tracking">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-wider border border-primary/30 text-primary hover:bg-primary/8 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            Siparişi Takip Et
          </button>
        </Link>
        <Link href="/products">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            Alışverişe Devam →
          </button>
        </Link>
      </div>
    </motion.div>
  );
}

export function Checkout() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const [step, setStep] = useState(1);
  const [, navigate] = useLocation();
  const [delivery, setDelivery] = useState<DeliveryForm>({
    name: "", email: "", phone: "", address: "", city: "", zip: "", shipping: "standard",
  });
  const [payment, setPayment] = useState<PaymentForm>({
    method: "card", cardNumber: "", cardName: "", expiry: "", cvv: "", installment: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  const total = cart?.total ?? 0;

  const handleConfirm = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const r = await fetch(`${BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: delivery.name,
          customerEmail: delivery.email,
          customerPhone: delivery.phone,
          city: delivery.city,
          address: delivery.address,
          paymentMethod: payment.method === "card" ? `Kredi Kartı (${payment.installment === 1 ? "Peşin" : payment.installment + " Taksit"})` : "Havale/EFT",
          items: cart?.items ?? [],
          total,
          shipping: delivery.shipping,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Sipariş oluşturulamadı");
      setCreatedOrderId(data.orderId);
      setStep(3);
      setTimeout(() => navigate("/order-success"), 4000);
    } catch (err: any) {
      setSubmitError(err?.message ?? "Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/cart">
          <button className="flex items-center gap-1.5 text-xs text-white/30 hover:text-primary transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Sepete Dön
          </button>
        </Link>
        <div className="flex items-center gap-2 ml-4">
          <Lock className="h-4 w-4 text-primary/60" />
          <h1 className="font-mono font-black text-xl tracking-wider text-white">GÜVENLİ ÖDEME</h1>
        </div>
      </div>

      <CheckoutProgressBar step={step} />
      <StepIndicator current={step} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="border border-white/8 bg-[#0a0a0a] p-6"
            style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
            <AnimatePresence mode="wait">
              {step === 1 && <StepDelivery key="delivery" form={delivery} setForm={setDelivery} onNext={() => setStep(2)} />}
              {step === 2 && <StepPayment key="payment" payment={payment} setPayment={setPayment} onConfirm={handleConfirm} onBack={() => setStep(1)} submitting={submitting} error={submitError} />}
              {step === 3 && <StepConfirmation key="confirm" orderId={createdOrderId} total={total} />}
            </AnimatePresence>
          </div>
        </div>

        {step < 3 && (
          <div className="space-y-4">
            <div className="border border-white/8 bg-[#0a0a0a]"
              style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
              <div className="px-4 py-3 border-b border-white/6 bg-white/2">
                <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">/// SİPARİŞ ÖZETİ</span>
              </div>
              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {cart?.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black/60 flex items-center justify-center border border-white/5 shrink-0">
                      <img src={item.productImageUrl} alt={item.productName} className="max-w-full max-h-full object-contain p-0.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-white/60 line-clamp-1">{item.productName}</p>
                      <p className="text-[9px] text-white/30">× {item.quantity}</p>
                    </div>
                    <span className="text-xs font-mono font-black text-white/60 shrink-0">{item.subtotal.toLocaleString("tr-TR")} ₺</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/6 p-4 space-y-2">
                <div className="flex justify-between text-xs text-white/35">
                  <span>Ara Toplam</span><span className="font-mono">{total.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between text-xs text-white/35">
                  <span>Kargo</span><span className="font-mono text-primary">{delivery.shipping === "express" ? "39 ₺" : "Ücretsiz"}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-white/6">
                  <span className="text-white/60">Toplam</span>
                  <span className="font-mono" style={{ color: "#00ff41" }}>{(total + (delivery.shipping === "express" ? 39 : 0)).toLocaleString("tr-TR")} ₺</span>
                </div>
                {/* Estimated delivery */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                  <Truck className="h-3 w-3 text-primary/40 shrink-0" />
                  <div className="text-[9px] font-mono text-white/25">
                    Tahmini Teslim: <span className="text-primary/60 font-black">
                      {(() => {
                        const d = new Date();
                        d.setDate(d.getDate() + (delivery.shipping === "express" ? 1 : 3));
                        return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" });
                      })()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Coupon code */}
            <CouponInput total={total} onApply={(disc) => setAppliedDiscount(disc)} appliedDiscount={appliedDiscount} />

            {/* Discount summary */}
            {appliedDiscount > 0 && (
              <div className="p-3 border border-primary/20 bg-primary/5 flex items-center justify-between"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                <span className="text-[9px] font-mono text-primary/70">Kupon İndirimi</span>
                <span className="text-[11px] font-black font-mono text-primary">−{Math.round(total * appliedDiscount / 100).toLocaleString("tr-TR")} ₺</span>
              </div>
            )}

            {/* Security badges */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { icon: "🔒", label: "256-bit SSL" },
                { icon: "🛡️", label: "PCI DSS" },
                { icon: "🏦", label: "3D Secure" },
              ].map(({ icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1 py-2 border border-white/5 bg-white/2"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  <span className="text-lg">{icon}</span>
                  <span className="text-[7px] font-mono font-black text-white/30 uppercase tracking-widest">{label}</span>
                </div>
              ))}
            </div>

            {/* Trust badges */}
            <div className="space-y-2 border border-white/5 p-3"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest mb-2">/// Güvenli Alışveriş</div>
              {[
                { icon: ShieldCheck, label: "256-bit SSL Şifrelemesi" },
                { icon: Lock, label: "3D Secure Ödeme" },
                { icon: Truck, label: "Ücretsiz Kargo & İade" },
                { icon: Zap, label: "Anlık Sipariş Onayı" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5 text-[10px] text-white/25">
                  <Icon className="h-3.5 w-3.5 text-primary/40 shrink-0" />{label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
