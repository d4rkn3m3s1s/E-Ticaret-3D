import { motion } from "framer-motion";
import { Link } from "wouter";
import { Hash } from "lucide-react";

interface Tag {
  label: string;
  count: number;
  href: string;
  color?: string;
}

const TAGS: Tag[] = [
  { label: "RTX 4090", count: 234, href: "/products?q=rtx+4090", color: "#00ff41" },
  { label: "Gaming Mouse", count: 189, href: "/products?category=mouse", color: "#00d4ff" },
  { label: "DDR5", count: 156, href: "/products?q=ddr5" },
  { label: "NVMe SSD", count: 143, href: "/products?q=nvme" },
  { label: "Mekanik Klavye", count: 128, href: "/products?category=klavye", color: "#a78bfa" },
  { label: "Kulaklık", count: 119, href: "/products?category=kulaklik" },
  { label: "1440p Monitor", count: 98, href: "/products?q=1440p", color: "#f59e0b" },
  { label: "Gaming Koltuk", count: 87, href: "/products?category=koltuk" },
  { label: "RGB Aydınlatma", count: 76, href: "/products?q=rgb", color: "#ff00aa" },
  { label: "Mini PC", count: 65, href: "/products?q=mini+pc" },
  { label: "Webcam", count: 54, href: "/products?category=kamera" },
  { label: "USB Hub", count: 48, href: "/products?q=usb+hub" },
  { label: "Mousepad XL", count: 43, href: "/products?q=mousepad" },
  { label: "Capture Card", count: 38, href: "/products?q=capture+card", color: "#ff6b00" },
  { label: "Powerbank", count: 31, href: "/products?q=powerbank" },
];

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const maxCount = Math.max(...TAGS.map(t => t.count));

export function CyberTagCloud() {
  return (
    <div className="border border-white/8 bg-[#060606] p-4" style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
      <div className="flex items-center gap-2 mb-3">
        <Hash className="h-3.5 w-3.5 text-primary" />
        <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">Popüler Etiketler</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {TAGS.map((tag, i) => {
          const scale = 0.5 + (tag.count / maxCount) * 0.5;
          const color = tag.color ?? "#00ff41";
          const fontSize = Math.round(6 + scale * 4);
          return (
            <Link key={tag.label} href={tag.href}>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ scale: 1.08, y: -1 }}
                className="flex items-center gap-0.5 px-2 py-1 border hover:border-opacity-60 cursor-pointer transition-all group"
                style={{
                  clipPath: clip(4),
                  borderColor: `${color}${Math.round(10 + scale * 20).toString(16)}`,
                  background: `${color}${Math.round(scale * 8).toString(16).padStart(2, "0")}`,
                }}>
                <Hash className="h-2 w-2 shrink-0 opacity-40 group-hover:opacity-80 transition-opacity" style={{ color }} />
                <span style={{ fontSize, color: `${color}${Math.round(60 + scale * 40).toString(16)}`, fontFamily: "'Barlow Condensed',sans-serif" }}
                  className="font-bold leading-none group-hover:text-opacity-100 transition-all">
                  {tag.label}
                </span>
                <span className="text-[5px] font-mono text-white/15 ml-0.5">{tag.count}</span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
