import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import {
  ShoppingCart, Monitor, Cpu, Zap, HardDrive, Wind, Box,
  Keyboard, Mouse, Headphones, MonitorPlay, Wifi, Package,
  ChevronDown, Bot, ArrowRight, Flame, Star, Wrench
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

/* ─── mega-menu data ─── */
const BUILD_SECTION = {
  label: "Kendin Topla",
  href: "/products",
  megaMenu: true,
};

const menuSections = [
  {
    heading: "İŞLEM & PERFORMANS",
    items: [
      { label: "İşlemci", sub: "Yeni nesil mimariyle güç ve verimlilik.", icon: Cpu, href: "/products?category=islemciler" },
      { label: "Ekran Kartı", sub: "4K oyun ve yapay zekâ için tasarlandı.", icon: Zap, href: "/products?category=ekran-kartlari", badge: "Sıcak" },
      { label: "Anakart", sub: "Sisteminin temeli — sessiz ve sağlam.", icon: Box, href: "/products?category=anakartlar" },
      { label: "Bellek", sub: "DDR5 hız, gecikmesiz akıcılık.", icon: Monitor, href: "/products?category=ram" },
    ],
  },
  {
    heading: "DEPOLAMA & GÜÇ",
    items: [
      { label: "SSD & Depolama", sub: "PCIe 4.0 hızında anında erişim.", icon: HardDrive, href: "/products" },
      { label: "Güç Kaynağı", sub: "Sessiz, verimli, güvenilir besleme.", icon: Zap, href: "/products" },
      { label: "Soğutma", sub: "Hava ve sıvı soğutma çözümleri.", icon: Wind, href: "/products?category=sogutma" },
      { label: "Kasa", sub: "Tasarım ve hava akışı, mükemmel uyumda.", icon: Box, href: "/products" },
    ],
  },
  {
    heading: "OYUNCU EKİPMANI",
    items: [
      { label: "Klavye", sub: "Mekanik ve düşük profilli oyuncu klavyeleri.", icon: Keyboard, href: "/products" },
      { label: "Mouse", sub: "Hassas sensör, hafif gövde, yüksek polling.", icon: Mouse, href: "/products" },
      { label: "Kulaklık", sub: "Sessiz iletişim ve uzamsal ses.", icon: Headphones, href: "/products" },
    ],
  },
  {
    heading: "EKRAN & AĞ",
    items: [
      { label: "Monitör", sub: "144Hz+ yenileme hızı, düşük gecikme.", icon: MonitorPlay, href: "/products" },
      { label: "Network", sub: "Yönlendirici, switch ve WiFi çözümleri.", icon: Wifi, href: "/products" },
      { label: "OEM Paketler", sub: "Kurumsal donanım kitleri.", icon: Package, href: "/products" },
    ],
  },
  {
    heading: "ÇİP & İŞLEMCİ",
    items: [
      { label: "Intel", sub: "14. nesil hibrit mimari.", icon: Cpu, href: "/products?brand=Intel" },
      { label: "AMD", sub: "Ryzen ve Radeon ekosistemi.", icon: Cpu, href: "/products?brand=AMD" },
      { label: "NVIDIA", sub: "GeForce RTX, DLSS 3.", icon: Zap, href: "/products?brand=NVIDIA" },
    ],
  },
  {
    heading: "DONANIM",
    items: [
      { label: "ASUS", sub: "ROG ve TUF serileri.", icon: Wrench, href: "/products?brand=ASUS", badge: "Çok Satan" },
      { label: "MSI", sub: "True Gaming.", icon: Wrench, href: "/products?brand=MSI" },
      { label: "Gigabyte", sub: "AORUS amiral gemileri.", icon: Wrench, href: "/products?brand=Gigabyte" },
    ],
  },
  {
    heading: "BELLEK & AKSESUAR",
    items: [
      { label: "Corsair", sub: "Bellek, soğutma, çevre birim.", icon: Box, href: "/products?brand=Corsair" },
      { label: "Samsung", sub: "NVMe SSD ve DRAM.", icon: HardDrive, href: "/products?brand=Samsung" },
      { label: "Tüm Markalar", sub: "Eksiksiz marka rehberi.", icon: Star, href: "/products" },
    ],
  },
];

const popularConfigs = [
  { label: "1080p Oyun", sub: "Sessiz başlangıç sistemi.", href: "/products?category=hazir-sistemler" },
  { label: "1440p Yüksek FPS", sub: "Yüksek kareli rekabetçi sistem.", href: "/products?category=hazir-sistemler" },
  { label: "4K Ultra", sub: "Amiral gemisi performans.", href: "/products?category=hazir-sistemler" },
];

export function Navbar() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const [megaOpen, setMegaOpen] = useState(false);
  const [location] = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  const itemCount = cart?.itemCount || 0;

  // close on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // close on navigation
  useEffect(() => { setMegaOpen(false); }, [location]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center px-4 gap-6">

        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 shrink-0">
          <div className="bg-primary/20 p-1.5 rounded-lg border border-primary/50">
            <Monitor className="h-5 w-5 text-primary" />
          </div>
          <span className="font-mono font-bold text-xl tracking-wider text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.5)]">
            TEKDEN<span className="text-foreground">GAMING</span>
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1 text-sm font-medium" ref={menuRef}>

          {/* Kendin Topla — mega trigger */}
          <button
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((v) => !v)}
            className={`flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${megaOpen ? "text-primary bg-primary/10" : "text-foreground/70 hover:text-primary hover:bg-primary/5"}`}
          >
            Kendin Topla
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
          </button>

          <Link
            href="/products?category=hazir-sistemler"
            className="px-3 py-2 rounded-md transition-colors text-foreground/70 hover:text-primary hover:bg-primary/5"
          >
            Hazır Sistemler
          </Link>

          <Link
            href="/products?newArrival=true"
            className="px-3 py-2 rounded-md transition-colors text-foreground/70 hover:text-primary hover:bg-primary/5"
          >
            Yeni
          </Link>

          <Link
            href="/categories"
            className="px-3 py-2 rounded-md transition-colors text-foreground/70 hover:text-primary hover:bg-primary/5"
          >
            Kategoriler
          </Link>
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Cart */}
        <Link href="/cart">
          <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary hover:bg-primary/10">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground">
                {itemCount}
              </Badge>
            )}
          </Button>
        </Link>
      </div>

      {/* ── Mega Menu ── */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            onMouseLeave={() => setMegaOpen(false)}
            className="absolute top-full left-0 right-0 z-50 border-t border-border/60 bg-background/98 backdrop-blur-xl shadow-2xl shadow-black/60"
          >
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-12 gap-6">

                {/* Left: Build CTA + Popular configs */}
                <div className="col-span-3 space-y-6 border-r border-border/40 pr-6">
                  {/* Build your own */}
                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-primary" />
                      <span className="font-mono font-bold text-sm text-primary uppercase tracking-wider">Kendin Topla</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Adım adım, parça parça kendi sistemini kur.
                    </p>
                    <Link href="/products">
                      <Button size="sm" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs mt-1">
                        Sistemi Kur <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                  </div>

                  {/* Ready Systems */}
                  <div className="rounded-xl bg-secondary/5 border border-secondary/20 p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Box className="h-4 w-4 text-secondary" />
                      <span className="font-mono font-bold text-sm text-secondary uppercase tracking-wider">Hazır Sistemler</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Test edilmiş, dengelenmiş, garantili PC'ler.
                    </p>
                    <Link href="/products?category=hazir-sistemler">
                      <Button size="sm" variant="outline" className="w-full border-secondary/40 text-secondary hover:bg-secondary/10 text-xs mt-1">
                        İncele <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </Link>
                  </div>

                  {/* Popular configs */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground px-1">
                      Popüler Yapılandırmalar
                    </p>
                    {popularConfigs.map((c) => (
                      <Link key={c.label} href={c.href}>
                        <div className="group flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-primary/8 transition-colors cursor-pointer">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary/50 group-hover:bg-primary transition-colors shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-foreground/80 group-hover:text-primary transition-colors">{c.label}</p>
                            <p className="text-xs text-muted-foreground">{c.sub}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Right: Component grid */}
                <div className="col-span-9">
                  <div className="grid grid-cols-4 gap-x-6 gap-y-5">
                    {menuSections.map((section) => (
                      <div key={section.heading} className="space-y-2">
                        <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground pb-1 border-b border-border/30">
                          {section.heading}
                        </p>
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link key={item.label} href={item.href}>
                              <div className="group flex items-start gap-2.5 rounded-lg px-2 py-1.5 hover:bg-primary/6 transition-colors cursor-pointer">
                                <div className="mt-0.5 rounded-md bg-card border border-border/60 p-1 shrink-0 group-hover:border-primary/40 group-hover:bg-primary/10 transition-colors">
                                  <Icon className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-foreground/80 group-hover:text-primary transition-colors truncate">
                                      {item.label}
                                    </span>
                                    {"badge" in item && item.badge && (
                                      <span className="shrink-0 text-[9px] font-bold px-1 py-0.5 rounded bg-primary/20 text-primary border border-primary/30 leading-none">
                                        {item.badge}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground leading-tight mt-0.5 line-clamp-2">
                                    {item.sub}
                                  </p>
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

              {/* AI Assistant banner */}
              <div className="mt-6 pt-5 border-t border-border/30">
                <div className="rounded-xl bg-gradient-to-r from-primary/10 via-secondary/5 to-transparent border border-primary/20 p-4 flex items-center gap-5">
                  <div className="shrink-0 bg-primary/15 border border-primary/30 rounded-xl p-3">
                    <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-mono font-bold text-sm text-primary">AI Asistan</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">7/24</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Karar veremedin mi? Bütçeni, kullanım amacını ve oyunlarını söyle — sana saniyeler içinde uygun yapılandırmayı önerelim.
                    </p>
                  </div>
                  <div className="shrink-0 hidden md:flex items-center gap-3 bg-card/50 border border-border/60 rounded-xl p-3 max-w-xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-[9px] font-bold text-primary">S</div>
                        <span className="text-[10px] text-foreground/70 italic">40 bin TL bütçe, Valorant ve LoL oynayacağım.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center text-[9px] font-bold text-secondary">AI</div>
                        <span className="text-[10px] text-foreground/70">"Hesap Pro" sistemi tam sana göre — 300+ FPS.</span>
                      </div>
                    </div>
                  </div>
                  <Link href="/products">
                    <Button size="sm" className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs">
                      AI ile Konuş <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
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
