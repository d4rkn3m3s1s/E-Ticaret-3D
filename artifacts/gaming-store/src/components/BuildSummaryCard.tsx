import { motion } from "framer-motion";
import { Cpu, Zap, Box, HardDrive, Monitor, Wind, Package, Check, AlertTriangle } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const SLOTS = [
  { key: "cpu", label: "İşlemci", icon: Cpu, color: "#00ff41" },
  { key: "gpu", label: "Ekran Kartı", icon: Zap, color: "#00c8ff" },
  { key: "motherboard", label: "Anakart", icon: Box, color: "#a78bfa" },
  { key: "ram", label: "Bellek", icon: Monitor, color: "#fbbf24" },
  { key: "storage", label: "Depolama", icon: HardDrive, color: "#34d399" },
  { key: "psu", label: "Güç Kaynağı", icon: Package, color: "#f97316" },
  { key: "cooler", label: "Soğutucu", icon: Wind, color: "#06b6d4" },
];

interface BuildComponent {
  name: string;
  price: number;
  brand?: string;
}

interface Props {
  components: Partial<Record<string, BuildComponent>>;
  onSlotClick?: (slot: string) => void;
}

export function BuildSummaryCard({ components, onSlotClick }: Props) {
  const total = Object.values(components).reduce((s, c) => s + (c?.price ?? 0), 0);
  const filled = Object.keys(components).filter(k => !!components[k]).length;
  const pct = (filled / SLOTS.length) * 100;

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(14) }}>
      <div className="px-4 py-3 border-b border-white/5 bg-white/1 flex items-center justify-between">
        <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest">YAPILANDIRMA</span>
        <span className="text-[8px] font-mono text-primary/60 font-black">{filled}/{SLOTS.length} slot dolu</span>
      </div>

      {/* Progress */}
      <div className="h-1 bg-white/4">
        <motion.div className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }} />
      </div>

      <div className="p-3 space-y-1.5">
        {SLOTS.map(slot => {
          const comp = components[slot.key];
          return (
            <motion.button key={slot.key}
              onClick={() => onSlotClick?.(slot.key)}
              whileHover={{ scale: 1.01 }}
              className="w-full flex items-center gap-2.5 p-2 border transition-all text-left"
              style={{ clipPath: clip(6), borderColor: comp ? `${slot.color}20` : "rgba(255,255,255,0.05)", background: comp ? `${slot.color}04` : "transparent" }}>
              <div className="w-7 h-7 flex items-center justify-center border shrink-0"
                style={{ clipPath: clip(4), borderColor: comp ? `${slot.color}30` : "rgba(255,255,255,0.08)", background: comp ? `${slot.color}08` : "transparent" }}>
                <slot.icon className="h-3 w-3" style={{ color: comp ? slot.color : "rgba(255,255,255,0.15)" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[7px] font-mono text-white/15 uppercase tracking-wider">{slot.label}</div>
                <div className="text-[8px] font-mono truncate" style={{ color: comp ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.1)" }}>
                  {comp ? `${comp.brand ? comp.brand + " · " : ""}${comp.name}` : "Seçilmedi"}
                </div>
              </div>
              {comp ? (
                <div className="shrink-0 space-y-0.5 text-right">
                  <div className="text-[9px] font-mono font-black" style={{ color: slot.color }}>₺{comp.price.toLocaleString()}</div>
                  <Check className="h-2.5 w-2.5 ml-auto" style={{ color: slot.color }} />
                </div>
              ) : (
                <AlertTriangle className="h-3 w-3 text-white/10 shrink-0" />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="px-4 py-3 border-t border-white/5 bg-white/1 flex items-center justify-between">
        <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">Toplam</span>
        <span className="font-mono font-black text-lg text-primary">₺{total.toLocaleString()}</span>
      </div>
    </div>
  );
}
