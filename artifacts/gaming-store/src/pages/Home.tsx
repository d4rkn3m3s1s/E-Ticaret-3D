import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  useGetFeaturedProducts,
  useGetNewArrivals,
  useGetPopularProducts,
  useGetReadySystems,
  useGetStoreSummary,
  useListCategories,
  useGetProduct,
  useAddToCart,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart-session";
import { ProductCard } from "@/components/ProductCard";
import { HeroBanner } from "@/components/HeroBanner";
import { FlashDeal } from "@/components/FlashDeal";
import { LeftSidebar } from "@/components/LeftSidebar";
import { CampaignBanners } from "@/components/CampaignBanners";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Zap, ShieldCheck, Truck, Cpu, Star, Layers, Heart, Mail, Bell, Clock, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { getRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { BrandShowcase } from "@/components/BrandShowcase";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ScrollTicker } from "@/components/ScrollTicker";
import { CampaignCountdown } from "@/components/CampaignCountdown";
import { CompareBar } from "@/components/CompareBar";
import { StockNotifyModal } from "@/components/StockNotifyModal";
import { BundleDeals } from "@/components/BundleDeals";
import { MostViewedProducts } from "@/components/MostViewedProducts";
import { FlashSalesBanner } from "@/components/FlashSalesBanner";
import { RecentlySoldTicker } from "@/components/RecentlySoldTicker";
import { FeaturedReviews } from "@/components/FeaturedReviews";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { LiveStockCounter } from "@/components/LiveStockCounter";
import { DailySpotlight } from "@/components/DailySpotlight";
import { PlatformStats } from "@/components/PlatformStats";
import { GamingChallenges } from "@/components/GamingChallenges";
import { TrustBadges } from "@/components/TrustBadges";
import { GamingAchievements } from "@/components/GamingAchievements";
import { CategoryHeroBanner } from "@/components/CategoryHeroBanner";
import { LiveActivityFeed } from "@/components/LiveActivityFeed";
import { GamingNewsletter } from "@/components/GamingNewsletter";
import { FlashSaleCountdown } from "@/components/FlashSaleCountdown";
import { GamingEventsBanner } from "@/components/GamingEventsBanner";
import { BrandShowcaseBanner } from "@/components/BrandShowcaseBanner";
import { ProductTagCloud } from "@/components/ProductTagCloud";
import { TrustSignals } from "@/components/TrustSignals";
import { StatCounter } from "@/components/StatCounter";
import { BannerSlider } from "@/components/BannerSlider";
import { HeroMetrics } from "@/components/HeroMetrics";
import { GlitchText } from "@/components/GlitchText";
import { NewsletterInline } from "@/components/NewsletterInline";
import { RgbDivider } from "@/components/RgbDivider";
import { SaleCountdownBanner } from "@/components/SaleCountdownBanner";
import { LiveTournamentWidget } from "@/components/LiveTournamentWidget";
import { LiveStockTicker } from "@/components/LiveStockTicker";
import { StoreAnnouncement } from "@/components/StoreAnnouncement";
import { HeatmapCalendar } from "@/components/HeatmapCalendar";
import { CategoryQuickNav } from "@/components/CategoryQuickNav";
import { GamingCalendar } from "@/components/GamingCalendar";
import { ProductBundleCard } from "@/components/ProductBundleCard";
import { CyberNewsTickerBar } from "@/components/CyberNewsTickerBar";
import { CyberAIRecommend } from "@/components/CyberAIRecommend";
import { CyberSaleTimer } from "@/components/CyberSaleTimer";
import { CyberParallaxHero } from "@/components/CyberParallaxHero";
import { CyberCategoryShowcase } from "@/components/CyberCategoryShowcase";
import { CyberTrustBadges } from "@/components/CyberTrustBadges";
import { CyberCountdown } from "@/components/CyberCountdown";
import { CyberTopList } from "@/components/CyberTopList";
import { CyberCurrencyWidget } from "@/components/CyberCurrencyWidget";
import { CyberStoreStats } from "@/components/CyberStoreStats";
import { CyberSeasonalBanner } from "@/components/CyberSeasonalBanner";
import { CyberActivePlayers } from "@/components/CyberActivePlayers";
import { CyberProductShowcase } from "@/components/CyberProductShowcase";
import { CyberFAQ } from "@/components/CyberFAQ";
import { CyberNewArrivals } from "@/components/CyberNewArrivals";
import { CyberBrandShowcase } from "@/components/CyberBrandShowcase";
import { CyberDealOfDay } from "@/components/CyberDealOfDay";
import { CyberGameShowcase } from "@/components/CyberGameCard";
import { CyberTechNews } from "@/components/CyberTechNews";
import { CyberTopSellers } from "@/components/CyberTopSellers";
import { CyberYouMightLike } from "@/components/CyberYouMightLike";
import { CyberGiftGuide } from "@/components/CyberGiftGuide";
import { CyberProductReels } from "@/components/CyberProductReels";
import { CyberBudgetBuilder } from "@/components/CyberBudgetBuilder";

const FALLBACK_IMAGE = "/images/placeholder.png";

function RecentlyViewedCard({ id }: { id: number }) {
  const { data: product } = useGetProduct(id, { query: { enabled: !!id, queryKey: ["product", id] } });
  if (!product) return null;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
  return (
    <Link href={`/products/${product.id}`}>
      <div className="group flex items-center gap-3 p-3 bg-[#0d0d0d] border border-white/8 hover:border-primary/40 transition-all cursor-pointer"
        style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
        <div className="w-12 h-12 bg-black/50 flex items-center justify-center shrink-0">
          <img src={product.imageUrl} alt={product.name} className="max-h-full max-w-full object-contain p-1" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[9px] font-mono text-white/30 uppercase">{product.brand}</div>
          <div className="text-xs font-bold text-white/70 group-hover:text-white transition-colors line-clamp-1"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="font-mono font-black text-xs text-primary">{product.price.toLocaleString("tr-TR")} ₺</span>
            {discount > 0 && <span className="text-[9px] bg-secondary text-white px-1 font-black">%{discount}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}

const HOME_BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const LIVE_SALES = [
  { user: "Emre K.", city: "İstanbul", product: "MSI RTX 4090 Suprim X 24G", ago: 2 },
  { user: "Ayşe M.", city: "Ankara", product: "AMD Ryzen 9 7950X3D", ago: 5 },
  { user: "Burak T.", city: "İzmir", product: "ASUS ROG STRIX Z790-F Gaming", ago: 8 },
  { user: "Zeynep D.", city: "Bursa", product: "Samsung 990 Pro 2TB NVMe", ago: 12 },
  { user: "Kaan Ş.", city: "Antalya", product: "Corsair Vengeance 32GB DDR5-6000", ago: 16 },
  { user: "Mert A.", city: "Adana", product: "be quiet! Dark Rock Pro 5", ago: 20 },
  { user: "Selin Y.", city: "Kocaeli", product: "Cooler Master V850 Gold V2", ago: 23 },
  { user: "Tarık Ö.", city: "Gaziantep", product: "Gigabyte AORUS 4080 Super", ago: 27 },
];

function LiveShoppingPopup() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const show = setTimeout(() => setVisible(true), 4000);
    return () => clearTimeout(show);
  }, [dismissed]);

  useEffect(() => {
    if (!visible || dismissed) return;
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx(c => (c + 1) % LIVE_SALES.length);
        setVisible(true);
      }, 700);
    }, 5500);
    return () => clearInterval(cycle);
  }, [visible, dismissed]);

  if (dismissed) return null;
  const sale = LIVE_SALES[idx];
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: -30, y: 8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -20, transition: { duration: 0.25 } }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className="fixed bottom-6 left-4 z-50 max-w-[268px] border border-primary/25 bg-[#080d08]/96 backdrop-blur-md shadow-2xl shadow-black/70"
          style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}
        >
          <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-2 right-2.5 text-white/15 hover:text-white/40 transition-colors text-[10px] leading-none"
            aria-label="Kapat"
          >✕</button>
          <div className="px-3.5 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/12 border border-primary/25 flex items-center justify-center shrink-0 relative">
              <span className="font-mono font-black text-[11px] text-primary">{sale.user[0]}</span>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-primary border-2 border-[#080d08] animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[7px] font-mono font-black text-primary/55 uppercase tracking-[0.2em]">⚡ Canlı Satış</span>
              </div>
              <div className="text-[10px] font-mono font-black text-white/85 leading-tight line-clamp-1">{sale.product}</div>
              <div className="text-[8px] font-mono text-white/25 mt-0.5">{sale.user} · {sale.city} · {sale.ago} dk önce</div>
            </div>
          </div>
          <div className="h-px bg-gradient-to-r from-primary/20 via-transparent to-transparent" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function QuickPicksSection() {
  const { data: featuredProductsRaw } = useGetFeaturedProducts();
  const featuredProducts = Array.isArray(featuredProductsRaw) ? featuredProductsRaw : [];
  const picks = featuredProducts.slice(0, 6);
  if (!picks.length) return null;
  return (
    <section className="container mx-auto px-4 py-2">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {picks.map((p) => (
          <Link key={p.id} href={`/products/${p.id}`}>
            <div className="p-3 bg-[#0d0d0d] border border-white/8 hover:border-primary/40 transition-all"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <div className="text-[8px] font-mono text-primary/50 uppercase mb-1">Öne Çıkan</div>
              <div className="text-xs font-bold text-white/70 line-clamp-2" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
              <div className="mt-2 font-mono font-black text-primary text-sm">{p.price.toLocaleString("tr-TR")} ₺</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await fetch(`${HOME_BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "home" }),
      });
      setDone(true);
      setEmail("");
    } catch {
      setDone(true);
    } finally { setLoading(false); }
  };
  if (done) return (
    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      className="flex items-center justify-center gap-2 px-6 py-3 bg-primary/15 border border-primary/30 text-primary font-mono font-black text-sm mx-auto max-w-sm"
      style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
      ✓ Abone oldunuz — hoş geldiniz!
    </motion.div>
  );
  return (
    <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
      <input
        type="email" value={email} onChange={e => setEmail(e.target.value)} required
        placeholder="e-posta@adresiniz.com"
        className="flex-1 px-4 py-3 text-xs font-mono bg-white/4 border border-white/10 text-white/70 placeholder:text-white/25 outline-none focus:border-primary/40 transition-colors"
        style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}
      />
      <button type="submit" disabled={loading}
        className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors shrink-0 flex items-center gap-1.5 disabled:opacity-60"
        style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
        {loading ? <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" /> : <><Mail className="h-3 w-3" />Abone Ol</>}
      </button>
    </form>
  );
}

function FlashCountdown() {
  const [secs, setSecs] = useState(() => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 0);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  });
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5">
      <Clock className="h-3 w-3 text-secondary/60 shrink-0" />
      {[{ v: h, l: "SA" }, { v: m, l: "DK" }, { v: s, l: "SN" }].map((u, i) => (
        <span key={i} className="flex items-end gap-0.5">
          <span className="flex flex-col items-center">
            <span className="font-mono font-black text-base leading-none px-2 py-1 bg-black/60 border border-secondary/20 text-secondary"
              style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", minWidth: "2rem", textAlign: "center" }}>{u.v}</span>
            <span className="text-[7px] font-mono text-white/25 mt-0.5">{u.l}</span>
          </span>
          {i < 2 && <span className="text-secondary/40 font-black text-sm mb-3">:</span>}
        </span>
      ))}
    </div>
  );
}

function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div className="relative overflow-hidden border border-primary/20 p-6 md:p-8"
      style={{ clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))", background: "linear-gradient(135deg, rgba(0,255,65,0.04) 0%, #080808 60%, rgba(0,255,65,0.02) 100%)" }}>
      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      {/* Glows */}
      <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-primary/6 blur-3xl pointer-events-none" />
      {/* Corner accents */}
      <div className="absolute top-0 right-[16px] w-4 h-4 border-t-2 border-r-2 border-primary/40 pointer-events-none" />
      <div className="absolute bottom-0 left-[16px] w-4 h-4 border-b-2 border-l-2 border-primary/20 pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-center gap-6 md:gap-10">
        {/* Left */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="p-3 border border-primary/30 bg-primary/8"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
            <Bell className="h-7 w-7 text-primary" />
          </div>
          <div>
            <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em] mb-0.5">/// BÜLTEN</div>
            <h3 className="font-mono font-black text-lg tracking-wider text-white">İNDİRİM ALARMINI AKTIFLEŞTIR</h3>
            <p className="text-[10px] text-white/35 mt-0.5 max-w-xs">Özel fırsatlar, stok uyarıları ve flash indirimler — direkt e-postana gelsin.</p>
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 w-full md:max-w-md">
          {submitted ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 px-5 py-3 border border-primary/40 bg-primary/8"
              style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                <svg viewBox="0 0 12 12" className="w-3 h-3"><polyline points="2,6 5,9 10,3" stroke="black" strokeWidth="2" fill="none"/></svg>
              </div>
              <div>
                <div className="text-[11px] font-black text-primary">Kaydınız alındı!</div>
                <div className="text-[9px] text-white/40 font-mono">{email} — En kısa sürede bildirim alacaksınız</div>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-[#0a0a0a] border border-white/10 focus-within:border-primary/40 transition-colors px-3 py-2.5"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                <Mail className="h-3.5 w-3.5 text-white/25 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e-posta@adresin.com"
                  required
                  className="flex-1 bg-transparent text-xs font-mono text-white/70 placeholder:text-white/20 outline-none"
                />
              </div>
              <button type="submit" disabled={loading}
                className="px-5 py-2.5 font-black text-[10px] uppercase tracking-widest text-black bg-primary hover:bg-primary/90 disabled:opacity-60 transition-all flex items-center gap-2"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))", boxShadow: "0 0 16px rgba(0,255,65,0.2)" }}>
                {loading ? <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" /> : <><Bell className="h-3.5 w-3.5" />Abone Ol</>}
              </button>
            </form>
          )}
          <div className="flex items-center gap-4 mt-2.5">
            {["🔒 Spam yok", "📦 Stok uyarısı", "⚡ Flash fırsat bildirimi"].map(t => (
              <span key={t} className="text-[8px] font-mono text-white/20">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureActionCard({ title, sub, href, color, icon: Icon }: { title: string; sub: string; href: string; color: string; icon: any }) {
  return (
    <Link href={href}>
      <div className="p-4 border border-white/8 bg-[#0a0a0a] hover:border-primary/30 transition-colors cursor-pointer group"
        style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
        <div className="flex items-start gap-3">
          <div className="p-2 border shrink-0" style={{ borderColor: `${color}30`, background: `${color}10` }}>
            <Icon className="h-4 w-4" style={{ color }} />
          </div>
          <div className="min-w-0">
            <div className="font-mono font-black text-xs text-white/80 uppercase tracking-widest">{title}</div>
            <div className="text-[9px] text-white/35 mt-1 leading-relaxed">{sub}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function SectionSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array(count)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="flex flex-col space-y-3">
            <Skeleton className="h-[220px] w-full rounded-xl bg-card" />
            <Skeleton className="h-4 w-[80%] bg-card" />
            <Skeleton className="h-4 w-[60%] bg-card" />
          </div>
        ))}
    </div>
  );
}

const brandLogos = [
  { name: "NVIDIA", color: "text-green-400" },
  { name: "AMD", color: "text-red-400" },
  { name: "Intel", color: "text-blue-400" },
  { name: "ASUS ROG", color: "text-red-500" },
  { name: "MSI", color: "text-red-400" },
  { name: "Corsair", color: "text-yellow-400" },
  { name: "Samsung", color: "text-blue-300" },
  { name: "Gigabyte", color: "text-blue-500" },
];

function DealOfTheDay() {
  const { data: featuredRaw } = useGetFeaturedProducts();
  const featured = Array.isArray(featuredRaw) ? featuredRaw : [];
  const addToCartMutation = useAddToCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [secs, setSecs] = useState(() => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 0);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  });
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600).toString().padStart(2, "0");
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");

  const deals = (featured ?? []).filter(p => p.originalPrice && p.originalPrice > p.price).slice(0, 3);
  if (!deals.length) return null;
  const main = deals[0];
  const discount = main.originalPrice
    ? Math.round(((main.originalPrice - main.price) / main.originalPrice) * 100) : 0;
  const taksit = Math.round(main.price / 12);

  const handleAddMainToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: main.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${main.name} sepete eklendi.` });
        },
      }
    );
  };

  return (
    <section className="py-10 container mx-auto px-4">
      <div className="flex items-center gap-3 mb-6">
        <span className="w-1 h-6 bg-amber-500 rounded-full" />
        <h2 className="text-2xl font-mono font-black tracking-tight">GÜNÜN FIRSATI</h2>
        <span className="text-[9px] font-mono font-black px-2 py-0.5 text-black bg-amber-500 animate-pulse"
          style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
          BUGÜNE ÖZEL
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <Clock className="h-3 w-3 text-amber-500/60 shrink-0" />
          {[{ v: h, l: "SA" }, { v: m, l: "DK" }, { v: s, l: "SN" }].map((u, i) => (
            <span key={i} className="flex items-end gap-0.5">
              <span className="flex flex-col items-center">
                <span className="font-mono font-black text-base leading-none px-2 py-1 bg-black/60 border border-amber-500/30 text-amber-400"
                  style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", minWidth: "2rem", textAlign: "center" }}>{u.v}</span>
                <span className="text-[7px] font-mono text-white/25 mt-0.5">{u.l}</span>
              </span>
              {i < 2 && <span className="text-amber-500/40 font-black text-sm mb-3">:</span>}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-4">
        {/* Main deal */}
        <Link href={`/products/${main.id}`}>
          <motion.div whileHover={{ scale: 1.005 }} transition={{ duration: 0.2 }}
            className="relative overflow-hidden border border-amber-500/30 hover:border-amber-500/60 transition-colors cursor-pointer"
            style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))", background: "linear-gradient(135deg,#0d0a00 0%,#0a0a0a 60%,#080808 100%)" }}>
            <div className="absolute inset-0 pointer-events-none"
              style={{ backgroundImage: "linear-gradient(rgba(245,158,11,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(245,158,11,0.02) 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
            <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(245,158,11,0.5),transparent)" }} />
            <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-amber-500/6 blur-3xl pointer-events-none" />
            <div className="flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 relative">
              <div className="relative shrink-0">
                <div className="absolute -top-2 -right-2 z-10 bg-amber-500 text-black font-mono font-black text-sm px-2 py-1"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  %{discount}
                </div>
                <div className="w-36 h-36 md:w-48 md:h-48 flex items-center justify-center bg-black/40 border border-white/8"
                  style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                  <img src={main.imageUrl} alt={main.name} className="max-w-full max-h-full object-contain p-3" />
                </div>
              </div>
              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="text-[9px] font-mono text-amber-400/60 uppercase tracking-widest mb-1">{main.brand} — GÜNÜN FIRSATI</div>
                <h3 className="font-black text-xl text-white leading-snug mb-3"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{main.name}</h3>
                <div className="flex items-end gap-3 justify-center md:justify-start mb-2">
                  <span className="font-mono font-black text-3xl text-amber-400" style={{ textShadow: "0 0 20px rgba(245,158,11,0.4)" }}>
                    {main.price.toLocaleString("tr-TR")} ₺
                  </span>
                  {main.originalPrice && (
                    <span className="text-sm font-mono text-white/30 line-through mb-1">
                      {main.originalPrice.toLocaleString("tr-TR")} ₺
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono text-white/40 mb-4">
                  veya <span className="text-amber-300/70 font-black">12 × {taksit.toLocaleString("tr-TR")} ₺</span> taksit
                </div>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="flex items-center gap-1 text-[9px] font-mono px-2.5 py-1 border border-amber-500/25 text-amber-400/70"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    ✓ Ücretsiz Kargo
                  </span>
                  <span className="flex items-center gap-1 text-[9px] font-mono px-2.5 py-1 border border-amber-500/25 text-amber-400/70"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    ✓ 2 Yıl Garanti
                  </span>
                  <span className="flex items-center gap-1 text-[9px] font-mono px-2.5 py-1 border border-amber-500/25 text-amber-400/70"
                    style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    ✓ Kolay İade
                  </span>
                </div>
              </div>
              <div className="shrink-0 flex flex-col gap-2">
                <button
                  onClick={handleAddMainToCart}
                  disabled={addToCartMutation.isPending}
                  className="px-6 py-3 font-black text-sm uppercase tracking-widest text-black bg-amber-500 hover:bg-amber-400 disabled:opacity-60 transition-colors"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))", boxShadow: "0 0 20px rgba(245,158,11,0.3)" }}>
                  {addToCartMutation.isPending ? "Ekleniyor..." : "Sepete Ekle"}
                </button>
                <Link href={`/products/${main.id}`} onClick={(e) => e.stopPropagation()}>
                  <button className="w-full px-6 py-2.5 font-black text-[10px] uppercase tracking-widest border border-amber-500/30 text-amber-400/70 hover:border-amber-500/60 hover:text-amber-400 transition-colors"
                    style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                    İncele →
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        </Link>
        {/* Side deals */}
        <div className="flex flex-col gap-4">
          {deals.slice(1, 3).map(p => {
            const d = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
            return (
              <Link key={p.id} href={`/products/${p.id}`}>
                <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.15 }}
                  className="relative flex items-center gap-3 p-4 border border-white/8 hover:border-amber-500/30 transition-colors cursor-pointer bg-[#0a0a0a]"
                  style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                  <div className="absolute top-2 left-2 bg-amber-500/20 text-amber-400 font-mono font-black text-[9px] px-1.5 py-0.5 border border-amber-500/30"
                    style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>%{d}</div>
                  <div className="w-16 h-16 flex items-center justify-center bg-black/40 shrink-0">
                    <img src={p.imageUrl} alt={p.name} className="max-w-full max-h-full object-contain p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[8px] font-mono text-white/30 uppercase">{p.brand}</div>
                    <div className="text-xs font-bold text-white/70 line-clamp-2 leading-snug mt-0.5"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono font-black text-sm text-amber-400">{p.price.toLocaleString("tr-TR")} ₺</span>
                      {p.originalPrice && <span className="text-[9px] font-mono text-white/25 line-through">{p.originalPrice.toLocaleString("tr-TR")} ₺</span>}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-500/40 shrink-0" />
                </motion.div>
              </Link>
            );
          })}
          <Link href="/deals">
            <div className="flex items-center justify-center gap-2 py-3 border border-dashed border-white/8 hover:border-amber-500/30 transition-colors text-[10px] font-mono text-white/30 hover:text-amber-400/70 cursor-pointer"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              Tüm Fırsatları Gör <ArrowRight className="h-3 w-3" />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

function TopDealsSection() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`${HOME_BASE}/api/products?sort=discount&limit=6`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (Array.isArray(d?.products)) setDeals(d.products.filter((p: any) => p.originalPrice && p.originalPrice > p.price).slice(0, 6)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && deals.length === 0) return null;

  return (
    <section className="py-10 container mx-auto px-4">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="w-1 h-6 bg-secondary rounded-full" />
          <h2 className="text-2xl font-mono font-black tracking-tight">EN İYİ FIRSATLAR</h2>
          <span className="text-[8px] font-mono font-black px-2 py-0.5 bg-secondary/15 text-secondary border border-secondary/30"
            style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
            İNDİRİMLİ
          </span>
        </div>
        <Link href="/products?sort=discount">
          <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
            Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-48 bg-white/4 border border-white/6 animate-pulse" style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {deals.map((p, i) => {
            const disc = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
            const colors = ["#ff2200","#f59e0b","#00ff41","#3b82f6","#a78bfa","#ec4899"];
            const c = colors[i % colors.length];
            return (
              <Link key={p.id} href={`/products/${p.id}`}>
                <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="group relative border border-white/8 hover:border-white/20 transition-all bg-[#0d0d0d] flex flex-col overflow-hidden"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  <div className="absolute top-0 inset-x-0 h-0.5" style={{ background: c }} />
                  <div className="relative aspect-square bg-black/50 flex items-center justify-center p-3">
                    <img src={p.imageUrl || FALLBACK_IMAGE} alt={p.name} className="w-full h-full object-contain"
                      onError={(e) => { const img = e.currentTarget; if (!img.src.endsWith(FALLBACK_IMAGE)) img.src = FALLBACK_IMAGE; }} />
                    <div className="absolute top-2 left-2 font-mono font-black text-[10px] text-white px-1.5 py-0.5"
                      style={{ background: c, clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                      -%{disc}
                    </div>
                  </div>
                  <div className="p-2.5 flex flex-col flex-1 gap-1">
                    <span className="text-[8px] font-mono text-white/30 uppercase truncate">{p.brand}</span>
                    <span className="text-[11px] font-bold text-white/70 group-hover:text-white transition-colors line-clamp-2"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</span>
                    <div className="mt-auto pt-1">
                      {p.originalPrice && <span className="text-[9px] font-mono text-white/25 line-through block">{p.originalPrice.toLocaleString("tr-TR")} ₺</span>}
                      <span className="font-mono font-black text-sm" style={{ color: "#00ff41" }}>{p.price.toLocaleString("tr-TR")} ₺</span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

const DEFAULT_TICKER = [
  { label: "RTX 4090 — Son 3 Adet", value: "54.999 ₺", color: "rgba(0,255,65,0.7)" },
  { label: "Ryzen 9 7950X3D — Stokta", value: "24.999 ₺", color: "rgba(255,255,255,0.4)" },
  { label: "ASUS ROG Maximus Z790 — İndirimde", value: "17.999 ₺", color: "rgba(255,255,255,0.4)" },
  { label: "Corsair H150i Elite 360mm — Yeni", value: "8.999 ₺", color: "rgba(0,200,255,0.6)" },
  { label: "G.Skill Trident Z5 DDR5 64GB", value: "7.499 ₺", color: "rgba(255,255,255,0.4)" },
  { label: "TEKDEN10 — %10 İndirim Kuponu", value: "AKTİF", color: "rgba(0,255,65,0.6)" },
  { label: "Ücretsiz Kargo — 5000₺ üzeri tüm siparişler", color: "rgba(255,255,255,0.3)" },
];

export function Home() {
  const { data: featuredProductsRaw2, isLoading: featuredLoading } = useGetFeaturedProducts();
  const featuredProducts = Array.isArray(featuredProductsRaw2) ? featuredProductsRaw2 : [];
  const { data: newArrivalsRaw, isLoading: newLoading } = useGetNewArrivals();
  const newArrivals = Array.isArray(newArrivalsRaw) ? newArrivalsRaw : [];
  const { data: popularProductsRaw, isLoading: popularLoading } = useGetPopularProducts();
  const popularProducts = Array.isArray(popularProductsRaw) ? popularProductsRaw : [];
  const { data: readySystemsRaw, isLoading: systemsLoading } = useGetReadySystems();
  const readySystems = Array.isArray(readySystemsRaw) ? readySystemsRaw : [];
  const { data: categoriesRaw, isLoading: categoriesLoading } = useListCategories();
  const categories = Array.isArray(categoriesRaw) ? categoriesRaw : [];
  const { data: summary } = useGetStoreSummary();
  const [recentIds, setRecentIds] = useState<number[]>([]);
  const [tickerItems, setTickerItems] = useState(DEFAULT_TICKER);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [dismissedAnn, setDismissedAnn] = useState<Set<number>>(new Set());
  useEffect(() => { setRecentIds(getRecentlyViewed()); }, []);
  useEffect(() => {
    fetch(`${HOME_BASE}/api/settings`)
      .then(r => r.ok ? r.json() : null).then(d => {
        const ann: string[] = d?.announcements ?? [];
        if (ann.length > 0) {
          setTickerItems(ann.map((t, i) => ({ label: t, color: i % 3 === 0 ? "rgba(0,255,65,0.7)" : i % 3 === 1 ? "rgba(0,200,255,0.5)" : "rgba(255,255,255,0.3)" })));
        }
      }).catch(() => {});
    fetch(`${HOME_BASE}/api/announcements`)
      .then(r => r.ok ? r.json() : [])
      .then(d => { if (Array.isArray(d)) setAnnouncements(d.filter((a: any) => a.active)); })
      .catch(() => {});
  }, []);

  const visibleAnnouncements = announcements.filter(a => !dismissedAnn.has(a.id));

  return (
    <div className="flex flex-col min-h-screen">
      <CompareBar />

      {/* ── News Ticker ── */}
      <CyberNewsTickerBar />

      {/* ── Duyuru Bandı ── */}
      {visibleAnnouncements.length > 0 && (
        <div className="space-y-px">
          {visibleAnnouncements.slice(0, 3).map((ann: any) => (
            <motion.div
              key={ann.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="relative flex items-center justify-center gap-3 px-4 py-2 text-center"
              style={{ background: ann.bgColor ?? "rgba(0,255,65,0.06)", borderBottom: `1px solid ${ann.color ?? "#00ff41"}25` }}
            >
              {ann.icon && <span className="text-sm shrink-0">{ann.icon}</span>}
              <span className="text-[10px] font-mono font-black" style={{ color: ann.color ?? "#00ff41" }}>
                {ann.message}
              </span>
              {ann.link && ann.linkText && (
                <Link href={ann.link}>
                  <span className="text-[9px] font-mono underline ml-1 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                    style={{ color: ann.color ?? "#00ff41" }}>
                    {ann.linkText} →
                  </span>
                </Link>
              )}
              <button
                onClick={() => setDismissedAnn(prev => new Set([...prev, ann.id]))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 transition-colors text-xs leading-none"
                aria-label="Kapat"
              >✕</button>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Trust Signals Strip ── */}
      <TrustSignals variant="strip" />

      {/* ── Sale Countdown Banner ── */}
      <div className="container mx-auto px-4 pt-3">
        <SaleCountdownBanner title="FLAŞ SATIŞ — BUG­ÜN SON GÜN!" subtitle="Seçili ürünlerde %40'a kadar indirim" badge="🔥 HOT" />
      </div>

      {/* ── Main content: sidebar + hero ── */}
      <div className="container mx-auto px-4 pt-4 pb-2">
        <div className="flex gap-4 items-start">
          {/* Left sidebar */}
          <LeftSidebar />

          {/* Hero + flash deal */}
          <div className="flex-1 min-w-0 flex flex-col gap-4">
            <div className="flex gap-4 items-stretch">
              {/* Hero banner */}
              <div className="flex-1 min-w-0">
                <HeroBanner />
              </div>
              {/* Flash deal */}
              <div className="w-[220px] shrink-0 hidden xl:block">
                <FlashDeal />
              </div>
            </div>

            {/* Campaign banners */}
            <CampaignBanners />
          </div>
        </div>
      </div>

      <QuickPicksSection />

      {/* ── Category Quick Nav ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// HIZLI KATEGORİ GEZİNİ</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <CategoryQuickNav />
        </div>
      </section>

      {/* ── Daily Spotlight ── */}
      <DailySpotlight />

      {/* ── Flash Sales CTA Banner ── */}
      <FlashSalesBanner />

      {/* ── Brand logos strip ── */}
      <div className="container mx-auto px-4 py-6">
        <div className="bg-card/40 border border-border/30 rounded-xl px-6 py-4">
          <div className="flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-widest shrink-0">
              Markalar
            </span>
            {brandLogos.map((b) => (
              <Link key={b.name} href={`/products?brand=${encodeURIComponent(b.name.split(" ")[0])}`}>
                <span
                  key={b.name}
                  className={`font-mono font-black text-sm shrink-0 cursor-pointer hover:brightness-150 transition-all ${b.color} opacity-60 hover:opacity-100`}
                >
                  {b.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── OEM Packages banner ── */}
      <section className="container mx-auto px-4 pb-8">
        <Link href="/products">
          <div className="relative overflow-hidden border border-primary/15 hover:border-primary/35 transition-colors group cursor-pointer"
            style={{
              clipPath: "polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))",
              background: "linear-gradient(135deg, #090909 0%, #0d130d 50%, #080808 100%)",
            }}>
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: "linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            />
            <div className="absolute top-0 right-[14px] w-[14px] h-[14px] border-t-2 border-r-2 border-primary/30 pointer-events-none" />
            <div className="absolute bottom-0 left-[14px] w-[14px] h-[14px] border-b-2 border-l-2 border-primary/15 pointer-events-none" />
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
            <div className="relative flex items-center justify-between p-6">
              <div className="space-y-1.5">
                <div className="text-[8px] font-mono font-black text-primary/50 uppercase tracking-[0.3em]">/// KURUMSAL ÇÖZÜMLER</div>
                <h3 className="text-xl font-mono font-black text-white">Toplu Sipariş & OEM Paketler</h3>
                <p className="text-sm text-white/30 max-w-lg leading-relaxed">
                  Şirketiniz için donanım altyapısı kurun — özel fiyat, öncelikli teslimat ve 3 yıl garanti.
                </p>
                <div className="flex items-center gap-4 pt-1">
                  {["Özel Fiyat", "Öncelikli Teslimat", "3 Yıl Garanti", "Teknik Destek"].map(f => (
                    <div key={f} className="flex items-center gap-1 text-[9px] font-mono text-primary/50">
                      <span className="text-primary">✓</span> {f}
                    </div>
                  ))}
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-4 py-2 border border-primary/30 bg-primary/6 group-hover:bg-primary/12 transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                <span className="font-mono font-black text-sm text-primary hidden md:block">Teklif Al</span>
                <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* ── Campaign Countdown Banner ── */}
      <CampaignCountdown />

      {/* ── Scrolling ticker ── */}
      <ScrollTicker prefix="⚡" items={tickerItems} />

      {/* ── Platform Stats ── */}
      <PlatformStats />

      {/* ── Categories Grid ── */}
      <section className="container mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
            <span className="w-1 h-6 bg-primary rounded-full inline-block" />
            KATEGORİLER
          </h2>
          <Link href="/categories">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {categoriesLoading ? (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full bg-card rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {(Array.isArray(categories) ? categories : []).map((category, i) => {
              const catColors = ["#00ff41","hsl(5,100%,55%)","#f59e0b","#3b82f6","#a78bfa","#06b6d4","#ec4899","#00ff41"];
              const c = catColors[i % catColors.length];
              return (
                <Link key={category.id} href={`/products?category=${category.slug}`}>
                  <div className="overflow-hidden border border-white/8 hover:border-white/20 transition-all group cursor-pointer relative"
                    style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `linear-gradient(135deg, ${c}08 0%, transparent 100%)` }} />
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" style={{ background: c }} />
                    <div className="p-4 flex flex-col items-center justify-center text-center gap-2 relative">
                      <div className="w-12 h-12 flex items-center justify-center border border-white/8 group-hover:border-white/20 transition-all"
                        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                        {category.imageUrl ? (
                          <img src={category.imageUrl || FALLBACK_IMAGE} alt={category.name} className="w-7 h-7 object-contain" />
                        ) : (
                          <Cpu className="w-6 h-6" style={{ color: c }} />
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-xs group-hover:text-white transition-colors leading-tight" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                          {category.name}
                        </h3>
                        <p className="text-[9px] font-mono mt-0.5" style={{ color: `${c}80` }}>
                          {category.productCount} ürün
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Flash Sale Countdown ── */}
      <FlashSaleCountdown />

      {/* ── Featured Products ── */}
      <section className="py-10 bg-card/20 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <span className="w-1 h-6 bg-primary rounded-full" />
              <h2 className="text-2xl font-mono font-black tracking-tight">ÖNE ÇIKANLAR</h2>
              <span className="text-[8px] font-mono text-primary/40 border border-primary/20 px-1.5 py-0.5"
                style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                EDİTÖR SEÇİMİ
              </span>
            </div>
            <Link href="/products?featured=true">
              <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
                Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {featuredLoading ? (
            <SectionSkeleton />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {featuredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Hero Metrics ── */}
      <HeroMetrics />

      {/* ── Deal of the Day ── */}
      <DealOfTheDay />

      {/* ── Flash Deal Strip ── */}
      <section className="border-y border-secondary/20 bg-[#0a0606] overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "linear-gradient(90deg,rgba(255,34,0,0.06) 0%,transparent 40%,transparent 60%,rgba(255,34,0,0.04) 100%)" }} />
        <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg,transparent,rgba(255,34,0,0.5),transparent)" }} />
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-4 py-5">
            {/* Left: timer */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-2 bg-secondary/15 border border-secondary/30 relative"
                style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                <Flame className="h-4 w-4 text-secondary" />
                <div className="absolute inset-0 animate-ping rounded-sm opacity-20 bg-secondary" />
              </div>
              <div>
                <div className="text-[8px] font-mono text-secondary/60 uppercase tracking-widest">/// FLAŞ FIRSAT</div>
                <div className="font-mono font-black text-sm text-white">Günün Fırsatları</div>
              </div>
            </div>
            <div className="hidden md:block w-px h-8 bg-white/8" />
            {/* Countdown */}
            <FlashCountdown />
            <div className="hidden md:block flex-1" />
            {/* Promo items */}
            <div className="flex items-center gap-4 overflow-x-auto pb-1 md:pb-0">
              {[
                { label: "GPU'da", val: "%25'e varan", color: "#ff2200" },
                { label: "RAM'de",  val: "%20'ye varan", color: "#f59e0b" },
                { label: "SSD'de",  val: "%15'e varan", color: "#00ff41" },
              ].map(({ label, val, color }) => (
                <div key={label} className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 border"
                  style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))", borderColor: `${color}25`, background: `${color}08` }}>
                  <span className="font-mono font-black text-sm" style={{ color }}>{val}</span>
                  <span className="text-[10px] text-white/40 font-mono">{label}</span>
                </div>
              ))}
            </div>
            <Link href="/deals">
              <button className="shrink-0 flex items-center gap-1.5 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white bg-secondary/80 hover:bg-secondary transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                Tümünü Gör <ArrowRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <section className="py-10 container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="w-1 h-6 bg-secondary rounded-full" />
            <h2 className="text-2xl font-mono font-black tracking-tight">YENİ GELENLER</h2>
            <span className="text-[9px] font-mono font-black px-2 py-0.5 text-black bg-secondary animate-pulse"
              style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
              YENİ
            </span>
          </div>
          <Link href="/products?newArrival=true">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {newLoading ? (
          <SectionSkeleton />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newArrivals?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── Top Deals (Highest Discount) ── */}
      <TopDealsSection />

      {/* ── Popular Products ── */}
      <section className="py-10 bg-card/10 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <span className="w-1 h-6 bg-orange-500 rounded-full" />
              <h2 className="text-2xl font-mono font-black tracking-tight">POPÜLER ÜRÜNLER</h2>
              <span className="text-[8px] font-mono text-orange-400/60 border border-orange-500/20 px-1.5 py-0.5 hidden md:inline"
                style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                EN ÇOK SATAN
              </span>
            </div>
            <Link href="/products?sort=popular">
              <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
                Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          {popularLoading ? (
            <SectionSkeleton />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {popularProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Live Stats Banner ── */}
      <section className="py-6 border-y border-white/6 bg-[#080808] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.015) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="container mx-auto px-4 relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-white/6">
            {[
              { label: "Mutlu Müşteri", value: summary?.totalProducts ? 12847 + summary.totalProducts * 100 : 12847, suffix: "+", color: "#00ff41", icon: "🎮" },
              { label: "Ürün Çeşidi", value: summary?.totalProducts ?? 0, suffix: " SKU", color: "#00d4ff", icon: "📦" },
              { label: "Toplam Stok", value: summary?.totalProducts ? summary.totalProducts * 18 : 0, suffix: " adet", color: "#f59e0b", icon: "🏭" },
              { label: "Yıldızlı Yorum", value: 4820, suffix: "+", color: "#00ff41", icon: "⭐" },
            ].map(({ label, value, suffix, color, icon }) => (
              <div key={label} className="px-6 py-4 text-center group">
                <div className="text-lg mb-1 opacity-40 group-hover:opacity-70 transition-opacity">{icon}</div>
                <div className="font-mono font-black text-2xl transition-all group-hover:scale-105" style={{ color, textShadow: `0 0 16px ${color}40` }}>
                  <AnimatedCounter to={value} />{suffix}
                </div>
                <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Ready Systems ── */}
      <section className="py-10 container mx-auto px-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-2xl font-mono font-black tracking-tight flex items-center gap-2">
              <span className="w-1 h-6 bg-secondary rounded-full" />
              HAZIR SİSTEMLER
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Test edilmiş · Dengeli · Garantili — Fişe tak, oyna.
            </p>
          </div>
          <Link href="/products?category=hazir-sistem">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10 text-xs">
              Tümünü Gör <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {systemsLoading ? (
          <SectionSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {readySystems?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── Build Your PC Banner ── */}
      <section className="container mx-auto px-4 pb-8">
        <Link href="/build">
          <motion.div
            whileHover={{ scale: 1.005 }}
            transition={{ duration: 0.2 }}
            className="relative overflow-hidden cursor-pointer border border-primary/25 hover:border-primary/50 transition-colors"
            style={{
              clipPath: "polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px))",
              background: "linear-gradient(135deg, #080808 0%, #0a120a 50%, #080808 100%)",
            }}
          >
            {/* Grid overlay */}
            <div className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: "linear-gradient(rgba(0,255,65,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.03) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            {/* Glow accent */}
            <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
            <div className="absolute -right-20 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-secondary/8 blur-3xl pointer-events-none" />

            {/* Corner accents */}
            <div className="absolute top-0 right-[16px] w-[16px] h-[16px] border-t-[2px] border-r-[2px] border-primary/50 pointer-events-none" />
            <div className="absolute bottom-0 left-[16px] w-[16px] h-[16px] border-b-[2px] border-l-[2px] border-primary/30 pointer-events-none" />

            <div className="relative flex items-center justify-between gap-6 p-6">
              <div className="flex items-center gap-5">
                <div className="p-4 border border-primary/30 bg-primary/8 shrink-0"
                  style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                  <Layers className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] font-mono font-black text-primary/60 uppercase tracking-widest mb-1">
                    /// YENİ ÖZELLİK
                  </div>
                  <h3 className="font-mono font-black text-xl tracking-wider text-white">PC YAPILANDIRICI</h3>
                  <p className="text-xs text-white/35 mt-1 max-w-md">
                    Adım adım parça seç, uyumluluk kontrolü yap, toplam maliyeti gör — tamamla ve direkt sepete ekle.
                  </p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-2 px-5 py-2.5 border border-primary/40 bg-primary/8 hover:bg-primary/15 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                <span className="font-mono font-black text-sm text-primary">Sistemi Kur</span>
                <ArrowRight className="h-4 w-4 text-primary" />
              </div>
            </div>
          </motion.div>
        </Link>
      </section>

      {/* ── "Neden Tekden?" Trust Strip ── */}
      <section className="py-8 border-y border-white/4 bg-[#060606]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { icon: Truck, title: "Ücretsiz Kargo", sub: "5.000₺ üzeri tüm siparişlere", color: "#00ff41" },
              { icon: ShieldCheck, title: "2 Yıl Garanti", sub: "Tüm ürünlerde üretici güvencesi", color: "#3b82f6" },
              { icon: Zap, title: "Aynı Gün Kargo", sub: "Saat 15:00'e kadar verilen siparişler", color: "#f59e0b" },
              { icon: Star, title: "7/24 Destek", sub: "Teknik danışmanlık ve satış desteği", color: "#a78bfa" },
              { icon: Heart, title: "Favoriler", sub: "Beğendiğin ürünleri kaydet", color: "#ef4444" },
            ].map(({ icon: Icon, title, sub, color }) => (
              <div key={title} className="flex items-start gap-3 p-4 border border-white/6 hover:border-white/12 transition-colors bg-white/2"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <div className="p-2 shrink-0 border" style={{ borderColor: `${color}30`, background: `${color}10`, clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  <Icon className="h-4 w-4" style={{ color }} />
                </div>
                <div>
                  <div className="font-mono font-black text-xs text-white/80">{title}</div>
                  <div className="text-[9px] text-white/30 mt-0.5 leading-relaxed">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FeatureActionCard title="Karşılaştır" sub="Ürünleri yan yana incele" href="/compare" color="#00aaff" icon={Star} />
          <FeatureActionCard title="Favoriler" sub="Kaydedilen ürünlere dön" href="/wishlist" color="#ef4444" icon={Heart} />
          <FeatureActionCard title="Stok Uyarısı" sub="Stok bitince bildirim al" href="/products" color="#00ff41" icon={Bell} />
        </div>
      </section>

      {/* ── Brand Showcase ── */}
      <BrandShowcase />

      {/* ── Live Stock Counter ── */}
      <LiveStockCounter />

      {/* ── Most Viewed Products ── */}
      <MostViewedProducts />

      {/* ── Recently Viewed ── */}
      {recentIds.length > 0 && (
        <section className="container mx-auto px-4 pb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[10px] font-mono font-black text-white/25 uppercase tracking-widest">
              /// SON GÖRÜNTÜLENENLER
            </span>
            <div className="flex-1 h-px bg-white/5" />
            <button
              onClick={() => { try { localStorage.removeItem("tg_recently_viewed"); window.location.reload(); } catch {} }}
              className="text-[8px] font-mono text-white/15 hover:text-secondary/60 transition-colors uppercase tracking-widest">
              Temizle ✕
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {recentIds.map((id) => (
              <RecentlyViewedCard key={id} id={id} />
            ))}
          </div>
        </section>
      )}

      {/* ── Testimonial scroll strip ── */}
      <section className="py-6 border-y border-white/5 bg-black/40 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest">/// MÜŞTERİ GÖRÜŞLERİ</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: "Mert K.", city: "İstanbul", text: "RTX 4090 buildimi kısa sürede kurdum. Destek ekibi gerçekten uçtaydı!", rating: 5 },
              { name: "Ayşe T.", city: "Ankara", text: "Hem fiyat hem kalite mükemmel. Bir dahaki buildimde yine Tekden.", rating: 5 },
              { name: "Berk D.", city: "İzmir", text: "Saat 14:30'da sipariş, ertesi sabah kapıdaydı. Harika lojistik.", rating: 5 },
            ].map(({ name, city, text, rating }) => (
              <div key={name} className="p-4 border border-white/6 bg-white/2"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <div className="flex gap-0.5 mb-2">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-[10px] text-white/50 leading-relaxed mb-3">"{text}"</p>
                <div className="text-[9px] font-mono font-black text-white/30">{name} <span className="text-white/15">— {city}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PC Builder CTA ── */}
      <section className="py-14 relative overflow-hidden border-y border-primary/10">
        <div className="absolute inset-0 bg-[#040804]" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 30% 50%,rgba(0,255,65,0.06),transparent 60%),radial-gradient(ellipse at 70% 50%,rgba(0,170,255,0.04),transparent 60%)" }} />
        <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-secondary/20 to-transparent" />
        <div className="container mx-auto px-4 relative">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="flex-1 text-center md:text-left">
              <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-2">/// TEKDEN GAMING BUILDCRAFT</div>
              <h2 className="font-mono font-black text-3xl md:text-4xl tracking-wider text-white mb-3">
                KENDİ <span style={{ color: "#00ff41", textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>GAMING</span><br />
                PC'Nİ TASARLA
              </h2>
              <p className="text-white/40 text-sm max-w-md mb-6 leading-relaxed">
                Bütçene ve oyunlara göre optimize edilmiş sistem konfigürasyonunu sıfırdan yap.
                Uzmanlarımız seçimlerini onaylasın, kapına gelsin.
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-6">
                {[
                  { label: "500W–1000W PSU seçenekleri", color: "#00ff41" },
                  { label: "DDR5 RAM optimizasyonu", color: "#3b82f6" },
                  { label: "Termal yapıştırıcı dahil", color: "#f59e0b" },
                  { label: "3 yıl garanti", color: "#a78bfa" },
                ].map(({ label, color }) => (
                  <div key={label} className="flex items-center gap-1.5 text-[9px] font-mono" style={{ color }}>
                    <div className="w-1 h-1 rounded-full shrink-0" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                    {label}
                  </div>
                ))}
              </div>
              <Link href="/build">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="px-8 py-3 font-black text-black text-sm uppercase tracking-wider relative overflow-hidden group"
                  style={{ background: "linear-gradient(135deg,#00ff41,#00cc33)", clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))", boxShadow: "0 0 20px rgba(0,255,65,0.25)" }}>
                  <span className="relative z-10">PC Yapılandırıcıyı Aç</span>
                  <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
                </motion.button>
              </Link>
            </div>
            <div className="flex-shrink-0">
              <div className="relative w-64 h-48 border border-primary/20" style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
                <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 50%,rgba(0,255,65,0.08),transparent 70%)" }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-5">
                  <div className="grid grid-cols-2 gap-2 w-full">
                    {[
                      { label: "CPU", val: "Ryzen 9 7950X3D", color: "#ef4444" },
                      { label: "GPU", val: "RTX 4090 24GB", color: "#00aaff" },
                      { label: "RAM", val: "64GB DDR5-6000", color: "#a78bfa" },
                      { label: "SSD", val: "2TB NVMe Gen5", color: "#f59e0b" },
                    ].map(({ label, val, color }) => (
                      <div key={label} className="border border-white/6 px-2.5 py-2 bg-black/60" style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                        <div className="text-[7px] font-mono uppercase" style={{ color }}>{label}</div>
                        <div className="text-[8px] font-black text-white/70 truncate">{val}</div>
                      </div>
                    ))}
                  </div>
                  <div className="w-full flex items-center justify-between border-t border-white/6 pt-2">
                    <div className="text-[7px] font-mono text-white/25">Performans</div>
                    <div className="flex-1 mx-2 h-1 bg-white/5 relative overflow-hidden" style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
                      <motion.div initial={{ width: 0 }} whileInView={{ width: "97%" }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full" style={{ background: "linear-gradient(90deg,#00ff41,#00aaff)" }} />
                    </div>
                    <div className="text-[8px] font-black font-mono text-primary">97/100</div>
                  </div>
                </div>
                <div className="absolute top-2 right-2 text-[7px] font-mono text-primary/40 uppercase tracking-wider">/// ÖRNEK</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Tekden ── */}
      <section className="py-10 border-t border-white/6 bg-[#060606]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.3em] mb-1">/// FARK YARATAN DETAYLAR</div>
            <h2 className="font-mono font-black text-2xl tracking-wider">NEDEN TEKDEN?</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: "🎯", title: "Uzman Kadro", desc: "10 yıllık tecrübeli teknik ekip", color: "#00ff41" },
              { icon: "🚀", title: "Hızlı Kargo", desc: "Aynı gün kargo, ertesi gün teslim", color: "#00aaff" },
              { icon: "🛡️", title: "Resmi Garanti", desc: "Tüm ürünlerde resmi distribütör garantisi", color: "#f59e0b" },
              { icon: "🔧", title: "Teknik Destek", desc: "7/24 kurulum ve sorun giderme desteği", color: "#a78bfa" },
              { icon: "💳", title: "Taksit İmkânı", desc: "12 aya kadar taksit seçenekleri", color: "#ec4899" },
              { icon: "↩️", title: "14 Gün İade", desc: "Koşulsuz iade ve değişim hakkı", color: "#06b6d4" },
              { icon: "📦", title: "Güvenli Paket", desc: "Anti-statik ve darbe korumalı ambalaj", color: "#00ff41" },
              { icon: "🏆", title: "Sektör Ödüllü", desc: "2024 yılının en iyi gaming mağazası", color: "#f59e0b" },
            ].map(({ icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="p-4 border border-white/6 bg-[#0a0a0a] hover:border-white/12 transition-colors group"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}
              >
                <div className="text-2xl mb-2">{icon}</div>
                <div className="font-black text-sm text-white/80 mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{title}</div>
                <div className="text-[9px] text-white/30 leading-relaxed">{desc}</div>
                <div className="mt-3 h-0.5 w-0 group-hover:w-full transition-all duration-500" style={{ background: color }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tekden Puan Sistemi (Loyalty) ── */}
      <section className="py-14 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.35em] mb-2">/// LOYALTİ PROGRAMI</div>
            <h2 className="font-mono font-black text-2xl md:text-3xl tracking-wider text-white">
              TEKDEN <span style={{ color: "#00ff41", textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>PUAN</span> SİSTEMİ
            </h2>
            <p className="text-white/30 text-sm mt-2 max-w-lg mx-auto">Her alışverişinde puan kazan, özel ayrıcalıklara ulaş</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { tier: "BRONZE", points: "0–4.999", color: "#b87333", glow: "rgba(184,115,51,0.15)", perks: ["Her 100₺ = 1 puan", "%2 cashback", "Üye indirimleri"], icon: "🥉" },
              { tier: "SILVER", points: "5.000–14.999", color: "#c0c0c0", glow: "rgba(192,192,192,0.12)", perks: ["Her 100₺ = 1.5 puan", "%3 cashback", "Öncelikli destek"], icon: "🥈" },
              { tier: "GOLD", points: "15.000–49.999", color: "#f59e0b", glow: "rgba(245,158,11,0.15)", perks: ["Her 100₺ = 2 puan", "%5 cashback", "Erken erişim"], icon: "🥇" },
              { tier: "ELITE", points: "50.000+", color: "#00ff41", glow: "rgba(0,255,65,0.12)", perks: ["Her 100₺ = 3 puan", "%8 cashback", "VIP danışman"], icon: "💎" },
            ].map(({ tier, points, color, glow, perks, icon }, i) => (
              <motion.div
                key={tier}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="relative p-5 border bg-[#0a0a0a] overflow-hidden group cursor-default"
                style={{
                  borderColor: `${color}30`,
                  clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))",
                  boxShadow: `0 0 30px ${glow}`,
                }}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(ellipse at 50% 0%, ${glow}, transparent 70%)` }} />
                <div className="absolute top-0 right-[12px] w-[12px] h-[12px] border-t-[2px] border-r-[2px] transition-colors"
                  style={{ borderColor: color }} />
                <div className="text-3xl mb-3">{icon}</div>
                <div className="font-mono font-black text-base tracking-widest mb-0.5" style={{ color }}>{tier}</div>
                <div className="text-[8px] font-mono text-white/25 mb-4">{points} puan</div>
                <div className="space-y-1.5">
                  {perks.map(p => (
                    <div key={p} className="flex items-center gap-2 text-[10px] text-white/50">
                      <div className="w-1 h-1 rounded-full shrink-0" style={{ background: color }} />
                      {p}
                    </div>
                  ))}
                </div>
                <div className="mt-4 h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${color}40, transparent)` }} />
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href="/products">
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="px-8 py-3 font-black text-sm uppercase tracking-widest relative overflow-hidden"
                style={{
                  clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))",
                  border: "1px solid rgba(0,255,65,0.3)",
                  background: "rgba(0,255,65,0.06)",
                  color: "#00ff41",
                }}
              >
                Alışverişe Başla — Puan Kazan
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Trust Badges ── */}
      <TrustBadges />

      {/* ── Görevler & Liderlik ── */}
      <section className="py-12 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] text-center mb-6">/// OYUNCU MERKEZI</div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GamingChallenges />
            <GameLeaderboard />
          </div>
        </div>
      </section>

      {/* ── Gaming News Preview ── */}
      <section className="py-12 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
            <div>
              <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-1">/// SON HABERLER</div>
              <h2 className="font-mono font-black text-2xl tracking-wider text-white flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                GAMİNG <span style={{ color: "#00ff41" }}>HABER</span>
              </h2>
            </div>
            <Link href="/news">
              <span className="text-[10px] font-mono text-primary/50 hover:text-primary transition-colors uppercase tracking-widest">
                Tüm Haberler →
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: "RTX 5090 Türkiye Fiyatı Açıklandı: 89.999₺", cat: "Donanım", date: "3 Mayıs", color: "#00aaff", img: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&q=70" },
              { title: "AMD Ryzen 9000X3D Performans Testleri Sızdı", cat: "İşlemci", date: "2 Mayıs", color: "#ef4444", img: "https://images.unsplash.com/photo-1555617778-02516510b4db?w=400&q=70" },
              { title: "DDR5 RAM Fiyatları Rekor Düşüşte — Şimdi Al", cat: "RAM", date: "1 Mayıs", color: "#a78bfa", img: "https://images.unsplash.com/photo-1562976540-1502c2145186?w=400&q=70" },
            ].map((n, i) => (
              <Link key={i} href="/news">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  whileHover={{ y: -3 }}
                  className="group border border-white/8 bg-[#0d0d0d] overflow-hidden cursor-pointer hover:border-white/16 transition-all"
                  style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}
                >
                  <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
                    <img src={n.img} alt={n.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute top-2 left-2 px-2 py-0.5 text-[7px] font-mono font-black uppercase border"
                      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))", background: `${n.color}20`, borderColor: `${n.color}50`, color: n.color }}>
                      {n.cat}
                    </div>
                    <div className="absolute bottom-2 right-2 text-[8px] font-mono text-white/40">{n.date}</div>
                  </div>
                  <div className="p-3">
                    <h3 className="font-black text-sm text-white/80 group-hover:text-white transition-colors leading-snug"
                      style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                      {n.title}
                    </h3>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ── */}
      <section className="py-10 border-t border-white/6">
        <div className="container mx-auto px-4">
          <NewsletterSection />
        </div>
      </section>

      {/* ── Gaming Lifestyle Banner ── */}
      <section className="relative overflow-hidden border-y border-white/5"
        style={{ background: "linear-gradient(135deg,#060606 0%,#0a0a12 50%,#060606 100%)" }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(0,255,65,0.04) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,34,0,0.03) 0%, transparent 50%)" }} />
        <div className="container mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="text-center md:text-left">
              <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.4em] mb-2">/// TEKDEN TOPLULUĞU</div>
              <h2 className="font-mono font-black text-3xl tracking-wider text-white leading-tight">
                <span style={{ color: "#00ff41" }}>GAMING</span><br />YAŞAM<br />TARZI
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { label: "Aktif Oyuncu", value: "24.000+", icon: "🎮", color: "#00ff41" },
                { label: "Tamamlanan Build", value: "8.500+", icon: "🖥️", color: "#00aaff" },
                { label: "Müşteri Memnuniyeti", value: "%98.7", icon: "⭐", color: "#f59e0b" },
              ].map(({ label, value, icon, color }) => (
                <div key={label} className="flex items-center gap-3 px-4 py-2.5 border border-white/6 bg-white/2"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  <span className="text-xl shrink-0">{icon}</span>
                  <div className="flex-1">
                    <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{label}</div>
                    <div className="font-mono font-black text-sm" style={{ color }}>{value}</div>
                  </div>
                  <div className="w-0.5 h-8 opacity-30" style={{ background: color }} />
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Link href="/build">
                <div className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors text-center cursor-pointer"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  ⚡ Build Konfigüratorü
                </div>
              </Link>
              <Link href="/deals">
                <div className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-secondary border border-secondary/30 hover:bg-secondary/8 transition-colors text-center cursor-pointer"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  🔥 Günün Fırsatları
                </div>
              </Link>
              <Link href="/products">
                <div className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-white/30 border border-white/8 hover:border-white/20 hover:text-white/50 transition-colors text-center cursor-pointer"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  🛒 Tüm Ürünler
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Setup Galerisi Preview ── */}
      <section className="py-12 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-7 flex-wrap gap-3">
            <div>
              <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-1">/// TOPLULUK KURULUMLARI</div>
              <h2 className="font-mono font-black text-2xl tracking-wider text-white">
                SETUP <span style={{ color: "#00ff41" }}>GALERİSİ</span>
              </h2>
            </div>
            <Link href="/gaming-setup">
              <span className="text-[10px] font-mono text-primary/50 hover:text-primary transition-colors uppercase tracking-widest">
                Tüm Kurulumlar →
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: "Ultra Rekabetçi Setup", owner: "Mert K.", budget: "85.000₺", likes: 342, img: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&q=70", color: "#00ff41" },
              { title: "Yayıncı Pro Setup", owner: "Burak S.", budget: "120.000₺", likes: 489, img: "https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?w=500&q=70", color: "#a78bfa" },
              { title: "Minimalist Aesthetic", owner: "Zeynep A.", budget: "68.000₺", likes: 531, img: "https://images.unsplash.com/photo-1598986646512-9330bcc4c0dc?w=500&q=70", color: "#c0c0c0" },
            ].map((s, i) => (
              <Link key={i} href="/gaming-setup">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="group border border-white/8 bg-[#0d0d0d] overflow-hidden cursor-pointer hover:border-white/18 transition-all"
                  style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}
                >
                  <div className="relative overflow-hidden" style={{ aspectRatio: "16/10" }}>
                    <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 font-mono font-black text-sm" style={{ color: s.color }}>{s.budget}</div>
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 bg-black/70 border border-white/15 text-[8px] font-mono text-white/50"
                      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                      ♥ {s.likes}
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <div>
                      <div className="font-black text-sm text-white/80 group-hover:text-white transition-colors" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{s.title}</div>
                      <div className="text-[9px] font-mono text-white/30">{s.owner}</div>
                    </div>
                    <div className="text-[9px] font-mono text-primary/50 group-hover:text-primary transition-colors">Gör →</div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-10 border-t border-white/6 bg-[#060606]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="text-[8px] font-mono text-primary/40 uppercase tracking-[0.3em] mb-1">/// KULLANICI DENEYİMLERİ</div>
            <h2 className="font-mono font-black text-2xl tracking-wider">MÜŞTERİ YORUMLARI</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: "Ahmet Y.", city: "İstanbul", rating: 5, text: "RTX 4090'ı buradan aldım. Kargo çok hızlı geldi, kutu sağlam teslim edildi. Fiyat ve performans dengesi mükemmel!", product: "RTX 4090 24GB", date: "2 gün önce", verified: true },
              { name: "Elif K.", city: "Ankara", rating: 5, text: "Ryzen 9 7950X'i aylardır arıyordum. Stokta bulunca hemen sipariş ettim. Aynı gün kargoya verildi, çok memnunum.", product: "Ryzen 9 7950X", date: "1 hafta önce", verified: true },
              { name: "Mert D.", city: "İzmir", rating: 5, text: "Hazır gaming sistemi aldım, ayarlarını yapmadan direkt oyunlara girdim. Performans inanılmaz, kesinlikle tavsiye ederim.", product: "Hazır Gaming Sistem", date: "3 gün önce", verified: true },
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="p-5 border border-white/8 bg-[#0a0a0a] relative group hover:border-primary/20 transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}
              >
                <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-primary/20 group-hover:border-primary/40 transition-colors" />
                {/* Stars + verified */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex gap-0.5">
                    {Array(5).fill(0).map((_, j) => (
                      <Star key={j} className={`h-3 w-3 ${j < t.rating ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
                    ))}
                  </div>
                  {t.verified && (
                    <span className="text-[7px] font-mono font-black text-primary/50 border border-primary/20 px-1 py-0.5 flex items-center gap-0.5"
                      style={{ clipPath: "polygon(0 0,calc(100%-2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100%-2px))" }}>
                      ✓ DOĞRULANMIŞ SATIN ALMA
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/55 leading-relaxed mb-4 italic">"{t.text}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-black text-white/70">{t.name}</div>
                    <div className="text-[8px] font-mono text-white/25">{t.city} · {t.date}</div>
                  </div>
                  <div className="text-[8px] font-mono text-primary/40 text-right max-w-[100px] truncate">{t.product}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Community Activity ── */}
      <section className="py-8 border-t border-white/6 bg-[#070707]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2">
              <LiveActivityFeed />
            </div>
            <div className="space-y-3">
              <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider mb-2">/// CANLI İSTATİSTİKLER</div>
              {[
                { label: "Çevrimiçi Kullanıcı", value: "1.247", color: "#00ff41" },
                { label: "Bugünkü Sipariş", value: "348", color: "#00c8ff" },
                { label: "İncelenen Ürün", value: "9.821", color: "#a78bfa" },
                { label: "Flash Satış", value: "12", color: "#f59e0b" },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between px-3 py-2 border border-white/5 bg-white/1"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  <span className="text-[9px] font-mono text-white/25">{s.label}</span>
                  <span className="font-mono font-black text-sm" style={{ color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 mb-5">
            <div className="flex items-center gap-2">
              <div className="relative w-2 h-2">
                <div className="absolute inset-0 bg-primary rounded-full animate-ping opacity-60" />
                <div className="w-2 h-2 bg-primary rounded-full relative" />
              </div>
              <span className="text-[8px] font-mono font-black text-primary/60 uppercase tracking-widest">CANLI AKTİVİTE</span>
            </div>
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[8px] font-mono text-white/15">Son 15 dakika</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { icon: "🛒", user: "Mehmet K.", city: "İstanbul", action: "sepete ekledi", product: "RTX 4090 24GB", time: "12 sn önce", color: "#00ff41" },
              { icon: "💳", user: "Ayşe T.", city: "Ankara", action: "satın aldı", product: "Ryzen 9 7950X3D", time: "1 dk önce", color: "#3b82f6" },
              { icon: "⭐", user: "Caner B.", city: "İzmir", action: "5 yıldız verdi", product: "ASUS ROG Swift 360Hz", time: "2 dk önce", color: "#f59e0b" },
              { icon: "❤️", user: "Selin D.", city: "Bursa", action: "favoriye ekledi", product: "Corsair DDR5 64GB", time: "3 dk önce", color: "#ec4899" },
              { icon: "🛒", user: "Kemal Y.", city: "Antalya", action: "sepete ekledi", product: "Hazır Gaming Sistem", time: "4 dk önce", color: "#00ff41" },
              { icon: "💳", user: "Derya M.", city: "Konya", action: "satın aldı", product: "Noctua NH-D15", time: "5 dk önce", color: "#3b82f6" },
              { icon: "🔔", user: "Taner S.", city: "Adana", action: "fiyat alarmı kurdu", product: "Samsung 990 Pro 2TB", time: "7 dk önce", color: "#a78bfa" },
              { icon: "💳", user: "Özge K.", city: "İstanbul", action: "satın aldı", product: "RTX 4080 Super", time: "9 dk önce", color: "#3b82f6" },
            ].map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 px-3 py-2.5 border border-white/6 bg-[#0a0a0a] hover:border-white/12 transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                <span className="text-lg shrink-0">{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] font-black text-white/60">{a.user}</span>
                    <span className="text-[8px] text-white/25 font-mono">{a.city}</span>
                  </div>
                  <div className="text-[8px] text-white/35 truncate">
                    <span style={{ color: a.color }}>{a.action}</span>: {a.product}
                  </div>
                </div>
                <span className="text-[7px] font-mono text-white/15 shrink-0">{a.time}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Category Hero Banner ── */}
      <CategoryHeroBanner />

      {/* ── Gaming Events ── */}
      <GamingEventsBanner />

      {/* ── Gaming Achievements ── */}
      <GamingAchievements />

      {/* ── Featured Customer Reviews ── */}
      <FeaturedReviews />

      {/* ── Bundle Deals ── */}
      <BundleDeals />

      {/* ── Brand Showcase ── */}
      <BrandShowcaseBanner />

      {/* ── Gaming Newsletter ── */}
      <GamingNewsletter />

      {/* ── Newsletter CTA ── */}
      <section className="py-10 border-y border-white/6 bg-[#080808] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: "linear-gradient(rgba(0,255,65,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.018) 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-primary/6 blur-3xl pointer-events-none" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-secondary/4 blur-3xl pointer-events-none" />
        {/* Scanning line animation */}
        <div className="absolute inset-x-0 h-px bg-primary/10 animate-bounce" style={{ top: "30%", animationDuration: "3s" }} />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// BÜLTEN</div>
            <h2 className="font-mono font-black text-2xl tracking-wider text-white mb-2">TEKDEN GAMING'E ABONE OL</h2>
            <p className="text-sm text-white/30 mb-6">Yeni ürünler, flaş indirimler ve özel kupon kodları doğrudan e-postana gelsin.</p>
            <NewsletterForm />
            <div className="flex items-center justify-center gap-6 mt-5 text-[9px] font-mono text-white/15">
              {[["🔒","Spam yok"],["🎁","Üyelere özel kuponlar"],["🚀","Yeni ürün erken bildirimi"],["✓","İstediğinde çıkabilirsin"]].map(([icon, txt]) => (
                <span key={String(txt)} className="flex items-center gap-1.5">{icon} {txt}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      {summary && (
        <section className="py-12 border-t border-white/6 relative overflow-hidden">
          {/* Background grid */}
          <div className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }} />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/3 via-transparent to-transparent pointer-events-none" />

          <div className="container mx-auto px-4 relative">
            <p className="text-center text-[9px] font-mono font-black text-white/15 uppercase tracking-widest mb-8">
              /// TEKDEN GAMING — SAYILARLA
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                {
                  target: summary.totalProducts, suffix: "+", label: "Donanım Çeşidi",
                  sub: "GPU, CPU, RAM ve daha fazlası", color: "#00ff41", borderColor: "rgba(0,255,65,0.2)",
                },
                {
                  target: summary.brandCount, suffix: "+", label: "Dünya Markası",
                  sub: "NVIDIA, AMD, ASUS, Corsair...", color: "hsl(5 100% 55%)", borderColor: "rgba(255,60,0,0.2)",
                },
                {
                  target: 10000, suffix: "+", label: "Mutlu Müşteri",
                  sub: "4.9/5 ortalama değerlendirme", color: "#f59e0b", borderColor: "rgba(245,158,11,0.2)",
                },
                {
                  target: 99, suffix: "%", label: "Müşteri Memnuniyeti",
                  sub: "14 gün iade garantisi", color: "#00ff41", borderColor: "rgba(0,255,65,0.2)",
                },
              ].map(({ target, suffix, label, sub, color, borderColor }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="relative p-5 border text-center"
                  style={{
                    clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
                    borderColor,
                    background: `${borderColor.replace("0.2)", "0.04)")}`,
                  }}
                >
                  <div className="absolute top-0 right-[10px] w-[10px] h-[10px] border-t border-r pointer-events-none" style={{ borderColor }} />
                  <div className="text-4xl font-mono font-black mb-1" style={{ color, textShadow: `0 0 20px ${color}40` }}>
                    <AnimatedCounter to={target} suffix={suffix} duration={1.6} />
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-0.5">{label}</div>
                  <div className="text-[9px] text-white/20">{sub}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Gaming Setup of the Month ── */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-[10px] font-mono font-black text-white/25 uppercase tracking-widest">/// AYDIN GAMING SETUP'I</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <div className="relative overflow-hidden border border-white/8 p-6 md:p-8"
          style={{
            clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))",
            background: "linear-gradient(135deg, #0a0f0a 0%, #080808 50%, #0a080f 100%)",
          }}>
          <div className="absolute inset-0 pointer-events-none opacity-[0.045]"
            style={{ backgroundImage: "linear-gradient(rgba(0,255,65,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,.5) 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
          <div className="absolute top-0 right-[16px] w-4 h-4 border-t-2 border-r-2 border-primary/40 pointer-events-none" />
          <div className="absolute bottom-0 left-[16px] w-4 h-4 border-b-2 border-l-2 border-primary/20 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-64 pointer-events-none"
            style={{ background: "linear-gradient(to left, rgba(170,0,255,0.05), transparent)" }} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="text-[8px] font-mono font-black text-amber-400 uppercase tracking-[.25em] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />OCAK 2026 · SETUP OF THE MONTH
                </div>
              </div>
              <h3 className="font-mono font-black text-2xl text-white mb-1">
                Kaan'ın <span style={{ color: "#a78bfa" }}>4K Streaming</span> Kurulumu
              </h3>
              <p className="text-white/35 text-sm mb-5 leading-relaxed">
                RTX 4090 + Ryzen 9 7950X3D kombinasyonu ile hem 4K oyun hem de 1080p60 streaming yapıyor. Tekden Gaming'den toplandı.
              </p>
              <div className="space-y-2 mb-6">
                {[
                  { label: "İşlemci", value: "AMD Ryzen 9 7950X3D", color: "#ef4444" },
                  { label: "Ekran Kartı", value: "ASUS ROG RTX 4090 24GB", color: "#00ff41" },
                  { label: "RAM", value: "Corsair Dominator 64GB DDR5", color: "#00c8ff" },
                  { label: "Depolama", value: "Samsung 990 Pro 4TB NVMe", color: "#f59e0b" },
                  { label: "Monitör", value: "ASUS ROG Swift OLED 4K 144Hz", color: "#a78bfa" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center gap-3 text-xs">
                    <span className="w-20 text-white/25 font-mono shrink-0 text-[9px] uppercase tracking-wider">{label}</span>
                    <div className="h-px flex-1 border-b border-dashed border-white/8" />
                    <span className="font-bold shrink-0" style={{ color }}>{value}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <Link href="/build">
                  <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all"
                    style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                    Benzer Kur →
                  </button>
                </Link>
                <Link href="/products">
                  <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest border border-white/12 text-white/40 hover:border-white/25 hover:text-white/70 transition-all"
                    style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                    Parçaları Gör
                  </button>
                </Link>
              </div>
            </div>
            {/* Setup illustration */}
            <div className="flex items-center justify-center">
              <div className="relative w-full max-w-xs">
                {/* Monitor mockup */}
                <div className="relative mx-auto w-56 h-36 border-2 border-purple-500/40 bg-[#0d0018] flex items-center justify-center mb-2"
                  style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/15 via-purple-900/10 to-transparent" />
                  {/* Fake screen content */}
                  <div className="relative z-10 w-full h-full p-3 overflow-hidden">
                    <div className="text-[7px] font-mono text-green-400/40 leading-tight">
                      {["GPU: RTX 4090 — 97% load", "VRAM: 23.4/24.0 GB", "FPS: 144.0 (4K Ultra)", "TEMP: 78°C", "POWER: 448W"].map((line, i) => (
                        <motion.div key={line} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * .3, repeat: Infinity, repeatDelay: 5 }}>
                          {line}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                  <div className="absolute top-1.5 right-2 flex gap-0.5">
                    {["bg-red-500/60", "bg-yellow-500/60", "bg-green-500/60"].map(c => <div key={c} className={`w-1.5 h-1.5 rounded-full ${c}`} />)}
                  </div>
                </div>
                {/* Stand */}
                <div className="mx-auto w-8 h-6 border-b-2 border-x-2 border-purple-500/30 bg-purple-900/10" />
                <div className="mx-auto w-20 h-1 bg-purple-500/20 rounded-full" />
                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 px-2 py-1 border border-amber-400/40 bg-amber-400/8 text-[7px] font-mono font-black text-amber-400"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  4K · 144Hz
                </div>
                <div className="absolute -bottom-2 -left-4 px-2 py-1 border border-primary/40 bg-primary/8 text-[7px] font-mono font-black text-primary"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  RTX 4090
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Neden Tekden? Cyberpunk Feature Cards ── */}
      <section className="container mx-auto px-4 pb-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-white/5" />
          <span className="text-[10px] font-mono font-black text-white/25 uppercase tracking-widest">/// NEDEN TEKDEN GAMING?</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: "⚡", title: "Aynı Gün Kargo", desc: "Saat 15:00'e kadar verilen tüm siparişler aynı gün kargoya verilir.",
              stat: "2 Saat", statLabel: "Ortalama işlem", color: "#f59e0b",
            },
            {
              icon: "🛡", title: "Resmi Distribütör", desc: "ASUS, MSI, Gigabyte için resmi distribütörlük. Sahte ürün sıfır tolerans.",
              stat: "15+", statLabel: "Yetkili marka", color: "#00c8ff",
            },
            {
              icon: "💎", title: "Fiyat Garantisi", desc: "Rakiplerde daha ucuz gördünüz mü? Fiyat farkını iade ediyoruz.",
              stat: "%100", statLabel: "Fiyat iade", color: "#a78bfa",
            },
            {
              icon: "🎮", title: "Uzman Danışmanlık", desc: "Gaming donanımı hakkında bilmek istediğiniz her şey için uzman ekibimiz yanınızda.",
              stat: "7/24", statLabel: "Destek", color: "#00ff41",
            },
            {
              icon: "♻", title: "14 Gün İade", desc: "Ürünü beğenmediniz mi? 14 gün içinde koşulsuz iade hakkınız var.",
              stat: "14 Gün", statLabel: "İade süresi", color: "#ef4444",
            },
            {
              icon: "💳", title: "12 Taksit", desc: "Tüm büyük kredi kartlarında faizsiz 12 taksit imkanı.",
              stat: "0 Faiz", statLabel: "12 ay taksit", color: "#f97316",
            },
          ].map(({ icon, title, desc, stat, statLabel, color }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * .08 }}
              className="relative p-5 border border-white/6 bg-[#0a0a0a] hover:border-white/15 transition-all group overflow-hidden"
              style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(ellipse at 0% 0%, ${color}10, transparent 70%)` }} />
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{icon}</span>
                <div className="text-right">
                  <div className="font-mono font-black text-lg leading-none" style={{ color }}>{stat}</div>
                  <div className="text-[8px] font-mono text-white/20 uppercase tracking-wider">{statLabel}</div>
                </div>
              </div>
              <h4 className="font-mono font-black text-sm text-white mb-1.5">{title}</h4>
              <p className="text-[11px] text-white/30 leading-relaxed">{desc}</p>
              <div className="absolute bottom-0 left-0 right-0 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: `linear-gradient(to right, transparent, ${color}40, transparent)` }} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Product Tags ── */}
      <section className="py-8 border-t border-white/5 bg-[#060606]">
        <div className="container mx-auto px-4">
          <ProductTagCloud />
        </div>
      </section>

      {/* ── Live Stock Ticker ── */}
      <section className="py-8 border-t border-white/5 bg-[#040404]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// CANLI STOK & FİYAT HAREKETLERİ</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <LiveStockTicker />
        </div>
      </section>

      {/* ── Store Announcements + Heatmap + Calendar ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <StoreAnnouncement />
            <HeatmapCalendar title="Sipariş Aktivitesi" color="#00ff41" />
            <GamingCalendar />
          </div>
        </div>
      </section>

      {/* ── Product Bundles ── */}
      <section className="py-8 border-t border-white/5 bg-[#040404]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-[9px] font-mono text-white/20 uppercase tracking-widest">/// ÖZEL PAKET FIRSATLARI</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProductBundleCard title="Ultimate Gaming Setup" discount={12} badge="BEST VALUE" color="#00ff41" />
            <ProductBundleCard title="Streaming Pro Bundle" discount={15} badge="POPÜLER" color="#00d4ff"
              items={[
                { name: "Logitech BRIO 4K Webcam", brand: "Logitech", price: 6999, emoji: "📷" },
                { name: "Blue Yeti X Mikrofon", brand: "Blue", price: 4499, emoji: "🎙️" },
                { name: "Elgato Key Light", brand: "Elgato", price: 3299, emoji: "💡" },
                { name: "Elgato Stream Deck", brand: "Elgato", price: 3999, emoji: "🎮" },
              ]} />
          </div>
        </div>
      </section>

      {/* ── Tournament Widget ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-2xl">
          <LiveTournamentWidget />
        </div>
      </section>

      {/* ── Live Activity Feed ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-lg">
          <LiveActivityFeed />
        </div>
      </section>

      {/* ── Top List ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-2xl">
          <CyberTopList />
        </div>
      </section>

      {/* ── Deal of Day ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-4">// GÜNÜN FIRSATI</div>
          <CyberDealOfDay />
        </div>
      </section>

      {/* ── Product Showcase ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-4">// ÖZEL SEÇKİ</div>
          <CyberProductShowcase />
        </div>
      </section>

      {/* ── New Arrivals ── */}
      <CyberNewArrivals />

      {/* ── Brand Showcase ── */}
      <CyberBrandShowcase />

      {/* ── Store Stats ── */}
      <CyberStoreStats />

      {/* ── Seasonal Banner ── */}
      <section className="py-4 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-4xl">
          <CyberSeasonalBanner season="flash" />
        </div>
      </section>

      {/* ── Active Players ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-lg">
          <CyberActivePlayers />
        </div>
      </section>

      {/* ── Currency Widget ── */}
      <section className="py-4 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-lg">
          <CyberCurrencyWidget />
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-2xl">
          <CyberFAQ />
        </div>
      </section>

      {/* ── Category Showcase ── */}
      <CyberCategoryShowcase />

      {/* ── Trust Badges ── */}
      <CyberTrustBadges />

      {/* ── Tech News + Top Sellers ── */}
      <section className="py-10 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CyberTechNews maxItems={5} />
            <CyberTopSellers />
          </div>
        </div>
      </section>

      {/* ── AI Recommendations ── */}
      <section className="py-8 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-2xl">
          <CyberAIRecommend />
        </div>
      </section>

      {/* ── You Might Like ── */}
      <section className="py-10 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-6xl">
          <CyberYouMightLike />
        </div>
      </section>

      {/* ── Sale Countdown ── */}
      <section className="py-6 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-xl">
          <CyberCountdown label="Büyük Yaz İndirimi Başlıyor" color="#ff6b00" />
        </div>
      </section>

      {/* ── Game Showcase ── */}
      <section className="py-10 border-t border-white/5 bg-[#050505]">
        <div className="container mx-auto px-4 max-w-6xl">
          <CyberGameShowcase title="Popüler Oyunlar" count={6} />
        </div>
      </section>

      {/* ── Newsletter Inline ── */}
      <section className="py-10 border-t border-white/5 bg-[#060606]">
        <div className="container mx-auto px-4 max-w-xl">
          <NewsletterInline />
        </div>
      </section>

      {/* RGB Divider */}
      <RgbDivider height={2} speed={4} />

      {/* Recently Sold live ticker */}
      <RecentlySoldTicker />

      {/* Canlı Alışveriş Bildirimi */}
      <LiveShoppingPopup />
    </div>
  );
}
