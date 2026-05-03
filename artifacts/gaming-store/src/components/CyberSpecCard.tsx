import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, HardDrive, Monitor, Wind, Zap, Wifi, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";

interface Spec {
  label: string;
  value: string;
  note?: string;
  highlight?: boolean;
}

interface SpecGroup {
  title: string;
  icon: React.ElementType;
  color: string;
  specs: Spec[];
}

interface CyberSpecCardProps {
  productName?: string;
  groups?: SpecGroup[];
}

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const DEFAULT_GROUPS: SpecGroup[] = [
  {
    title: "İşlemci",
    icon: Cpu,
    color: "#00ff41",
    specs: [
      { label: "Model", value: "AMD Ryzen 9 7950X3D", highlight: true },
      { label: "Çekirdek", value: "16C / 32T" },
      { label: "Frekans", value: "4.2 GHz (Boost: 5.7 GHz)" },
      { label: "Önbellek", value: "128 MB L3 (3D V-Cache)" },
      { label: "TDP", value: "120W" },
    ],
  },
  {
    title: "Bellek",
    icon: HardDrive,
    color: "#a78bfa",
    specs: [
      { label: "Kapasite", value: "64 GB DDR5-6400", highlight: true },
      { label: "Bant Genişliği", value: "102.4 GB/s" },
      { label: "Gecikme", value: "CL32-39-39-102" },
      { label: "Voltaj", value: "1.35V" },
    ],
  },
  {
    title: "Depolama",
    icon: HardDrive,
    color: "#f59e0b",
    specs: [
      { label: "Birincil", value: "Samsung 990 Pro 2TB NVMe", highlight: true },
      { label: "Okuma Hızı", value: "7,450 MB/s" },
      { label: "Yazma Hızı", value: "6,900 MB/s" },
      { label: "IOPS", value: "1,400K (okuma)" },
    ],
  },
  {
    title: "Ekran",
    icon: Monitor,
    color: "#00d4ff",
    specs: [
      { label: "Panel", value: "ASUS ROG Swift OLED 27\"", highlight: true },
      { label: "Çözünürlük", value: "2560 × 1440 (QHD)" },
      { label: "Yenileme Hızı", value: "240 Hz" },
      { label: "Yanıt Süresi", value: "0.03 ms (GTG)" },
    ],
  },
  {
    title: "Soğutma",
    icon: Wind,
    color: "#34d399",
    specs: [
      { label: "Model", value: "ARCTIC Liquid Freezer III 360", highlight: true },
      { label: "Radyatör", value: "360 mm" },
      { label: "Fan", value: "3× 120 mm ARGB" },
      { label: "Pompa", value: "2,000 RPM" },
    ],
  },
];

export function CyberSpecCard({ productName = "RTX 4090 Oyuncu PC", groups = DEFAULT_GROUPS }: CyberSpecCardProps) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set([groups[0].title]));

  const toggleGroup = (title: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 bg-black/40 flex items-center gap-2">
        <Zap className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Teknik Özellikler — {productName}</span>
      </div>

      <div className="divide-y divide-white/4">
        {groups.map((group) => {
          const Icon = group.icon;
          const isOpen = openGroups.has(group.title);
          return (
            <div key={group.title}>
              <button
                onClick={() => toggleGroup(group.title)}
                className="flex items-center justify-between w-full px-4 py-3 hover:bg-white/2 transition-colors group">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 flex items-center justify-center border"
                    style={{ clipPath: clip(4), borderColor: `${group.color}30`, background: `${group.color}10` }}>
                    <Icon className="h-3 w-3" style={{ color: group.color }} />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-wider"
                    style={{ color: group.color, fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {group.title}
                  </span>
                  <span className="text-[7px] font-mono text-white/15">{group.specs.length} özellik</span>
                </div>
                {isOpen
                  ? <ChevronUp className="h-3 w-3 text-white/20" />
                  : <ChevronDown className="h-3 w-3 text-white/20" />}
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden">
                    <div className="px-4 pb-3 space-y-0">
                      {group.specs.map((spec, i) => (
                        <motion.div key={spec.label}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className={`flex items-center gap-3 py-2 border-b border-white/3 last:border-0 ${spec.highlight ? "bg-white/1 -mx-2 px-2" : ""}`}>
                          {spec.highlight && <CheckCircle className="h-3 w-3 shrink-0" style={{ color: group.color }} />}
                          {!spec.highlight && <div className="w-3 h-3 shrink-0" />}
                          <span className="text-[8px] font-mono text-white/25 w-28 shrink-0">{spec.label}</span>
                          <span className="text-[8px] font-mono font-bold flex-1"
                            style={{ color: spec.highlight ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.45)" }}>
                            {spec.value}
                          </span>
                          {spec.note && (
                            <span className="text-[6px] font-mono text-white/15 shrink-0">{spec.note}</span>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-white/5 bg-black/20 flex items-center justify-between">
        <span className="text-[7px] font-mono text-white/15">Tüm özellikler üretici standartları baz alınarak hazırlanmıştır</span>
        <button className="text-[7px] font-mono text-primary/40 hover:text-primary transition-colors">PDF İndir</button>
      </div>
    </div>
  );
}
