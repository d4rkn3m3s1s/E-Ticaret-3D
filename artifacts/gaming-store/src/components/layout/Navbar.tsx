import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetCart, useListProducts } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import {
  ShoppingCart, Monitor, Cpu, Zap, HardDrive, Wind, Box,
  Keyboard, Mouse, Headphones, MonitorPlay, Wifi, Package,
  ChevronDown, Bot, ArrowRight, Wrench, Star, Search, Heart, Layers, X, Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlist } from "@/hooks/useWishlist";
import { NotificationCenter } from "@/components/NotificationCenter";
import { CyberFlashSaleBanner } from "@/components/CyberFlashSaleBanner";

const FALLBACK_IMAGE = "/images/placeholder.png";

const menuSections = [
  {
    heading: "İŞLEM & PERFORMANS",
    items: [
      { label: "İşlemci", sub: "Ryzen 9000 & Intel 14. nesil", icon: Cpu, href: "/products?category=cpu" },
      { label: "Ekran Kartı", sub: "RTX 50, RX 9000 serisi", icon: Zap, href: "/products?category=gpu", badge: "HOT" },
      { label: "Anakart", sub: "AM5, LGA1700 platformları", icon: Box, href: "/products?category=anakart" },
      { label: "Bellek (RAM)", sub: "DDR5 6400MHz+", icon: Monitor, href: "/products?category=ram" },
    ],
  },
  {
    heading: "DEPOLAMA & GÜÇ",
    items: [
      { label: "SSD / NVMe", sub: "PCIe 4.0 & 5.0 hızları", icon: HardDrive, href: "/products?category=ssd" },
      { label: "Güç Kaynağı", sub: "80+ Gold / Platinum", icon: Zap, href: "/products?category=psu" },
      { label: "Soğutma", sub: "AIO & hava soğutma", icon: Wind, href: "/products?category=sogutma" },
      { label: "Kasa & Soğutma", sub: "Full / Mid-tower, ITX", icon: Box, href: "/products?category=kasa" },
    ],
  },
  {
    heading: "OYUNCU EKİPMANI",
    items: [
      { label: "Gaming Klavye", sub: "Mekanik & düşük profil", icon: Keyboard, href: "/products?category=klavye" },
      { label: "Gaming Mouse", sub: "Yüksek DPI, 8000Hz polling", icon: Mouse, href: "/products?category=mouse" },
      { label: "Kulaklık", sub: "7.1 surround, ANC", icon: Headphones, href: "/products?category=kulaklik" },
      { label: "Mousepad", sub: "Büyük format & RGB", icon: Package, href: "/products?category=mousepad" },
    ],
  },
  {
    heading: "EKRAN & ÇEVRE BİRİMLERİ",
    items: [
      { label: "Monitör", sub: "QD-OLED, 360Hz+", icon: MonitorPlay, href: "/products?category=monitor" },
      { label: "Webcam & Yayın", sub: "1080p & 4K streaming", icon: Wifi, href: "/products?category=webcam" },
      { label: "Kontrolcü", sub: "Xbox, PlayStation tarzı", icon: Package, href: "/products?category=kontrolcu" },
      { label: "Gaming Sandalye", sub: "Ergonomik & konforlu", icon: Star, href: "/products?category=sandalye" },
    ],
  },
  {
    heading: "MARKALAR",
    items: [
      { label: "ASUS ROG", sub: "Republic of Gamers", icon: Wrench, href: "/products?brand=ASUS", badge: "ÇOK SATAN" },
      { label: "MSI", sub: "True Gaming", icon: Wrench, href: "/products?brand=MSI" },
      { label: "Gigabyte AORUS", sub: "Amiral gemisi seri", icon: Wrench, href: "/products?brand=Gigabyte" },
    ],
  },
  {
    heading: "ÇİP EKOSİSTEMLERİ",
    items: [
      { label: "NVIDIA", sub: "GeForce RTX, DLSS 4", icon: Zap, href: "/products?brand=NVIDIA" },
      { label: "AMD", sub: "Ryzen & Radeon RX", icon: Cpu, href: "/products?brand=AMD" },
      { label: "Intel", sub: "Core Ultra serisi", icon: Cpu, href: "/products?brand=Intel" },
    ],
  },
];

const popularConfigs = [
  { label: "1080p / 144Hz", sub: "Rekabetçi başlangıç", href: "/products?category=hazir-sistem" },
  { label: "1440p / 240Hz", sub: "Yüksek FPS rekabetçi", href: "/products?category=hazir-sistem" },
  { label: "4K Ultra", sub: "Amiral gemisi", href: "/products?category=hazir-sistem" },
];

function OnlineCounter() {
  const [count, setCount] = useState(() => {
    const base = 142;
    const variance = Math.floor(Math.sin(Date.now() / 60000) * 30);
    return base + variance;
  });
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(80, Math.min(240, c + delta));
      });
    }, 8000);
    return () => clearInterval(id);
  }, []);
  return <>{count}</>;
}

export function Navbar() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const { count: wishlistCount } = useWishlist();
  const [megaOpen, setMegaOpen] = useState(false);
  const [location] = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const itemCount = cart?.itemCount || 0;

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  const { data: searchResults } = useListProducts(
    { search: searchQuery, limit: 6 } as any,
    { query: { enabled: searchQuery.length >= 2, queryKey: ["search-products", searchQuery] } }
  );

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMegaOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => { setMegaOpen(false); setSearchOpen(false); setSearchQuery(""); setMobileOpen(false); }, [location]);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#080808]/95 backdrop-blur border-b border-white/8"
      style={{ boxShadow: "0 1px 0 rgba(0,255,65,0.15), 0 4px 24px rgba(0,0,0,0.8)" }}>
      {/* Top accent line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-70" />
      {/* Flash Sale Banner */}
      <CyberFlashSaleBanner discount={25} label="FLASH SATIŞ — Seçili ürünlerde" />

      <div className="container mx-auto flex h-14 items-center px-4 gap-6">
        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-[5px] p-1.5 shrink-0"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menü"
        >
          <motion.span animate={{ rotate: mobileOpen ? 45 : 0, y: mobileOpen ? 7 : 0 }} transition={{ duration: 0.2 }}
            className="block w-5 h-[2px] bg-primary origin-center" />
          <motion.span animate={{ opacity: mobileOpen ? 0 : 1, scaleX: mobileOpen ? 0 : 1 }} transition={{ duration: 0.15 }}
            className="block w-5 h-[2px] bg-white/40" />
          <motion.span animate={{ rotate: mobileOpen ? -45 : 0, y: mobileOpen ? -7 : 0 }} transition={{ duration: 0.2 }}
            className="block w-5 h-[2px] bg-primary/70 origin-center" />
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative w-8 h-8 flex items-center justify-center"
            style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))", background: "rgba(0,255,65,0.15)", border: "1px solid rgba(0,255,65,0.5)" }}>
            <Monitor className="h-4 w-4 text-primary" />
          </div>
          <span className="font-mono font-black text-base tracking-[0.15em] glow-green text-primary">
            TEKDEN<span className="text-white/90">GAMING</span>
          </span>
        </Link>

        {/* Nav links — desktop only */}
        <nav className="hidden md:flex items-center gap-0 text-sm font-bold tracking-wide" ref={menuRef}>
          <button
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((v) => !v)}
            className={`flex items-center gap-1 px-3 py-1.5 uppercase text-xs tracking-widest transition-colors ${megaOpen ? "text-primary" : "text-white/50 hover:text-white"}`}
          >
            Kendin Topla
            <ChevronDown className={`h-3 w-3 transition-transform ${megaOpen ? "rotate-180 text-primary" : ""}`} />
          </button>

          {[
            { label: "Hazır PC", href: "/products?category=hazir-sistem", accent: false },
            { label: "Yeni", href: "/products?newArrival=true", accent: false },
            { label: "Kategoriler", href: "/categories", accent: false },
            { label: "Markalar", href: "/brands", accent: false },
            { label: "Fırsatlar", href: "/deals", accent: false },
            { label: "⚡ Flash", href: "/flash-sales", accent: true },
            { label: "Blog", href: "/blog", accent: false },
            { label: "Topluluk", href: "/community", accent: false },
            { label: "📊 Stats", href: "/stats", accent: false },
            { label: "⚙ PC Kur", href: "/build", accent: true },
          ].map((item) => (
            <Link key={item.label} href={item.href}
              className={`px-3 py-1.5 uppercase text-xs tracking-widest transition-colors ${item.accent ? "text-primary/80 hover:text-primary font-black" : "text-white/50 hover:text-white"}`}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex-1" />

        {/* Search bar with autocomplete */}
        <div ref={searchRef} className="relative hidden md:block">
          <div
            className="flex items-center gap-2 bg-white/5 border px-3 py-1.5 w-56 transition-colors"
            style={{
              clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
              borderColor: searchOpen ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.10)",
            }}
          >
            <Search className="h-3.5 w-3.5 text-white/30 shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  window.location.href = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/search?q=${encodeURIComponent(searchQuery.trim())}`;
                  setSearchOpen(false);
                }
                if (e.key === "Escape") setSearchOpen(false);
              }}
              placeholder="Ürün, marka, model ara..."
              className="bg-transparent text-xs text-white/70 placeholder:text-white/25 outline-none w-full"
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(""); setSearchOpen(false); }} className="shrink-0">
                <X className="h-3 w-3 text-white/25 hover:text-white/60 transition-colors" />
              </button>
            )}
          </div>

          {/* Dropdown */}
          <AnimatePresence>
            {searchOpen && searchQuery.length < 2 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.12 }}
                className="absolute top-full left-0 right-0 mt-1 z-50 border border-white/10 bg-[#0d0d0d] overflow-hidden"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))", boxShadow: "0 16px 48px rgba(0,0,0,0.9)" }}
              >
                <div className="h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
                <div className="px-3 py-2 border-b border-white/5">
                  <span className="text-[8px] font-mono font-black text-white/20 uppercase tracking-widest">Popüler Aramalar</span>
                </div>
                <div className="p-2.5 flex flex-wrap gap-1.5">
                  {[
                    { label: "RTX 4090", icon: "⚡" },
                    { label: "Ryzen 9", icon: "💻" },
                    { label: "DDR5 RAM", icon: "💾" },
                    { label: "Gaming Monitör", icon: "🖥" },
                    { label: "Mekanik Klavye", icon: "⌨" },
                    { label: "AIO Soğutma", icon: "❄" },
                  ].map(({ label, icon }) => (
                    <button key={label} onClick={() => { setSearchQuery(label); setSearchOpen(true); }}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono border border-white/8 hover:border-primary/30 hover:bg-primary/5 text-white/40 hover:text-primary transition-all"
                      style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                      {icon} {label}
                    </button>
                  ))}
                </div>
                <div className="px-3 py-2 border-t border-white/5">
                  <span className="text-[8px] font-mono text-white/15">Hızlı kategoriler:</span>
                  <div className="flex gap-2 mt-1.5 flex-wrap">
                    {[
                      { label: "GPU", href: "/products?category=gpu" },
                      { label: "CPU", href: "/products?category=cpu" },
                      { label: "RAM", href: "/products?category=ram" },
                      { label: "SSD", href: "/products?category=ssd" },
                      { label: "Monitör", href: "/products?category=monitor" },
                    ].map(({ label, href }) => (
                      <Link key={label} href={href} onClick={() => setSearchOpen(false)}>
                        <span className="text-[8px] font-mono text-primary/40 hover:text-primary transition-colors cursor-pointer">{label} →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
            {searchOpen && searchQuery.length >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.12 }}
                className="absolute top-full left-0 right-0 mt-1 z-50 border border-white/10 bg-[#0d0d0d] overflow-hidden"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))", boxShadow: "0 16px 48px rgba(0,0,0,0.9)" }}
              >
                {/* Top accent */}
                <div className="h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                {!searchResults || searchResults.products.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <Search className="h-6 w-6 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-white/25">Sonuç bulunamadı</p>
                  </div>
                ) : (
                  <>
                    <div className="px-3 py-1.5 border-b border-white/5">
                      <span className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest">
                        {searchResults.products.length} sonuç bulundu
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {searchResults.products.map((product) => {
                        const disc = product.originalPrice
                          ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
                        return (
                          <Link key={product.id} href={`/products/${product.id}`}>
                            <div className="group flex items-center gap-3 px-3 py-2.5 hover:bg-white/4 border-b border-white/4 last:border-0 cursor-pointer transition-colors"
                              onClick={() => setSearchOpen(false)}>
                              <div className="w-9 h-9 bg-black/60 flex items-center justify-center border border-white/5 shrink-0">
                                <img src={product.imageUrl || FALLBACK_IMAGE} alt={product.name}
                                  className="max-w-full max-h-full object-contain p-0.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[9px] font-mono text-white/25 uppercase">{product.brand}</p>
                                <p className="text-xs font-bold text-white/65 group-hover:text-white truncate transition-colors"
                                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                                  {product.name}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="font-mono font-black text-xs text-primary">
                                  {product.price.toLocaleString("tr-TR")} ₺
                                </p>
                                {disc > 0 && (
                                  <span className="text-[8px] font-black text-white bg-secondary px-1">%{disc}</span>
                                )}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                    <Link href={`/search?q=${encodeURIComponent(searchQuery)}`}>
                      <div className="flex items-center justify-center gap-1.5 px-3 py-2.5 border-t border-white/6 hover:bg-white/4 cursor-pointer transition-colors"
                        onClick={() => setSearchOpen(false)}>
                        <Search className="h-3 w-3 text-primary/50" />
                        <span className="text-[10px] font-mono font-black text-primary/70">
                          Gelişmiş Arama →
                        </span>
                      </div>
                    </Link>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Online users badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 border border-white/5 bg-white/2"
          style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[9px] font-mono text-white/25">
            <OnlineCounter /> aktif
          </span>
        </div>

        {/* Notification Center */}
        <div className="hidden md:block">
          <NotificationCenter />
        </div>

        {/* Admin shortcut */}
        <Link href="/admin">
          <button className="flex items-center gap-1.5 px-2 py-1.5 border border-white/8 hover:border-primary/40 transition-all group"
            style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}
            title="Admin Paneli">
            <Shield className="h-3.5 w-3.5 text-white/25 group-hover:text-primary transition-colors" />
          </button>
        </Link>

        {/* Wishlist */}
        <Link href="/wishlist">
          <button className="relative flex items-center gap-1.5 px-2.5 py-1.5 border transition-all"
            style={{
              clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))",
              borderColor: wishlistCount > 0 ? "rgba(236,72,153,0.5)" : "rgba(255,255,255,0.10)",
              background: wishlistCount > 0 ? "rgba(236,72,153,0.06)" : "transparent",
            }}>
            <Heart className="h-4 w-4 transition-colors" style={{ color: wishlistCount > 0 ? "rgb(236,72,153)" : "rgba(255,255,255,0.4)" }} />
            {wishlistCount > 0 && (
              <span className="text-xs font-mono font-black" style={{ color: "rgb(236,72,153)" }}>{wishlistCount}</span>
            )}
          </button>
        </Link>

        {/* Cart with hover mini-preview */}
        <div className="relative" ref={cartRef}
          onMouseEnter={() => setCartOpen(true)}
          onMouseLeave={() => setCartOpen(false)}>
          <Link href="/cart">
            <button className="relative flex items-center gap-2 px-3 py-1.5 border transition-all"
              style={{
                clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))",
                borderColor: itemCount > 0 ? "rgba(0,255,65,0.6)" : "rgba(255,255,255,0.12)",
                background: itemCount > 0 ? "rgba(0,255,65,0.08)" : "transparent",
                boxShadow: itemCount > 0 ? "0 0 12px rgba(0,255,65,0.12)" : "none",
              }}>
              <ShoppingCart className="h-4 w-4 text-white/70" />
              {itemCount > 0 && (
                <motion.span key={itemCount} initial={{ scale: 1.6 }} animate={{ scale: 1 }}
                  className="text-xs font-mono font-black text-primary">{itemCount}</motion.span>
              )}
            </button>
          </Link>

          {/* Mini cart dropdown */}
          <AnimatePresence>
            {cartOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: .96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: .97 }}
                transition={{ duration: .15 }}
                className="absolute top-full right-0 mt-2 w-72 z-50 border border-white/10 bg-[#0d0d0d] overflow-hidden"
                style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))", boxShadow: "0 20px 60px rgba(0,0,0,.9), 0 0 0 1px rgba(0,255,65,0.08)" }}
              >
                <div className="h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
                  <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">
                    Sepetim
                  </span>
                  {itemCount > 0 && (
                    <span className="text-[8px] font-mono text-primary/60">{itemCount} ürün</span>
                  )}
                </div>

                {/* Cart items */}
                {!cart || !cart.items || cart.items.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <ShoppingCart className="h-8 w-8 text-white/8 mx-auto mb-2" />
                    <p className="text-xs text-white/20 font-mono">Sepetiniz boş</p>
                  </div>
                ) : (
                  <>
                    <div className="max-h-60 overflow-y-auto divide-y divide-white/4">
                      {cart.items.slice(0, 4).map((item: any) => (
                        <div key={item.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/3 transition-colors">
                          <div className="w-9 h-9 bg-black/50 border border-white/5 flex items-center justify-center shrink-0"
                            style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                            <img src={item.product?.imageUrl || "/images/placeholder.png"} alt={item.product?.name || ""}
                              className="max-w-full max-h-full object-contain p-0.5"
                              onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/images/placeholder.png"; }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[9px] font-bold text-white/55 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                              {item.product?.name}
                            </p>
                            <p className="text-[8px] font-mono text-white/25">{item.quantity} adet</p>
                          </div>
                          <div className="shrink-0">
                            <p className="text-[10px] font-mono font-black text-primary">
                              {((item.product?.price ?? 0) * item.quantity).toLocaleString("tr-TR")} ₺
                            </p>
                          </div>
                        </div>
                      ))}
                      {cart.items.length > 4 && (
                        <div className="px-4 py-2 text-center">
                          <span className="text-[8px] font-mono text-white/20">+{cart.items.length - 4} ürün daha</span>
                        </div>
                      )}
                    </div>

                    {/* Total + CTA */}
                    <div className="border-t border-white/6 px-4 py-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-white/30 uppercase">Toplam</span>
                        <span className="font-mono font-black text-sm text-primary">
                          {(cart.total ?? 0).toLocaleString("tr-TR")} ₺
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Link href="/cart" className="flex-1">
                          <button className="w-full py-2 text-[9px] font-black uppercase tracking-wider border border-white/15 text-white/50 hover:border-white/30 hover:text-white transition-all"
                            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                            Sepeti Gör
                          </button>
                        </Link>
                        <Link href="/checkout" className="flex-1">
                          <button className="w-full py-2 text-[9px] font-black uppercase tracking-wider bg-primary text-black hover:bg-primary/90 transition-all"
                            style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                            Ödeme →
                          </button>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-[#0a0a0a] border-r border-white/8 md:hidden overflow-y-auto"
              style={{ boxShadow: "4px 0 40px rgba(0,0,0,0.9)" }}
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-4 h-14 border-b border-white/8">
                <span className="font-mono font-black text-sm text-primary tracking-widest">TEKDEN<span className="text-white/70">GAMING</span></span>
                <button onClick={() => setMobileOpen(false)} className="p-1 text-white/30 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="h-[1px] bg-gradient-to-r from-primary/50 via-primary/20 to-transparent" />

              {/* Mobile search */}
              <div className="p-4 border-b border-white/6">
                <div className="flex items-center gap-2 bg-white/4 border border-white/10 px-3 py-2"
                  style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                  <Search className="h-3.5 w-3.5 text-white/25 shrink-0" />
                  <input placeholder="Ürün ara..."
                    className="bg-transparent text-xs text-white/70 placeholder:text-white/25 outline-none w-full"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const q = (e.target as HTMLInputElement).value.trim();
                        if (q) window.location.href = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/products?search=${encodeURIComponent(q)}`;
                      }
                    }}
                  />
                </div>
              </div>

              {/* Nav links */}
              <div className="px-4 py-3 space-y-1">
                <p className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest pb-1">/// MENÜ</p>
                {[
                  { label: "Anasayfa", href: "/" },
                  { label: "Tüm Ürünler", href: "/products" },
                  { label: "Hazır PC", href: "/products?category=hazir-sistem" },
                  { label: "Yeni Gelenler", href: "/products?newArrival=true" },
                  { label: "Kategoriler", href: "/categories" },
                  { label: "Fırsatlar", href: "/deals" },
                  { label: "Blog & Rehberler", href: "/blog" },
                  { label: "Gaming Haberleri", href: "/news" },
                  { label: "Setup Galerisi", href: "/gaming-setup" },
                  { label: "Liderlik Tablosu", href: "/leaderboard" },
                  { label: "Puan Sistemi", href: "/loyalty" },
                  { label: "Arkadaşını Davet Et", href: "/referral" },
                  { label: "İade & Değişim", href: "/returns" },
                  { label: "Favoriler", href: "/wishlist" },
                  { label: "Sipariş Takip", href: "/order-tracking" },
                  { label: "Sepetim", href: "/cart" },
                  { label: "Hakkımızda", href: "/about" },
                  { label: "SSS", href: "/faq" },
                ].map((item) => (
                  <Link key={item.label} href={item.href}>
                    <div className="flex items-center gap-2 px-2 py-2.5 text-sm font-bold text-white/55 hover:text-white hover:bg-white/4 transition-colors border-l-2 border-transparent hover:border-primary/40">
                      <ArrowRight className="h-3 w-3 text-primary/30 shrink-0" />
                      {item.label}
                    </div>
                  </Link>
                ))}
              </div>

              {/* PC Kur CTA */}
              <div className="px-4 pb-4 pt-2">
                <Link href="/build">
                  <div className="p-3 border border-primary/25 bg-primary/6 flex items-center gap-2"
                    style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                    <Layers className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="font-mono font-black text-xs text-primary uppercase tracking-wider">⚙ PC Kur</p>
                      <p className="text-[9px] text-white/30">Adım adım sistemi kendin oluştur</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-primary/50 ml-auto shrink-0" />
                  </div>
                </Link>
              </div>

              {/* Brands */}
              <div className="px-4 pt-2 border-t border-white/6">
                <p className="text-[9px] font-mono font-black text-white/20 uppercase tracking-widest mb-2 pt-2">/// MARKALAR</p>
                <div className="flex flex-wrap gap-1.5">
                  {["NVIDIA", "AMD", "Intel", "ASUS", "MSI", "Corsair"].map((b) => (
                    <Link key={b} href={`/products?brand=${b}`}>
                      <span className="text-[9px] font-mono font-bold px-2 py-1 border border-white/8 text-white/35 hover:border-primary/30 hover:text-primary/60 transition-colors cursor-pointer"
                        style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                        {b}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Mega Menu ── */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            onMouseLeave={() => setMegaOpen(false)}
            className="absolute top-full left-0 right-0 z-50 bg-[#080808]/98 backdrop-blur-xl border-b border-white/8"
            style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.9), inset 0 1px 0 rgba(0,255,65,0.1)" }}
          >
            {/* Top accent */}
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

            <div className="container mx-auto px-4 py-6">
              <div className="grid grid-cols-12 gap-6">

                {/* Left panel */}
                <div className="col-span-3 space-y-4 border-r border-white/6 pr-6">
                  {/* Build CTA */}
                  <div className="relative p-4 border border-primary/25 bg-primary/5"
                    style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)" }}>
                    <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[1px] border-r-[1px] border-primary/60" />
                    <p className="font-mono font-black text-xs text-primary uppercase tracking-widest mb-1">⚙ Kendin Topla</p>
                    <p className="text-xs text-white/40 leading-relaxed mb-3">Parça parça, adım adım kendi gaming sistemi.</p>
                    <Link href="/products">
                      <button className="w-full py-1.5 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
                        style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                        Sistemi Kur →
                      </button>
                    </Link>
                  </div>

                  {/* Ready systems */}
                  <div className="relative p-4 border border-secondary/25 bg-secondary/5"
                    style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)" }}>
                    <div className="absolute top-0 right-0 w-[10px] h-[10px] border-t-[1px] border-r-[1px] border-secondary/60" />
                    <p className="font-mono font-black text-xs text-secondary uppercase tracking-widest mb-1">▣ Hazır Sistemler</p>
                    <p className="text-xs text-white/40 leading-relaxed mb-3">Test edilmiş · Dengeli · Garantili PC'ler.</p>
                    <Link href="/products?category=hazir-sistem">
                      <button className="w-full py-1.5 text-[10px] font-black uppercase tracking-widest text-white bg-secondary/80 hover:bg-secondary transition-colors"
                        style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                        İncele →
                      </button>
                    </Link>
                  </div>

                  {/* Configs */}
                  <div className="space-y-1 pt-1">
                    <p className="text-[9px] font-mono font-black uppercase tracking-widest text-white/20 px-1 mb-2">
                      /// POPÜLER YAPILAR
                    </p>
                    {popularConfigs.map((c) => (
                      <Link key={c.label} href={c.href}>
                        <div className="group flex items-center gap-2.5 px-2 py-1.5 hover:bg-white/4 transition-colors cursor-pointer">
                          <span className="text-primary/50 group-hover:text-primary text-xs font-mono transition-colors">›</span>
                          <div>
                            <p className="text-xs font-bold text-white/70 group-hover:text-white transition-colors">{c.label}</p>
                            <p className="text-[10px] text-white/30">{c.sub}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Component grid */}
                <div className="col-span-9">
                  <div className="grid grid-cols-3 gap-x-6 gap-y-4">
                    {menuSections.map((section) => (
                      <div key={section.heading} className="space-y-1">
                        <p className="text-[9px] font-mono font-black uppercase tracking-widest text-white/20 pb-1.5 border-b border-white/6 mb-2">
                          /// {section.heading}
                        </p>
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link key={item.label} href={item.href}>
                              <div className="group flex items-start gap-2 px-2 py-1.5 hover:bg-white/4 transition-colors cursor-pointer">
                                <div className="mt-0.5 p-1 border border-white/8 group-hover:border-primary/40 group-hover:bg-primary/8 transition-all shrink-0">
                                  <Icon className="h-2.5 w-2.5 text-white/30 group-hover:text-primary transition-colors" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-bold text-white/65 group-hover:text-white transition-colors">
                                      {item.label}
                                    </span>
                                    {"badge" in item && item.badge && (
                                      <span className="text-[8px] font-black px-1 py-px bg-secondary/20 text-secondary border border-secondary/30">
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-white/25 leading-tight mt-px">{item.sub}</p>
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* AI Banner */}
              <div className="mt-5 pt-4 border-t border-white/6">
                <div className="flex items-center gap-4 p-3 border border-primary/15 bg-primary/4"
                  style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
                  <div className="p-2 border border-primary/30 bg-primary/10 shrink-0">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <span className="font-mono font-black text-xs text-primary uppercase tracking-widest">AI Asistan — 7/24 Aktif</span>
                    <p className="text-[10px] text-white/35 mt-0.5">Bütçeni ve oyunlarını söyle, saniyeler içinde ideal yapılandırmayı önerelim.</p>
                  </div>
                  <div className="hidden md:flex items-center gap-3 border border-white/8 px-3 py-2 shrink-0 bg-white/3">
                    <div className="text-[9px] text-white/30 italic">"40K bütçe, Valorant oynuyorum"</div>
                    <span className="text-white/15">→</span>
                    <div className="text-[9px] text-primary/80">"Hesap Pro sistemi tam sana göre"</div>
                  </div>
                  <Link href="/">
                    <button className="shrink-0 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
                      style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                      Konuş →
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
