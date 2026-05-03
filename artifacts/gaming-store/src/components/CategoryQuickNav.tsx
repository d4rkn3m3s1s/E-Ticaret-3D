import { motion } from "framer-motion";
import { Link } from "wouter";
import { Monitor, Cpu, HardDrive, Headphones, Mouse, Keyboard, Gamepad2, Camera, Speaker, Zap } from "lucide-react";

const CATEGORIES = [
  { label: "Ekran Kartı", icon: Monitor, href: "/products?category=ekran-karti", color: "#00ff41" },
  { label: "İşlemci", icon: Cpu, href: "/products?category=islemci", color: "#00d4ff" },
  { label: "SSD / RAM", icon: HardDrive, href: "/products?category=depolama", color: "#a78bfa" },
  { label: "Kulaklık", icon: Headphones, href: "/products?category=kulaklik", color: "#ff6b00" },
  { label: "Mouse", icon: Mouse, href: "/products?category=mouse", color: "#ff00aa" },
  { label: "Klavye", icon: Keyboard, href: "/products?category=klavye", color: "#f59e0b" },
  { label: "Gamepad", icon: Gamepad2, href: "/products?category=gamepad", color: "#00ff41" },
  { label: "Kamera", icon: Camera, href: "/products?category=kamera", color: "#00d4ff" },
  { label: "Hoparlör", icon: Speaker, href: "/products?category=hoparlor", color: "#a78bfa" },
  { label: "Güç Kaynağı", icon: Zap, href: "/products?category=guc-kaynagi", color: "#ff6b00" },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CategoryQuickNav() {
  return (
    <div className="grid grid-cols-5 gap-2">
      {CATEGORIES.map((cat, i) => {
        const Icon = cat.icon;
        return (
          <Link key={cat.label} href={cat.href}>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ scale: 1.04, y: -2 }}
              className="flex flex-col items-center gap-2 p-3 border border-white/6 bg-[#0a0a0a] hover:border-white/15 cursor-pointer transition-all group"
              style={{ clipPath: clip(6) }}>
              <div className="w-9 h-9 flex items-center justify-center border group-hover:border-opacity-60 transition-all"
                style={{ clipPath: clip(4), borderColor: `${cat.color}30`, background: `${cat.color}08` }}>
                <Icon className="h-4 w-4 transition-colors" style={{ color: `${cat.color}70` }} />
              </div>
              <span className="text-[7px] font-mono text-white/30 group-hover:text-white/60 transition-colors text-center leading-tight uppercase tracking-wider">
                {cat.label}
              </span>
            </motion.div>
          </Link>
        );
      })}
    </div>
  );
}
