import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Zap, Shield, ChevronRight, Check, Lock, CreditCard } from "lucide-react";

interface CartItem {
  name: string;
  price: number;
  qty: number;
  image?: string;
}

interface CyberCheckoutProps {
  items?: CartItem[];
  onCheckout?: () => void;
}

const SAMPLE_ITEMS: CartItem[] = [
  { name: "RTX 4080 SUPER 16GB", price: 28999, qty: 1 },
  { name: "Razer DeathAdder V3", price: 2499, qty: 2 },
];

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberCheckout({ items = SAMPLE_ITEMS, onCheckout }: CyberCheckoutProps) {
  const [step, setStep] = useState<"cart" | "processing" | "done">("cart");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 10000 ? 0 : 99;
  const total = subtotal * (1 - discount) + shipping;

  const applyCoupon = () => {
    const coupons: Record<string, number> = { TEKDEN10: 0.1, CYBER20: 0.2, GAMING15: 0.15 };
    if (coupons[coupon.toUpperCase()]) {
      setDiscount(coupons[coupon.toUpperCase()]);
      setCouponApplied(true);
    }
  };

  const handleCheckout = () => {
    setStep("processing");
    setTimeout(() => { setStep("done"); onCheckout?.(); }, 2500);
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-black/40">
        <ShoppingCart className="h-4 w-4 text-primary" />
        <span className="text-[11px] font-black uppercase tracking-widest text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Sipariş Özeti
        </span>
        <div className="ml-auto flex items-center gap-1 text-[7px] font-mono text-white/20">
          <Lock className="h-2.5 w-2.5 text-primary/40" /> SSL Güvenli
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "cart" && (
          <motion.div key="cart" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 space-y-4">
            {/* Items */}
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-2 border border-white/5 bg-white/2" style={{ clipPath: clip(5) }}>
                  <div className="w-8 h-8 flex items-center justify-center bg-white/5 border border-white/8 text-xs" style={{ clipPath: clip(4) }}>
                    🖥️
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[9px] font-bold text-white/70 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.name}</div>
                    <div className="text-[7px] font-mono text-white/25">x{item.qty}</div>
                  </div>
                  <div className="text-[10px] font-black font-mono text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {(item.price * item.qty).toLocaleString("tr-TR")} ₺
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="flex gap-2">
              <input value={coupon} onChange={e => setCoupon(e.target.value)}
                placeholder="Kupon kodu"
                className="flex-1 bg-white/4 border border-white/8 px-3 py-2 text-[9px] font-mono text-white/60 focus:outline-none focus:border-primary/40 placeholder:text-white/15"
                style={{ clipPath: clip(4) }} />
              <button onClick={applyCoupon}
                className="px-3 py-2 text-[8px] font-black uppercase tracking-wide border transition-all"
                style={{
                  clipPath: clip(4),
                  background: couponApplied ? "rgba(0,255,65,0.1)" : "transparent",
                  borderColor: couponApplied ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.1)",
                  color: couponApplied ? "#00ff41" : "rgba(255,255,255,0.4)",
                }}>
                {couponApplied ? <Check className="h-3 w-3" /> : "Uygula"}
              </button>
            </div>
            {couponApplied && (
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                className="text-[8px] font-mono text-primary flex items-center gap-1">
                <Check className="h-2.5 w-2.5" /> Kupon uygulandı! %{Math.round(discount * 100)} indirim
              </motion.div>
            )}

            {/* Price breakdown */}
            <div className="border-t border-white/5 pt-3 space-y-1.5">
              {[
                { label: "Ara Toplam", value: subtotal },
                ...(discount > 0 ? [{ label: `İndirim (%${Math.round(discount * 100)})`, value: -subtotal * discount }] : []),
                { label: "Kargo", value: shipping },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-[8px] font-mono text-white/30">{label}</span>
                  <span className={`text-[9px] font-black font-mono ${value < 0 ? "text-primary" : "text-white/50"}`}
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {value === 0 ? "Ücretsiz" : `${value < 0 ? "-" : ""}${Math.abs(value).toLocaleString("tr-TR")} ₺`}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-white/8 pt-2 mt-2">
                <span className="text-[10px] font-black text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>TOPLAM</span>
                <span className="text-xl font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {Math.round(total).toLocaleString("tr-TR")} ₺
                </span>
              </div>
            </div>

            {/* Checkout button */}
            <motion.button onClick={handleCheckout} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-3.5 flex items-center justify-center gap-2 text-sm font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all"
              style={{ clipPath: clip(8), fontFamily: "'Barlow Condensed',sans-serif", boxShadow: "0 0 25px rgba(0,255,65,0.2)" }}>
              <Zap className="h-4 w-4" />
              Siparişi Tamamla
              <ChevronRight className="h-4 w-4" />
            </motion.button>

            <div className="flex items-center justify-center gap-1.5 text-[7px] font-mono text-white/20">
              <Shield className="h-2.5 w-2.5" /> 256-bit SSL ile güvende
            </div>
          </motion.div>
        )}

        {step === "processing" && (
          <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="p-8 flex flex-col items-center gap-4">
            <motion.div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full"
              animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
            <div className="text-center">
              <div className="text-sm font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>İşleniyor...</div>
              <div className="text-[8px] font-mono text-white/25 mt-1">Ödeme doğrulanıyor</div>
            </div>
          </motion.div>
        )}

        {step === "done" && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="p-8 flex flex-col items-center gap-4">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
              className="w-12 h-12 flex items-center justify-center bg-primary/20 border border-primary/40"
              style={{ clipPath: clip(8) }}>
              <Check className="h-6 w-6 text-primary" />
            </motion.div>
            <div className="text-center">
              <div className="text-lg font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Sipariş Alındı!</div>
              <div className="text-[8px] font-mono text-white/30 mt-1">Onay e-postası gönderildi</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
