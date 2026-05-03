import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Tag, Zap, Clock, ShoppingCart, Star, ChevronRight, Flame, TrendingDown,
  Copy, Check, ArrowRight, Timer, BarChart3, Gift, Percent, Bell,
} from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { FlashDealGrid } from "@/components/FlashDealGrid";
import { CyberSearchFilter } from "@/components/CyberSearchFilter";
import { CyberGiftGuide } from "@/components/CyberGiftGuide";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
async function apiFetch(path: string) {
  const r = await fetch(`${BASE}/api/${path}`);
  if (!r.ok) throw new Error(`API error: ${r.status}`);
  return r.json();
}

const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

// ── Countdown ─────────────────────────────────────────────────────────────────
function CountdownTimer({ totalSeconds, color = "white" }: { totalSeconds: number; color?: string }) {
  const [secs, setSecs] = useState(totalSeconds);
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  const units = [{ v: h, l: "SA" }, { v: m, l: "DK" }, { v: s, l: "SN" }];
  return (
    <div className="flex items-center gap-1.5">
      {units.map((u, i) => (
        <span key={i} className="flex items-end gap-0.5">
          <span className="flex flex-col items-center">
            <span className="font-mono font-black text-lg leading-none px-2 py-1.5 bg-black/60 border"
              style={{ color, borderColor: `${color}30`, clipPath: clip(4), minWidth: "2.4rem", textAlign: "center" }}>
              {u.v}
            </span>
            <span className="text-[7px] font-mono text-white/30 mt-0.5">{u.l}</span>
          </span>
          {i < 2 && <span className="text-white/40 font-black mb-3">:</span>}
        </span>
      ))}
    </div>
  );
}

// ── Kupon Kopyalama ───────────────────────────────────────────────────────────
function CouponCard({ code, desc, color, expires, sub }: { code: string; desc: string; color: string; expires: string; sub?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="p-5 border relative overflow-hidden group transition-all hover:scale-[1.01]"
      style={{ clipPath: clip(12), borderColor: copied ? `${color}60` : `${color}30`, background: copied ? `${color}10` : `${color}06`, transition: "all 0.3s" }}>
      <div className="absolute top-0 inset-x-0 h-px opacity-60 transition-opacity group-hover:opacity-100" style={{ background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2" style={{ borderColor: color }} />
      <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full blur-3xl pointer-events-none" style={{ background: `${color}08` }} />
      <div className="flex items-start justify-between gap-4 relative">
        <div className="flex items-center gap-3">
          <div className="p-2.5 border" style={{ borderColor: `${color}30`, background: `${color}10`, clipPath: clip(5) }}>
            <Percent className="h-4 w-4" style={{ color }} />
          </div>
          <div>
            <div className="font-mono font-black text-xl tracking-widest" style={{ color }}>{code}</div>
            <div className="text-xs text-white/40 mt-0.5">{desc}</div>
            {sub && <div className="text-[9px] font-mono text-white/20 mt-0.5">{sub}</div>}
            <div className="text-[8px] font-mono text-white/20 mt-1">{expires}</div>
          </div>
        </div>
        <button onClick={copy}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-[9px] font-black uppercase tracking-wider border hover:opacity-80 transition-all"
          style={{ clipPath: clip(4), borderColor: copied ? `${color}70` : `${color}30`, color: copied ? color : `${color}90`, background: copied ? `${color}15` : "transparent" }}>
          <AnimatePresence mode="wait">
            {copied
              ? <motion.span key="check" initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="flex items-center gap-1"><Check className="h-3 w-3" /> Kopyalandı!</motion.span>
              : <motion.span key="copy" initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="flex items-center gap-1"><Copy className="h-3 w-3" /> Kopyala</motion.span>}
          </AnimatePresence>
        </button>
      </div>
      <Link href="/cart">
        <div className="mt-4 flex items-center gap-1 text-[9px] font-mono cursor-pointer hover:opacity-80 transition-opacity" style={{ color: `${color}55` }}>
          <ShoppingCart className="h-3 w-3" /> Sepete git ve kodu uygula <ArrowRight className="h-2.5 w-2.5" />
        </div>
      </Link>
    </div>
  );
}

// ── Günün Fırsatı Hero ────────────────────────────────────────────────────────
const DEAL_OF_DAY = {
  title: "GÜNÜN FIRSATI",
  badge: "⚡ 24 SAAT SINIRLI",
  badgeColor: "#ff2200",
  product: "RTX 4090 + Ryzen 9 7950X Bundle",
  sub: "En yüksek performanslı gaming combo. Sınırlı stok — sadece bugün bu fiyata!",
  oldPrice: 189_999,
  newPrice: 159_999,
  discount: 16,
  soldToday: 47,
  targetSold: 100,
  hoursLeft: 23,
  minutesLeft: 41,
  features: ["4K Ultra Gaming", "RTX 4090 24GB VRAM", "Ryzen 9 7950X", "DDR5 RAM Dahil"],
};

const FEATURED_DEALS = [
  { id: 1, badge: "FLASH FIRSAT", badgeColor: "#ff2200", title: "RTX 4090 ile 4K Domin", sub: "Sınırlı süre — Yalnızca 3 adet kaldı!", discount: 15, totalSeconds: 9 * 3600 + 42 * 60 + 16, productCategory: "gpu", score: 98 },
  { id: 2, badge: "BUNDLE DEAL", badgeColor: "#00aaff", title: "CPU + Anakart Kombo", sub: "AMD Ryzen + B650 anakart birlikte alın, %8 ekstra kazan", discount: 8, totalSeconds: 24 * 3600, productCategory: "cpu", score: 74 },
  { id: 3, badge: "SEZON SONU", badgeColor: "#ff9900", title: "RAM & Depolama Temizlik", sub: "Stok bitene kadar — DDR5 setlerde büyük indirim", discount: 20, totalSeconds: 48 * 3600, productCategory: "ram", score: 87 },
];

const DEAL_CATEGORIES = [
  { id: "all", label: "Tümü" },
  { id: "flash", label: "⚡ Flash" },
  { id: "bundle", label: "📦 Bundle" },
  { id: "clearance", label: "🔥 Temizlik" },
];

const FALLBACK_COUPONS = [
  { code: "TEKDEN10", desc: "%10 indirim — Tüm ürünlerde geçerli", color: "#00ff41", expires: "Süresiz geçerli", sub: "Min. sipariş şartı yok" },
  { code: "GAMER5", desc: "%5 ekstra — 2+ ürün alımında geçerli", color: "#00aaff", expires: "Bu ay geçerli", sub: "Yalnızca yeni üyeler" },
  { code: "RTX500", desc: "500₺ indirim — GPU alımlarında", color: "#a78bfa", expires: "30 kullanım kaldı", sub: "Minimum 15.000₺ alışveriş" },
];
const COUPON_COLORS = ["#00ff41","#00aaff","#a78bfa","#f59e0b","#ec4899","#06b6d4"];
function couponColor(i: number) { return COUPON_COLORS[i % COUPON_COLORS.length]; }

function DealAlarmBanner() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const handleSubscribe = () => {
    if (!email.trim()) return;
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 3000);
    setEmail("");
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mb-8 p-4 border border-primary/15 bg-[#0a0d0a] relative overflow-hidden"
      style={{ clipPath: clip(10) }}
    >
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.015) 1px,transparent 1px)", backgroundSize: "20px 20px" }} />
      <div className="relative flex flex-col md:flex-row items-center gap-4">
        <div className="p-3 border border-primary/20 bg-primary/6 shrink-0" style={{ clipPath: clip(8) }}>
          <Bell className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em] mb-0.5">/// FIRSAT ALARMI</div>
          <h3 className="font-mono font-black text-base text-white">İstediğin ürün indirime girince haber al</h3>
          <p className="text-[10px] text-white/30 mt-0.5">Fiyat düşüşlerini kaçırma — kuponla birlikte kullan!</p>
        </div>
        <AnimatePresence mode="wait">
          {subscribed ? (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-4 py-2 bg-primary/15 border border-primary/30 text-primary font-mono font-black text-sm shrink-0"
              style={{ clipPath: clip(6) }}>
              ✓ Kaydedildi!
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex gap-2 shrink-0">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSubscribe()}
                placeholder="e-posta adresiniz"
                className="px-3 py-2 text-xs font-mono bg-[#080808] border border-white/10 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/40 transition-colors w-48"
                style={{ clipPath: clip(5) }}
              />
              <button onClick={handleSubscribe} className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors shrink-0"
                style={{ clipPath: clip(5) }}>
                Abone Ol
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function Deals() {
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState("all");
  const [progress, setProgress] = useState(0);
  const [soldCount, setSoldCount] = useState(DEAL_OF_DAY.soldToday);
  const [apiCoupons, setApiCoupons] = useState<any[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(true);

  const { data: discountedProducts } = useListProducts({ sort: "popular", limit: 16 } as any);
  const { data: popularProducts } = useListProducts({ sort: "popular", limit: 8 } as any);

  const products = discountedProducts?.products?.filter(p => p.originalPrice && p.originalPrice > p.price) ?? [];
  const popular = popularProducts?.products ?? [];

  useEffect(() => {
    apiFetch("coupons/public").then(d => {
      if (Array.isArray(d) && d.length > 0) setApiCoupons(d);
    }).catch(() => {}).finally(() => setCouponsLoading(false));
  }, []);

  // progress bar
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => (p >= 100 ? 0 : p + 0.3));
    }, 80);
    return () => clearInterval(timer);
  }, []);

  // sold count simulator
  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < 0.05) setSoldCount(c => Math.min(c + 1, DEAL_OF_DAY.targetSold));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const soldPct = Math.min(100, (soldCount / DEAL_OF_DAY.targetSold) * 100);

  return (
    <div className="container mx-auto px-4 py-8 pb-20">

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 border border-secondary/30 bg-secondary/8" style={{ clipPath: clip(6) }}>
            <Tag className="h-5 w-5 text-secondary" />
          </div>
          <div>
            <div className="text-[8px] font-mono text-secondary/50 uppercase tracking-[0.3em]">/// KAMPANYALAR</div>
            <h1 className="font-mono font-black text-3xl tracking-wider text-white">FIRSATLAR</h1>
          </div>
        </div>
        <p className="text-sm text-white/35 ml-14">Sınırlı süreli indirimleri, bundle tekliflerini ve sezon kampanyalarını kaçırma.</p>
      </div>

      {/* ── Kampanya Stats Strip ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
        {[
          { label: "Aktif Kampanya", value: FEATURED_DEALS.length, color: "#00ff41", suffix: "" },
          { label: "Max İndirim", value: `%${Math.max(...FEATURED_DEALS.map(d => d.discount))}`, color: "#ff2200", suffix: "" },
          { label: "Ortalama İndirim", value: `%${Math.round(FEATURED_DEALS.reduce((a, d) => a + d.discount, 0) / FEATURED_DEALS.length)}`, color: "#f59e0b", suffix: "" },
          { label: "Flash Fırsat", value: FEATURED_DEALS.filter(d => d.badge === "FLASH FIRSAT").length, color: "#a78bfa", suffix: " adet" },
          { label: "Kupon Kodu", value: FALLBACK_COUPONS.length, color: "#06b6d4", suffix: " aktif" },
        ].map(({ label, value, color, suffix }) => (
          <div key={label} className="border border-white/6 px-4 py-3 text-center" style={{ clipPath: clip(6), background: `${color}06` }}>
            <div className="font-mono font-black text-lg" style={{ color, textShadow: `0 0 10px ${color}40` }}>{value}{suffix}</div>
            <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Live ticker */}
      <div className="overflow-hidden border border-primary/15 bg-black/60 mb-6 relative" style={{ clipPath: clip(8) }}>
        <div className="flex items-center">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-primary/15 shrink-0 border-r border-primary/20">
            <Zap className="h-3 w-3 text-primary animate-pulse" />
            <span className="text-[9px] font-mono font-black text-primary uppercase tracking-widest">CANLI</span>
          </div>
          <div className="flex-1 overflow-hidden py-2.5 px-4">
            <motion.div animate={{ x: [0, -1100] }} transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
              className="flex gap-10 whitespace-nowrap text-[10px] font-mono text-white/40">
              {["⚡ RTX 4090 24GB — %15 indirim — Son 3 adet!", "🔥 AMD Ryzen 7 7800X3D — %12 indirim — Stoklar tükeniyor!", "💥 Corsair H150i Elite — %18 indirim — Bugün son gün!", "⚡ ASUS ROG Maximus Z790 — %10 indirim — 48 saat kaldı!", "🎯 Ücretsiz kargo — 5.000₺ üzeri tüm siparişlerde!", "🏆 Samsung 990 Pro 2TB — %22 indirim!", "⭐ Yeni üye kuponu: YENI15 — %15 indirim!",
                "⚡ RTX 4090 24GB — %15 indirim — Son 3 adet!", "🔥 AMD Ryzen 7 7800X3D — %12 indirim!", "💥 Corsair H150i Elite — %18 indirim!",
              ].map((t, i) => <span key={i}>{t}</span>)}
            </motion.div>
          </div>
          <div className="flex items-center gap-1.5 px-3 text-[8px] font-mono text-white/15 shrink-0 border-l border-white/5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-ping" />
            {new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      </div>

      {/* ═══ GÜNÜN FIRSATI HERO ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-8 overflow-hidden border border-secondary/30 p-6 md:p-8"
        style={{ clipPath: clip(16), background: "linear-gradient(135deg, rgba(255,34,0,0.07) 0%, #080808 60%, rgba(255,34,0,0.03) 100%)" }}
      >
        {/* Top accent line */}
        <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: "linear-gradient(90deg,transparent,#ff2200,transparent)" }} />
        {/* Glow */}
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: "rgba(255,34,0,0.06)" }} />
        <div className="absolute -bottom-10 -right-10 w-60 h-60 rounded-full blur-3xl pointer-events-none" style={{ background: "rgba(255,34,0,0.04)" }} />

        {/* Corner accents */}
        <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-secondary/60" />
        <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-secondary/30" />

        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left content */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 text-[9px] font-black uppercase tracking-widest text-white mb-4"
              style={{ background: DEAL_OF_DAY.badgeColor, clipPath: clip(4) }}>
              <Flame className="h-3 w-3" /> {DEAL_OF_DAY.badge}
            </div>
            <div className="text-[9px] font-mono text-secondary/50 uppercase tracking-widest mb-1">/// GÜNÜN FIRSATI</div>
            <h2 className="font-black text-2xl md:text-3xl text-white mb-2 leading-tight"
              style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
              {DEAL_OF_DAY.product}
            </h2>
            <p className="text-sm text-white/40 mb-5 leading-relaxed">{DEAL_OF_DAY.sub}</p>

            {/* Features */}
            <div className="flex flex-wrap gap-2 mb-5">
              {DEAL_OF_DAY.features.map(f => (
                <span key={f} className="flex items-center gap-1 text-[9px] font-mono text-primary/70 px-2 py-1 border border-primary/20 bg-primary/5"
                  style={{ clipPath: clip(3) }}>
                  <Check className="h-2.5 w-2.5 text-primary" />{f}
                </span>
              ))}
            </div>

            {/* Price */}
            <div className="flex items-end gap-4 mb-5">
              <div>
                <div className="text-[10px] font-mono text-white/30 line-through">{DEAL_OF_DAY.oldPrice.toLocaleString("tr-TR")} ₺</div>
                <div className="font-black text-4xl text-secondary" style={{ textShadow: "0 0 20px rgba(255,34,0,0.4)" }}>
                  {DEAL_OF_DAY.newPrice.toLocaleString("tr-TR")} ₺
                </div>
              </div>
              <div className="pb-1 text-2xl font-black font-mono" style={{ color: DEAL_OF_DAY.badgeColor }}>
                %{DEAL_OF_DAY.discount} İNDİRİM
              </div>
            </div>

            <Link href="/products?category=gpu">
              <button className="w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 font-black text-sm uppercase tracking-widest text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #ff2200, #ff6600)", clipPath: clip(8), boxShadow: "0 0 24px rgba(255,34,0,0.25)" }}>
                <ShoppingCart className="h-4 w-4" /> Hemen Al <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
          </div>

          {/* Right: countdown + sold meter */}
          <div className="space-y-5">
            {/* Countdown */}
            <div className="p-5 border border-secondary/20 bg-black/40" style={{ clipPath: clip(10) }}>
              <div className="flex items-center gap-2 mb-3">
                <Timer className="h-3.5 w-3.5 text-secondary" />
                <span className="text-[9px] font-mono font-black text-secondary/70 uppercase tracking-widest">Kalan Süre</span>
              </div>
              <CountdownTimer
                totalSeconds={DEAL_OF_DAY.hoursLeft * 3600 + DEAL_OF_DAY.minutesLeft * 60}
                color="#ff4422"
              />
            </div>

            {/* Sold meter */}
            <div className="p-5 border border-white/6 bg-black/30" style={{ clipPath: clip(10) }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-3.5 w-3.5 text-secondary" />
                  <span className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest">Bugün Satıldı</span>
                </div>
                <span className="font-black text-secondary font-mono text-sm">{soldCount} / {DEAL_OF_DAY.targetSold}</span>
              </div>
              <div className="h-3 bg-white/5 overflow-hidden mb-1" style={{ clipPath: clip(4) }}>
                <motion.div
                  className="h-full"
                  animate={{ width: `${soldPct}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  style={{ background: "linear-gradient(90deg, #ff2200, #ff6600)", boxShadow: "0 0 8px rgba(255,34,0,0.5)" }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-mono text-white/25">
                <span>0</span>
                <span style={{ color: soldPct > 70 ? "#ff4422" : "rgba(255,255,255,0.25)" }}>{soldPct > 70 ? "⚠️ Tükenmek üzere!" : `${Math.round(soldPct)}% doldu`}</span>
                <span>{DEAL_OF_DAY.targetSold}</span>
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2">
              {[["🚚", "Ücretsiz", "Kargo"], ["🔒", "Güvenli", "Ödeme"], ["⭐", "Garanti", "2 Yıl"]].map(([icon, t, s]) => (
                <div key={t} className="text-center p-2 border border-white/6 bg-white/2" style={{ clipPath: clip(5) }}>
                  <div className="text-lg">{icon}</div>
                  <div className="text-[8px] font-black text-white/60 leading-tight">{t}</div>
                  <div className="text-[7px] text-white/25">{s}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Featured deal banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {FEATURED_DEALS.map((deal, idx) => (
          <motion.div key={deal.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative overflow-hidden border p-5"
            style={{ clipPath: clip(12), borderColor: `${deal.badgeColor}30`, background: `linear-gradient(135deg, ${deal.badgeColor}08 0%, #0a0a0a 100%)` }}
          >
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2" style={{ borderColor: deal.badgeColor }} />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2" style={{ borderColor: `${deal.badgeColor}50` }} />

            <div className="flex items-center justify-between mb-3">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-white"
                style={{ background: deal.badgeColor, clipPath: clip(4) }}>
                <Flame className="h-2.5 w-2.5" /> {deal.badge}
              </div>
              {/* Deal Score */}
              <div className="flex items-center gap-1">
                <div className="relative w-7 h-7">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
                    <circle cx="18" cy="18" r="14" fill="none" stroke={deal.badgeColor} strokeWidth="4"
                      strokeDasharray={`${deal.score} 100`} strokeLinecap="butt" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[7px] font-black" style={{ color: deal.badgeColor }}>{deal.score}</div>
                </div>
                <span className="text-[7px] font-mono text-white/20">Skor</span>
              </div>
            </div>
            <h3 className="font-black text-base text-white mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{deal.title}</h3>
            <p className="text-[10px] text-white/35 mb-4 leading-relaxed">{deal.sub}</p>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="h-3 w-3" style={{ color: deal.badgeColor }} />
                <CountdownTimer totalSeconds={deal.totalSeconds} color={deal.badgeColor} />
              </div>
              <div className="text-xl font-mono font-black" style={{ color: deal.badgeColor }}>%{deal.discount}</div>
            </div>
            <Link href={`/products?category=${deal.productCategory}`}>
              <button className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-white/70 border hover:text-white transition-colors flex items-center justify-center gap-1"
                style={{ borderColor: `${deal.badgeColor}30`, clipPath: clip(6) }}>
                Fırsatı Gör <ChevronRight className="h-3 w-3" />
              </button>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Deals meter */}
      <div className="mb-8 p-4 border border-white/6 bg-[#0a0a0a]" style={{ clipPath: clip(10) }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-3.5 w-3.5 text-secondary" />
            <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">Günlük Fırsat Doluluk Oranı</span>
          </div>
          <span className="text-[10px] font-mono font-black text-secondary">{Math.round(progress)}% dolu</span>
        </div>
        <div className="h-2 bg-white/5 overflow-hidden" style={{ clipPath: clip(4) }}>
          <motion.div className="h-full" style={{ width: `${progress}%`, background: "linear-gradient(90deg,#ff2200,#ff9900)", boxShadow: "0 0 8px rgba(255,34,0,0.4)" }} />
        </div>
        <p className="text-[9px] text-white/20 mt-1.5">Fırsatlar talebe göre dolabilir — hızlı ol!</p>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {DEAL_CATEGORIES.map(cat => (
          <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
            className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider border transition-all"
            style={{
              clipPath: clip(5),
              background: activeCategory === cat.id ? "rgba(255,34,0,0.12)" : "transparent",
              borderColor: activeCategory === cat.id ? "rgba(255,34,0,0.5)" : "rgba(255,255,255,0.08)",
              color: activeCategory === cat.id ? "#ff6644" : "rgba(255,255,255,0.3)",
            }}>
            {cat.label}
          </button>
        ))}
        {products.length > 0 && <span className="ml-auto text-[9px] font-mono text-white/25">{products.length} indirimli ürün</span>}
      </div>

      {/* Flash Deal Grid */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-1.5 border border-primary/30 bg-primary/8" style={{ clipPath: clip(4) }}>
            <Zap className="h-3.5 w-3.5 text-primary" />
          </div>
          <h2 className="font-mono font-black text-xl tracking-wider">FLAŞ FIRSATLAR</h2>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <FlashDealGrid />
      </div>

      {/* Deal Alarm Banner */}
      <DealAlarmBanner />

      {/* Discounted products */}
      {products.length > 0 ? (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-secondary/30 bg-secondary/8" style={{ clipPath: clip(4) }}>
              <Tag className="h-3.5 w-3.5 text-secondary" />
            </div>
            <h2 className="font-mono font-black text-xl tracking-wider">İNDİRİMLİ ÜRÜNLER</h2>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <h2 className="font-mono font-black text-xl tracking-wider">İNDİRİMLİ ÜRÜNLER</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Haftalık Fırsat Takvimi */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-1.5 border border-primary/30 bg-primary/8" style={{ clipPath: clip(4) }}>
            <BarChart3 className="h-3.5 w-3.5 text-primary" />
          </div>
          <h2 className="font-mono font-black text-xl tracking-wider">HAFTALIK FİYAT TAKVİMİ</h2>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((day, i) => {
            const today = new Date().getDay();
            const adjustedToday = today === 0 ? 6 : today - 1;
            const isToday = i === adjustedToday;
            const isPast = i < adjustedToday;
            const deals = [
              { cat: "GPU", pct: 15, color: "#ff2200" },
              { cat: "RAM", pct: 10, color: "#00aaff" },
              { cat: "SSD", pct: 20, color: "#00ff41" },
              { cat: "CPU", pct: 12, color: "#f59e0b" },
              { cat: "Kasa", pct: 18, color: "#a78bfa" },
              { cat: "Monitor", pct: 8, color: "#ec4899" },
              { cat: "Aksesuvar", pct: 25, color: "#06b6d4" },
            ];
            const deal = deals[i];
            return (
              <div key={day} className="relative flex flex-col items-center gap-1.5 p-2.5 border transition-all"
                style={{
                  clipPath: clip(6),
                  borderColor: isToday ? `${deal.color}50` : "rgba(255,255,255,0.06)",
                  background: isToday ? `${deal.color}08` : isPast ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.3)",
                }}>
                {isToday && <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: deal.color, boxShadow: `0 0 8px ${deal.color}` }} />}
                <div className="text-[8px] font-mono font-black uppercase tracking-widest" style={{ color: isToday ? deal.color : isPast ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.35)" }}>{day}</div>
                {isToday && <div className="text-[7px] font-mono text-white/25 uppercase">Bugün</div>}
                <div className="font-mono font-black text-base" style={{ color: isPast ? "rgba(255,255,255,0.2)" : deal.color, textShadow: isToday ? `0 0 10px ${deal.color}60` : "none" }}>%{deal.pct}</div>
                <div className="text-[8px] font-mono text-white/30">{deal.cat}</div>
                {isPast && <div className="absolute inset-0 bg-black/40" style={{ clipPath: clip(6) }} />}
              </div>
            );
          })}
        </div>
        <p className="text-[9px] font-mono text-white/20 text-center mt-2">Her gün farklı kategoride özel indirimler</p>
      </div>

      {/* Kuponlar */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-1.5 border border-primary/30 bg-primary/8" style={{ clipPath: clip(4) }}>
            <Gift className="h-3.5 w-3.5 text-primary" />
          </div>
          <h2 className="font-mono font-black text-xl tracking-wider">İNDİRİM KUPONLARI</h2>
          <div className="flex-1 h-px bg-white/5" />
          <Link href="/cart">
            <span className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors flex items-center gap-1">
              Sepete git <ChevronRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
        {/* Kupon kullanım ipucu */}
        <div className="mb-4 flex items-center gap-2 p-3 border border-primary/10 bg-primary/4 text-[9px] font-mono text-primary/50"
          style={{ clipPath: clip(6) }}>
          <Zap className="h-3 w-3 shrink-0" />
          Kuponu kopyala → Sepete git → Kupon alanına yapıştır → Tasarrufu gör!
        </div>
        {couponsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0,1,2].map(i => <div key={i} className="h-32 border border-white/6 animate-pulse bg-white/2" style={{ clipPath: clip(10) }} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(apiCoupons.length > 0 ? apiCoupons : FALLBACK_COUPONS).map((c, i) => {
              const isApi = apiCoupons.length > 0;
              const desc = isApi
                ? (c.type === "percent" ? `%${c.discount} indirim — ${c.description}` : `${Number(c.discount).toLocaleString("tr-TR")} ₺ indirim — ${c.description}`)
                : c.desc;
              const expires = isApi
                ? (c.usageCount >= c.maxUsage * 0.9 ? "⚠️ Neredeyse doldu!" : `${c.maxUsage - c.usageCount} kullanım kaldı`)
                : c.expires;
              const sub = isApi
                ? (c.minCartAmount > 0 ? `Min. ${Number(c.minCartAmount).toLocaleString("tr-TR")} ₺ alışveriş` : "Min. sipariş şartı yok")
                : c.sub;
              return <CouponCard key={c.code} code={c.code} desc={desc} color={couponColor(i)} expires={expires} sub={sub} />;
            })}
          </div>
        )}
      </div>

      {/* Popular picks */}
      {popular.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-primary/30 bg-primary/8" style={{ clipPath: clip(4) }}>
              <Flame className="h-3.5 w-3.5 text-primary" />
            </div>
            <h2 className="font-mono font-black text-xl tracking-wider">ÇOK SATANLAR</h2>
            <div className="flex-1 h-px bg-white/5" />
            <Link href="/products">
              <button className="text-[9px] font-mono text-primary/50 hover:text-primary transition-colors flex items-center gap-1">
                Tümü <ChevronRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {popular.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* ── En İyi Değer Sıralaması ── */}
      {popular.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-1.5 border border-amber-500/30 bg-amber-500/8" style={{ clipPath: clip(4) }}>
              <Star className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <h2 className="font-mono font-black text-xl tracking-wider">EN İYİ DEĞER SIRALAMALARI</h2>
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[8px] font-mono text-white/20">Fiyat/Performans Algoritması</span>
          </div>
          <div className="border border-white/6 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(12) }}>
            <div className="flex items-center gap-4 px-4 py-2 border-b border-white/5 bg-white/2">
              <span className="w-8 text-[7px] font-mono text-white/20 uppercase">#</span>
              <span className="flex-1 text-[7px] font-mono text-white/20 uppercase">Ürün</span>
              <span className="w-24 text-center text-[7px] font-mono text-white/20 uppercase">Değer Skoru</span>
              <span className="w-20 text-right text-[7px] font-mono text-white/20 uppercase">Fiyat</span>
              <span className="w-14 text-center text-[7px] font-mono text-white/20 uppercase">Puan</span>
            </div>
            {popular.slice(0, 7).map((p: any, i: number) => {
              const score = Math.round(((p.rating ?? 4) / 5) * 60 + Math.min(40, Math.max(0, (1 - p.price / 60000) * 40)));
              const rank = i + 1;
              const medalColor = rank === 1 ? "#f59e0b" : rank === 2 ? "#94a3b8" : rank === 3 ? "#cd7f32" : rank <= 5 ? "#00ff41" : "rgba(255,255,255,0.2)";
              const barColors = ["#f59e0b", "#94a3b8", "#cd7f32", "#00ff41", "#00aaff", "#a78bfa", "#ec4899"];
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-4 px-4 py-3 border-b border-white/4 last:border-0 hover:bg-white/2 transition-colors group"
                >
                  <div className="w-8 shrink-0 flex items-center justify-center">
                    {rank <= 3 ? (
                      <span className="font-black text-base" style={{ color: medalColor }}>
                        {rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"}
                      </span>
                    ) : (
                      <span className="font-mono font-black text-sm text-white/20">#{rank}</span>
                    )}
                  </div>
                  <Link href={`/products/${p.id}`} className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      {p.imageUrl && <img src={p.imageUrl} className="h-8 w-8 object-contain opacity-70 group-hover:opacity-100 transition-opacity shrink-0" />}
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-white/70 group-hover:text-white transition-colors truncate">{p.name}</div>
                        <div className="text-[7px] font-mono text-white/25 uppercase mt-0.5">{p.brand}</div>
                      </div>
                    </div>
                  </Link>
                  <div className="w-24 shrink-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <div className="flex-1 h-1.5 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${score}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }}
                          className="h-full"
                          style={{ background: barColors[i] ?? "#00ff41", boxShadow: `0 0 4px ${barColors[i] ?? "#00ff41"}60` }}
                        />
                      </div>
                      <span className="text-[9px] font-black font-mono shrink-0" style={{ color: barColors[i] ?? "#00ff41" }}>{score}</span>
                    </div>
                    <div className="text-[6px] font-mono text-white/15 uppercase tracking-wider">/ 100</div>
                  </div>
                  <div className="w-20 shrink-0 text-right">
                    <div className="text-[10px] font-black font-mono text-white/70">{(p.price ?? 0).toLocaleString("tr-TR")} ₺</div>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <div className="text-[7px] font-mono text-secondary line-through opacity-50">{(p.originalPrice).toLocaleString("tr-TR")} ₺</div>
                    )}
                  </div>
                  <div className="w-14 shrink-0 flex items-center justify-center gap-0.5">
                    <Star className="h-2.5 w-2.5 text-amber-400 fill-amber-400" />
                    <span className="text-[9px] font-black text-amber-400">{(p.rating ?? 4.5).toFixed(1)}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <p className="text-[8px] font-mono text-white/15 text-center mt-2">Değer skoru: rating ağırlığı + fiyat/performans oranı hesaplanır</p>
        </div>
      )}

      {/* ── Yakında ── */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-1.5 border border-blue-500/30 bg-blue-500/8" style={{ clipPath: clip(4) }}>
            <Clock className="h-3.5 w-3.5 text-blue-400" />
          </div>
          <h2 className="font-mono font-black text-xl tracking-wider">YAKINDA</h2>
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-[8px] font-mono text-white/20">Erken erişim için bildirim al</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "RTX 5090 Serisi", sub: "NVIDIA'nın yeni nesil amiral gemisi", date: "Q3 2026", color: "#00ff41", badge: "LANSMAN" },
            { title: "Ryzen 9 9950X3D", sub: "AMD'nin 3D V-Cache teknolojisi ile", date: "Q4 2026", color: "#ef4444", badge: "YAKINDA" },
            { title: "DDR6 Kitleri", sub: "Bir sonraki nesil bellek teknolojisi", date: "Q1 2027", color: "#a78bfa", badge: "GELİYOR" },
          ].map((item) => (
            <div key={item.title} className="relative p-4 border border-white/8 bg-[#0a0a0a] overflow-hidden"
              style={{ clipPath: clip(10) }}>
              <div className="absolute top-0 right-0 left-0 h-0.5 opacity-40" style={{ background: item.color }} />
              <div className="text-[8px] font-black font-mono px-1.5 py-0.5 w-fit mb-3"
                style={{ background: `${item.color}15`, color: item.color, border: `1px solid ${item.color}30`, clipPath: clip(3) }}>
                {item.badge}
              </div>
              <div className="font-black text-sm text-white/80 mb-1">{item.title}</div>
              <div className="text-[10px] text-white/30 mb-3">{item.sub}</div>
              <div className="flex items-center justify-between">
                <div className="text-[9px] font-mono" style={{ color: item.color }}>{item.date}</div>
                <button
                  onClick={() => toast({ title: "Bildirim Kaydedildi!", description: `${item.title} çıkışında sizi haberdar edeceğiz.` })}
                  className="text-[8px] font-mono text-white/25 hover:text-white/50 border border-white/8 hover:border-white/20 px-2 py-0.5 transition-all"
                  style={{ clipPath: clip(3) }}>
                  Bildirim Al →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Sosyal Paylaşım Teşvik ── */}
      <div className="mb-8 p-5 border border-white/6 bg-[#0a0a0a]" style={{ clipPath: clip(12) }}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 border border-secondary/25 bg-secondary/8" style={{ clipPath: clip(6) }}>
              <span className="text-xl">🎁</span>
            </div>
            <div>
              <div className="font-mono font-black text-sm text-white/80">Arkadaşına Öner, İkisi de Kazan!</div>
              <div className="text-[10px] text-white/30 mt-0.5">Davet linkini paylaş, her başarılı alışverişte 150₺ bonus kazan.</div>
            </div>
          </div>
          <button
            className="shrink-0 px-4 py-2 text-[9px] font-black uppercase tracking-widest border border-secondary/35 text-secondary hover:bg-secondary/10 transition-colors"
            style={{ clipPath: clip(6) }}
            onClick={() => { navigator.clipboard.writeText(window.location.origin + "?ref=TEKDEN"); }}>
            Linki Kopyala
          </button>
        </div>
      </div>

      {/* ── Build Your System CTA ── */}
      <Link href="/build">
        <motion.div
          whileHover={{ scale: 1.005 }}
          transition={{ duration: 0.2 }}
          className="relative overflow-hidden cursor-pointer border border-primary/25 hover:border-primary/50 transition-colors mb-8"
          style={{ clipPath: clip(14), background: "linear-gradient(135deg, rgba(0,255,65,0.05) 0%, #080808 60%, rgba(0,255,65,0.03) 100%)" }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
          <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(0,255,65,0.4),transparent)" }} />
          <div className="absolute top-0 right-[14px] w-3.5 h-3.5 border-t-2 border-r-2 border-primary/40 pointer-events-none" />
          <div className="relative flex items-center justify-between gap-6 px-6 py-5">
            <div className="flex items-center gap-5">
              <div className="p-3 border border-primary/30 bg-primary/8" style={{ clipPath: clip(6) }}>
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest mb-0.5">/// ÖZEL FIRSATIN HAZIR</div>
                <h3 className="font-mono font-black text-base tracking-wider text-white">KENDİ GAMING PC'Nİ YAPILANDIR</h3>
                <p className="text-[10px] text-white/30 mt-0.5">Parça parça seç, uyumluluk kontrolü yap, en iyi fiyata sahip ol.</p>
                <div className="flex gap-3 mt-2 text-[8px] font-mono text-white/20">
                  <span>✓ Uyumluluk kontrolü</span>
                  <span>✓ PSU önerisi</span>
                  <span>✓ FPS tahmini</span>
                </div>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-2 px-4 py-2 border border-primary/35 bg-primary/8 hover:bg-primary/15 transition-colors"
              style={{ clipPath: clip(6) }}>
              <span className="font-mono font-black text-sm text-primary">Başla</span>
              <ArrowRight className="h-4 w-4 text-primary" />
            </div>
          </div>
        </motion.div>
      </Link>
    </div>
  );
}
