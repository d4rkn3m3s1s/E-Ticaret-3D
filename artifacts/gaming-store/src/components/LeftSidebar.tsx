import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Monitor, HardDrive, Gamepad2, Wifi, Printer,
  Code, Package, ChevronRight, Laptop, Keyboard, Wrench
} from "lucide-react";

interface SidebarItem {
  label: string;
  icon: React.ElementType;
  href: string;
  children?: { label: string; href: string }[];
  hot?: boolean;
  badge?: string;
}

const sidebarItems: SidebarItem[] = [
  {
    label: "BİLGİSAYAR PARÇALARI",
    icon: Cpu,
    href: "/products",
    children: [
      { label: "İşlemci", href: "/products?category=islemciler" },
      { label: "Anakart", href: "/products?category=anakartlar" },
      { label: "Ekran Kartı", href: "/products?category=ekran-kartlari" },
      { label: "RAM (Bellek)", href: "/products?category=ram" },
      { label: "Bilgisayar Kasaları", href: "/products" },
      { label: "İşlemci Soğutucular", href: "/products?category=sogutma" },
      { label: "Kasa Fanları", href: "/products" },
      { label: "Powersupply", href: "/products" },
    ],
  },
  { label: "OEM PAKETLER", icon: Package, href: "/products" },
  {
    label: "BİLGİSAYAR",
    icon: Laptop,
    href: "/products",
    children: [
      { label: "Notebook", href: "/products" },
      { label: "RTX Slim Laptop", href: "/products" },
      { label: "Gaming PC", href: "/products?category=hazir-sistemler" },
      { label: "All in One", href: "/products" },
      { label: "Workstation", href: "/products" },
      { label: "Mini PC", href: "/products" },
    ],
  },
  {
    label: "ÇEVRE BİRİMLERİ",
    icon: Keyboard,
    href: "/products",
    children: [
      { label: "Monitör", href: "/products" },
      { label: "Klavye", href: "/products" },
      { label: "Mouse", href: "/products" },
      { label: "Kulaklık", href: "/products" },
      { label: "Mouse Pad", href: "/products" },
      { label: "Mikrofon", href: "/products" },
      { label: "Webcam", href: "/products" },
      { label: "Oyuncu Koltukları", href: "/products" },
    ],
  },
  {
    label: "DEPOLAMA",
    icon: HardDrive,
    href: "/products",
    children: [
      { label: "SSD", href: "/products" },
      { label: "Sabit Disk", href: "/products" },
      { label: "Taşınabilir Disk", href: "/products" },
      { label: "USB Bellek", href: "/products" },
      { label: "NAS", href: "/products" },
    ],
  },
  {
    label: "OYUN VE HOBİ",
    icon: Gamepad2,
    href: "/products",
    children: [
      { label: "Konsollar", href: "/products" },
      { label: "Gamepad", href: "/products" },
      { label: "Joystick", href: "/products" },
      { label: "Direksiyon", href: "/products" },
      { label: "VR Cihazları", href: "/products" },
    ],
  },
  {
    label: "NETWORK",
    icon: Wifi,
    href: "/products",
    children: [
      { label: "Router", href: "/products" },
      { label: "4G/5G Router", href: "/products" },
      { label: "Mesh", href: "/products" },
      { label: "Switch", href: "/products" },
      { label: "IP Kameralar", href: "/products" },
    ],
  },
  {
    label: "OFİS ÜRÜNLERİ",
    icon: Printer,
    href: "/products",
    children: [
      { label: "Lazer Yazıcılar", href: "/products" },
      { label: "Inkjet Yazıcılar", href: "/products" },
      { label: "Projeksiyon", href: "/products" },
    ],
  },
  {
    label: "YAZILIM",
    icon: Code,
    href: "/products",
    children: [
      { label: "İşletim Sistemi", href: "/products" },
      { label: "Ofis Yazılımı", href: "/products" },
      { label: "Internet Security", href: "/products" },
    ],
  },
  { label: "KENDİN TOPLA", icon: Wrench, href: "/products", hot: true },
];

export function LeftSidebar() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative w-[190px] shrink-0 hidden lg:block">
      <div
        className="border border-white/8 overflow-visible bg-[#090909]"
        style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
        onMouseLeave={() => setHovered(null)}
      >
        {/* Header */}
        <div className="px-3 py-2 border-b border-white/6 bg-primary/5">
          <span className="text-[9px] font-mono font-black uppercase tracking-[0.2em] text-primary/70">
            /// KATEGORİLER
          </span>
        </div>

        {sidebarItems.map((item, idx) => {
          const Icon = item.icon;
          const isHovered = hovered === item.label;
          return (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setHovered(item.label)}
            >
              <Link href={item.href}>
                <div className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-all border-b border-white/4 last:border-0 ${
                  isHovered
                    ? "bg-primary/8 text-primary border-l-2 border-l-primary"
                    : "text-white/50 hover:text-white/80"
                }`}>
                  <Icon className={`h-3.5 w-3.5 shrink-0 transition-colors ${isHovered ? "text-primary" : "text-white/25"}`} />
                  <span className="text-[11px] font-bold flex-1 leading-tight" style={{ fontFamily: "'Rajdhani', sans-serif", letterSpacing: "0.04em" }}>
                    {item.label}
                  </span>
                  {item.hot && (
                    <span className="text-[8px] font-black px-1 py-px bg-secondary text-white">HOT</span>
                  )}
                  {item.children && (
                    <ChevronRight className={`h-2.5 w-2.5 shrink-0 transition-all ${isHovered ? "text-primary translate-x-0.5" : "text-white/20"}`} />
                  )}
                </div>
              </Link>

              {/* Flyout */}
              <AnimatePresence>
                {isHovered && item.children && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.1 }}
                    className="absolute left-full top-0 z-50 w-52 bg-[#090909] border border-white/10 overflow-hidden"
                    style={{
                      marginLeft: "4px",
                      clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))",
                      boxShadow: "8px 8px 32px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(0,255,65,0.05)",
                    }}
                  >
                    <div className="px-3 py-1.5 border-b border-primary/10 bg-primary/5">
                      <span className="text-[8px] font-mono font-black uppercase tracking-widest text-primary/50">
                        /// {item.label}
                      </span>
                    </div>
                    {item.children.map((child) => (
                      <Link key={child.label} href={child.href}>
                        <div className="group flex items-center gap-2 px-3 py-2 text-xs text-white/45 hover:text-white hover:bg-primary/6 transition-all border-b border-white/4 last:border-0 cursor-pointer">
                          <span className="text-primary/30 group-hover:text-primary transition-colors text-[10px]">›</span>
                          {child.label}
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
