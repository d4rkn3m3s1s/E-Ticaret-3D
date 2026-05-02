import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, MapPin, CreditCard, CheckCircle,
  ShieldCheck, Lock, Truck, ArrowLeft, Zap
} from "lucide-react";

const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Konya", "Gaziantep"];

const STEPS = [
  { id: 1, label: "Teslimat", icon: MapPin },
  { id: 2, label: "Ödeme", icon: CreditCard },
  { id: 3, label: "Onay", icon: CheckCircle },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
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
          type={type}
          placeholder={placeholder}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2.5 text-sm bg-white/4 border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
          style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
        />
      )}
    </div>
  );
}

/* ── Step 1: Delivery ── */
function StepDelivery({ onNext }: { onNext: () => void }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", zip: "" });
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onNext(); };

  return (
    <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit} className="space-y-4">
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

      {/* Shipping option */}
      <div>
        <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Kargo Seçimi</p>
        {[
          { label: "Standart Teslimat", sub: "2–4 iş günü", price: "Ücretsiz", accent: false },
          { label: "Ekspres Teslimat", sub: "Aynı gün (16:00 öncesi sipariş)", price: "39 ₺", accent: true },
        ].map((opt, i) => (
          <label key={i} className="flex items-center gap-3 p-3 border mb-2 cursor-pointer transition-all"
            style={{
              clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
              borderColor: i === 0 ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.08)",
              background: i === 0 ? "rgba(0,255,65,0.04)" : "transparent",
            }}>
            <input type="radio" name="shipping" defaultChecked={i === 0} className="accent-primary" />
            <div className="flex-1">
              <div className="text-xs font-bold text-white/70">{opt.label}</div>
              <div className="text-[10px] text-white/30">{opt.sub}</div>
            </div>
            <span className={`text-xs font-mono font-black ${i === 0 ? "text-primary" : "text-white/50"}`}>{opt.price}</span>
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
function StepPayment({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const setC = (k: string) => (v: string) => setCard(p => ({ ...p, [k]: v }));

  const formatCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})/g, "$1 ").trim();
  const formatExpiry = (v: string) => v.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2");

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onNext(); };

  return (
    <motion.form initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      onSubmit={handleSubmit} className="space-y-5">

      {/* Payment method tabs */}
      <div>
        <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Ödeme Yöntemi</p>
        <div className="flex gap-2">
          {[
            { id: "card" as const, label: "Kredi / Banka Kartı", icon: CreditCard },
            { id: "transfer" as const, label: "Havale / EFT", icon: Truck },
          ].map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setMethod(id)}
              className="flex-1 flex items-center gap-2 px-3 py-2.5 text-xs font-bold border transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))",
                background: method === id ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.02)",
                borderColor: method === id ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)",
                color: method === id ? "#00ff41" : "rgba(255,255,255,0.4)",
              }}>
              <Icon className="h-4 w-4 shrink-0" /> {label}
            </button>
          ))}
        </div>
      </div>

      {method === "card" && (
        <>
          {/* Virtual card visual */}
          <div className="relative h-44 p-5 overflow-hidden rounded-none"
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
                {card.number || "•••• •••• •••• ••••"}
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[8px] text-white/25 uppercase mb-0.5">Kart Sahibi</div>
                  <div className="font-mono text-sm text-white/70">{card.name || "AD SOYAD"}</div>
                </div>
                <div>
                  <div className="text-[8px] text-white/25 uppercase mb-0.5">Son Kull.</div>
                  <div className="font-mono text-sm text-white/70">{card.expiry || "MM/YY"}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <InputField label="Kart Numarası" value={card.number} onChange={(v) => setC("number")(formatCard(v))} placeholder="0000 0000 0000 0000" />
            <InputField label="Kart Üzerindeki İsim" value={card.name} onChange={(v) => setC("name")(v.toUpperCase())} placeholder="KAAN YILMAZ" />
            <div className="grid grid-cols-2 gap-3">
              <InputField label="Son Kullanma" value={card.expiry} onChange={(v) => setC("expiry")(formatExpiry(v))} placeholder="AA/YY" />
              <InputField label="CVV" value={card.cvv} onChange={(v) => setC("cvv")(v.replace(/\D/g, "").slice(0, 3))} placeholder="•••" type="password" />
            </div>
          </div>

          {/* Installment options */}
          <div>
            <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest mb-2">/// Taksit Seçeneği</p>
            <div className="grid grid-cols-3 gap-2">
              {[1, 3, 6, 9, 12, 18].map((n) => (
                <label key={n} className="flex items-center gap-2 p-2 border border-white/8 cursor-pointer hover:border-primary/30 transition-colors text-[10px] font-mono text-white/40"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <input type="radio" name="installment" className="accent-primary" defaultChecked={n === 1} />
                  {n === 1 ? "Peşin" : `${n} Taksit`}
                </label>
              ))}
            </div>
          </div>
        </>
      )}

      {method === "transfer" && (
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

      <div className="flex gap-3">
        <button type="button" onClick={onBack}
          className="px-5 py-3 text-xs font-black uppercase tracking-wider border border-white/12 text-white/40 hover:border-white/25 transition-colors flex items-center gap-1.5"
          style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
          <ArrowLeft className="h-3.5 w-3.5" /> Geri
        </button>
        <button type="submit"
          className="flex-1 py-3.5 font-mono font-black text-sm uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))", boxShadow: "0 0 20px rgba(0,255,65,0.2)" }}>
          <Lock className="h-4 w-4" /> Siparişi Onayla
        </button>
      </div>
    </motion.form>
  );
}

/* ── Step 3: Confirmation ── */
function StepConfirmation({ total }: { total: number }) {
  const orderNo = `TG-${Math.floor(100000 + Math.random() * 900000)}`;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
      className="text-center py-4">
      {/* Animated checkmark */}
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
        <div className="w-24 h-24 flex items-center justify-center border-2 border-primary bg-primary/10 mx-auto"
          style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
          <CheckCircle className="h-12 w-12 text-primary" />
        </div>
      </div>

      <div className="font-mono font-black text-2xl text-white mb-1">SİPARİŞİNİZ ALINDI!</div>
      <div className="text-sm text-white/40 mb-6">Tebrikler, ödemen başarıyla gerçekleşti.</div>

      <div className="border border-primary/20 bg-primary/4 p-5 mb-6 text-left"
        style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
        <div className="grid grid-cols-2 gap-y-3">
          {[
            { label: "Sipariş No", value: orderNo },
            { label: "Toplam", value: `${total.toLocaleString("tr-TR")} ₺` },
            { label: "Tahmini Teslimat", value: "2–4 İş Günü" },
            { label: "Durum", value: "İşleme Alındı ✓" },
          ].map(({ label, value }) => (
            <div key={label}>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-wider">{label}</div>
              <div className="text-sm font-bold text-white/80 mt-0.5">{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 justify-center text-xs text-white/30 mb-8">
        <Zap className="h-3.5 w-3.5 text-primary/50" />
        Sipariş bilgileri e-posta adresinize gönderildi.
      </div>

      <div className="flex gap-3 justify-center">
        <Link href="/">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-wider border border-white/12 text-white/50 hover:border-white/25 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            Anasayfaya Dön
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

  const total = cart?.total ?? 0;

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

      <StepIndicator current={step} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="border border-white/8 bg-[#0a0a0a] p-6"
            style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>
            <AnimatePresence mode="wait">
              {step === 1 && <StepDelivery key="delivery" onNext={() => setStep(2)} />}
              {step === 2 && <StepPayment key="payment" onNext={() => { setStep(3); setTimeout(() => navigate("/order-success"), 1800); }} onBack={() => setStep(1)} />}
              {step === 3 && <StepConfirmation key="confirm" total={total} />}
            </AnimatePresence>
          </div>
        </div>

        {/* Order summary sidebar */}
        {step < 3 && (
          <div className="space-y-4">
            <div className="border border-white/8 bg-[#0a0a0a]"
              style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
              <div className="px-4 py-3 border-b border-white/6 bg-white/2">
                <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">/// SİPARİŞ</span>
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
                    <span className="text-xs font-mono font-black text-white/60 shrink-0">
                      {item.subtotal.toLocaleString("tr-TR")} ₺
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/6 p-4 space-y-2">
                <div className="flex justify-between text-xs text-white/35">
                  <span>Ara Toplam</span>
                  <span className="font-mono">{total.toLocaleString("tr-TR")} ₺</span>
                </div>
                <div className="flex justify-between text-xs text-white/35">
                  <span>Kargo</span>
                  <span className="font-mono text-primary">Ücretsiz</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2 border-t border-white/6">
                  <span className="text-white/60">Toplam</span>
                  <span className="font-mono" style={{ color: "#00ff41" }}>{total.toLocaleString("tr-TR")} ₺</span>
                </div>
              </div>
            </div>

            {/* Trust */}
            <div className="space-y-2">
              {[
                { icon: ShieldCheck, label: "256-bit SSL Şifrelemesi" },
                { icon: Lock, label: "3D Secure Ödeme" },
                { icon: Truck, label: "Ücretsiz Kargo & İade" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2.5 text-[10px] text-white/25">
                  <Icon className="h-3.5 w-3.5 text-primary/40 shrink-0" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
