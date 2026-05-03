import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  CheckCircle2, ShoppingBag, Home, Package, ArrowRight,
  Truck, ShieldCheck, RotateCcw, Star, Copy, Check, Share2
} from "lucide-react";

import { useGetPopularProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";

function ReferralBox({ orderId }: { orderId: string }) {
  const refCode = "TEKDEN" + orderId.slice(-6);
  const [refCopied, setRefCopied] = useState(false);
  const copyRef = () => {
    navigator.clipboard.writeText(refCode);
    setRefCopied(true);
    setTimeout(() => setRefCopied(false), 2000);
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.65 }}
      className="mb-6 border border-amber-500/20 bg-[#0d0a03] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}
    >
      <div className="h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />
      <div className="px-5 py-3 border-b border-amber-500/10 flex items-center gap-2">
        <Star className="h-3.5 w-3.5 text-amber-400/70" />
        <span className="text-[9px] font-mono font-black text-amber-400/60 uppercase tracking-widest">Arkadaşını Davet Et — İkiniz de Kazanın!</span>
      </div>
      <div className="p-4">
        <p className="text-[10px] text-white/35 mb-3">Bu kodu arkadaşına gönder. İlk alışverişinde <span className="text-amber-400 font-black">%5 indirim</span> kazansın, sen de <span className="text-primary font-black">100₺ bonus</span> kazan!</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 px-3 py-2 bg-black/40 border border-amber-500/20 font-mono font-black text-sm text-amber-300 tracking-widest text-center"
            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
            {refCode}
          </div>
          <button onClick={copyRef}
            className="flex items-center gap-1.5 px-4 py-2 border transition-all font-mono font-black text-[9px] uppercase tracking-widest"
            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))", background: refCopied ? "rgba(245,158,11,0.15)" : "transparent", borderColor: refCopied ? "rgba(245,158,11,0.5)" : "rgba(245,158,11,0.25)", color: refCopied ? "#f59e0b" : "rgba(245,158,11,0.6)" }}>
            {refCopied ? <><Check className="h-3 w-3" /> Kopyalandı!</> : <><Copy className="h-3 w-3" /> Kopyala</>}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const share = () => {
    const url = "https://tekdengaming.com/deals";
    if (navigator.share) {
      navigator.share({ title: "Tekden Gaming", text: "En iyi gaming donanımları burada!", url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
    }
  };
  return (
    <button onClick={share}
      className="flex items-center gap-2 px-4 py-2 border border-primary/30 hover:border-primary/60 hover:bg-primary/8 text-primary transition-all shrink-0"
      style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
      {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
      <span className="text-[9px] font-mono font-black uppercase tracking-widest">{copied ? "Kopyalandı!" : "Paylaş"}</span>
    </button>
  );
}

function generateOrderId() {
  return "TG" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}

const DELIVERY_STEPS = [
  { label: "Sipariş Alındı", done: true, time: "Şimdi" },
  { label: "Hazırlanıyor", done: false, time: "1-2 saat" },
  { label: "Kargoya Verildi", done: false, time: "Bugün" },
  { label: "Yolda", done: false, time: "1-2 gün" },
  { label: "Teslim Edildi", done: false, time: "2-4 gün" },
];

export function OrderSuccess() {
  const [orderId] = useState(generateOrderId);
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(0);
  const [rating, setRating] = useState(0);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingDone, setRatingDone] = useState(false);
  const { data: popular } = useGetPopularProducts();

  useEffect(() => {
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        setCount(c => {
          if (c >= 100) { clearInterval(interval); return 100; }
          return c + 2;
        });
      }, 16);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const copyOrderId = () => {
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Success header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        {/* Animated checkmark */}
        <div className="relative inline-flex items-center justify-center mb-5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
            className="w-24 h-24 flex items-center justify-center border-2 border-primary/50 bg-primary/8 relative"
            style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute inset-0 bg-primary/5"
              style={{ boxShadow: "inset 0 0 30px rgba(0,255,65,0.1)" }}
            />
            <CheckCircle2 className="h-12 w-12 text-primary relative z-10" style={{ filter: "drop-shadow(0 0 12px rgba(0,255,65,0.6))" }} />
          </motion.div>
          {/* Pulse rings */}
          <div className="absolute inset-0 border border-primary/20 animate-ping" style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }} />
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// ÖDEME ONAYLANDI</div>
          <h1 className="font-mono font-black text-4xl tracking-wider text-white mb-2" style={{ textShadow: "0 0 40px rgba(0,255,65,0.2)" }}>
            SİPARİŞ ALINDI!
          </h1>
          <p className="text-white/35 text-sm max-w-md mx-auto">
            Siparişiniz başarıyla oluşturuldu. Kargo takip numaranız e-posta adresinize gönderilecektir.
          </p>
        </motion.div>

        {/* Order ID */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="inline-flex items-center gap-3 mt-5 px-5 py-3 border border-primary/30 bg-primary/5"
          style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}
        >
          <div>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">Sipariş No</div>
            <div className="font-mono font-black text-lg text-primary tracking-widest">{orderId}</div>
          </div>
          <button onClick={copyOrderId} className="p-1.5 border border-white/10 hover:border-primary/40 transition-colors text-white/30 hover:text-primary">
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        {/* Progress tracker */}
        <div className="lg:col-span-2 border border-white/8 bg-[#0a0a0a] overflow-hidden"
          style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
          <div className="px-5 py-3 border-b border-white/6 bg-primary/4 flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-primary" />
            <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">Sipariş Takibi</span>
          </div>
          <div className="p-5">
            {/* Progress bar */}
            <div className="relative mb-6">
              <div className="h-1 bg-white/5 mb-4">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "20%" }}
                  transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
                  className="h-full bg-primary"
                  style={{ boxShadow: "0 0 8px rgba(0,255,65,0.5)" }}
                />
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-3">
              {DELIVERY_STEPS.map((step, i) => (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div className="flex items-center justify-center w-7 h-7 border shrink-0"
                    style={{
                      borderColor: step.done ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.08)",
                      background: step.done ? "rgba(0,255,65,0.12)" : "transparent",
                      clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                    }}>
                    {step.done
                      ? <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                      : <div className="w-2 h-2 rounded-full" style={{ background: i === 1 ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)" }} />
                    }
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-bold" style={{ color: step.done ? "#00ff41" : i === 1 ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)" }}>
                      {step.label}
                    </div>
                  </div>
                  <div className="text-[9px] font-mono" style={{ color: step.done ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.2)" }}>{step.time}</div>
                </motion.div>
              ))}
            </div>

            {/* Estimated delivery */}
            <div className="mt-5 pt-4 border-t border-white/6 flex items-center gap-3 p-3 bg-primary/4 border border-primary/15"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <Truck className="h-4 w-4 text-primary shrink-0" />
              <div>
                <div className="text-[9px] font-mono text-primary/60 uppercase tracking-widest">Tahmini Teslimat</div>
                <div className="font-mono font-black text-sm text-white">2-4 İş Günü</div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Guarantees */}
          {[
            { icon: ShieldCheck, label: "2 Yıl Garanti", sub: "Resmi distribütör güvencesi" },
            { icon: RotateCcw, label: "14 Gün İade", sub: "Koşulsuz iade hakkı" },
            { icon: Package, label: "Özenli Paketleme", sub: "Hasar sigortası dahil" },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="flex items-start gap-3 p-3 border border-white/6 bg-[#0a0a0a]"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <div className="p-1.5 border border-primary/20 bg-primary/6 shrink-0">
                <Icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <div>
                <div className="text-xs font-bold text-white/70">{label}</div>
                <div className="text-[9px] text-white/30">{sub}</div>
              </div>
            </div>
          ))}

          {/* Rate experience */}
          <div className="p-4 border border-white/8 bg-[#0a0a0a] text-center"
            style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
            <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-3">Deneyiminizi Puanlayın</div>
            {ratingDone ? (
              <div className="text-xs font-mono text-primary/70">✓ Değerlendirmeniz alındı, teşekkürler!</div>
            ) : (
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map(s => {
                  const active = s <= (ratingHover || rating);
                  return (
                    <button
                      key={s}
                      onClick={() => { setRating(s); setRatingDone(true); }}
                      onMouseEnter={() => setRatingHover(s)}
                      onMouseLeave={() => setRatingHover(0)}
                      className="hover:scale-125 transition-transform"
                    >
                      <Star className={`h-5 w-5 transition-colors ${active ? "text-amber-400 fill-amber-400" : "text-white/15"}`} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <Link href="/products">
              <button className="w-full py-3 text-[10px] font-black uppercase tracking-widest border border-primary/30 text-primary hover:bg-primary/8 transition-colors flex items-center justify-center gap-2"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <ShoppingBag className="h-3.5 w-3.5" /> Alışverişe Devam Et
              </button>
            </Link>
            <Link href="/">
              <button className="w-full py-2.5 text-[10px] font-black uppercase tracking-widest border border-white/8 text-white/30 hover:text-white transition-colors flex items-center justify-center gap-2"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <Home className="h-3.5 w-3.5" /> Anasayfa
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Social share section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mb-6 border border-primary/15 bg-[#0a0a0a] overflow-hidden"
        style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}
      >
        <div className="px-5 py-3 border-b border-white/6 bg-primary/3 flex items-center gap-2">
          <ShoppingBag className="h-3.5 w-3.5 text-primary/60" />
          <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">Tekden Gaming'i Arkadaşlarınla Paylaş</span>
        </div>
        <div className="p-4 flex items-center gap-3">
          <div className="flex-1 px-3 py-2 bg-black/40 border border-white/8 text-[10px] font-mono text-white/30 truncate"
            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
            tekdengaming.com/deals
          </div>
          <ShareButton />
        </div>
      </motion.div>

      {/* Referral Code */}
      <ReferralBox orderId={orderId} />

      {/* Satisfaction gauge */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mb-10 p-5 border border-white/6 bg-[#0a0a0a]"
        style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest">Müşteri Memnuniyeti</div>
          <div className="font-mono font-black text-lg text-primary">{count}%</div>
        </div>
        <div className="h-2 bg-white/5 overflow-hidden"
          style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
          <div className="h-full transition-all duration-100" style={{ width: `${count}%`, background: "linear-gradient(90deg, #00ff41, #00dd33)", boxShadow: "0 0 10px rgba(0,255,65,0.4)" }} />
        </div>
        <div className="flex justify-between text-[8px] font-mono text-white/15 mt-1.5">
          <span>Son 30 gün</span>
          <span>12,847 müşteri değerlendirmesi</span>
        </div>
      </motion.div>

      {/* Recommended next purchases */}
      {popular && popular.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-5">
            <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// SONRASI İÇİN</div>
            <h2 className="font-mono font-black text-xl tracking-wider">BEĞENEBİLECEKLERİNİZ</h2>
            <Link href="/products">
              <button className="ml-auto flex items-center gap-1 text-[9px] font-mono text-primary/50 hover:text-primary transition-colors">
                Tümünü Gör <ArrowRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
