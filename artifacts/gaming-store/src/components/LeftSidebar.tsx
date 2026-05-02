import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Monitor, HardDrive, Gamepad2, Wifi, Printer,
  Code, Package, ChevronRight, Laptop, Keyboard,
  Mouse, Headphones, Wind, Box, Zap, Server, Wrench
} from "lucide-react";

interface SidebarItem {
  label: string;
  icon: React.ElementType;
  href: string;
  children?: { label: string; href: string }[];
  hot?: boolean;
}

const sidebarItems: SidebarItem[] = [
  {
    label: "Bilgisayar Parçaları",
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
      { label: "Termal Macun", href: "/products" },
      { label: "Powersupply", href: "/products" },
    ],
  },
  {
    label: "OEM Paketler",
    icon: Package,
    href: "/products",
  },
  {
    label: "Bilgisayar",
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
    label: "Çevre Birimleri",
    icon: Keyboard,
    href: "/products",
    children: [
      { label: "Monitör", href: "/products" },
      { label: "Klavye", href: "/products" },
      { label: "Mouse", href: "/products" },
      { label: "Kulaklık", href: "/products" },
      { label: "Mouse Pad", href: "/products" },
      { label: "Ses Sistemi", href: "/products" },
      { label: "Mikrofon", href: "/products" },
      { label: "Webcam", href: "/products" },
      { label: "Oyuncu Koltukları", href: "/products" },
    ],
  },
  {
    label: "Depolama",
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
    label: "Oyun ve Hobi",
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
    label: "Network",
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
    label: "Ofis Ürünleri",
    icon: Printer,
    href: "/products",
    children: [
      { label: "Lazer Yazıcılar", href: "/products" },
      { label: "Inkjet Yazıcılar", href: "/products" },
      { label: "Projeksiyon", href: "/products" },
    ],
  },
  {
    label: "Yazılım",
    icon: Code,
    href: "/products",
    children: [
      { label: "İşletim Sistemi", href: "/products" },
      { label: "Ofis Yazılımı", href: "/products" },
      { label: "Internet Security", href: "/products" },
    ],
  },
  {
    label: "Kendin Topla",
    icon: Wrench,
    href: "/products",
    hot: true,
  },
];

export function LeftSidebar() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="relative w-[200px] shrink-0 hidden lg:block">
      <div
        className="bg-card/80 border border-border/50 rounded-xl overflow-visible"
        onMouseLeave={() => setHovered(null)}
      >
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isHovered = hovered === item.label;
          return (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={() => setHovered(item.label)}
            >
              <Link href={item.href}>
                <div
                  className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors group border-b border-border/20 last:border-0 ${
                    isHovered
                      ? "bg-primary/10 text-primary"
                      : "text-foreground/70 hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-medium leading-tight flex-1">{item.label}</span>
                  {item.hot && (
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
                      HOT
                    </span>
                  )}
                  {item.children && (
                    <ChevronRight className="h-3 w-3 shrink-0 opacity-50 group-hover:opacity-100" />
                  )}
                </div>
              </Link>

              {/* Flyout submenu */}
              <AnimatePresence>
                {isHovered && item.children && (
                  <motion.div
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.12 }}
                    className="absolute left-full top-0 z-50 w-48 bg-card border border-border/60 rounded-xl shadow-2xl shadow-black/50 overflow-hidden"
                    style={{ marginLeft: "4px" }}
                  >
                    {item.children.map((child) => (
                      <Link key={child.label} href={child.href}>
                        <div className="px-4 py-2 text-xs text-foreground/70 hover:text-primary hover:bg-primary/8 transition-colors border-b border-border/20 last:border-0 cursor-pointer">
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
