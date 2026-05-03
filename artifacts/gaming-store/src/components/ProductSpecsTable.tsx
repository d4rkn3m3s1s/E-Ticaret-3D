import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Cpu, Zap } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Spec {
  label: string;
  value: string;
  highlight?: boolean;
}

interface SpecGroup {
  group: string;
  specs: Spec[];
}

const DEFAULT_SPECS: SpecGroup[] = [
  {
    group: "Teknik Özellikler",
    specs: [
      { label: "Bağlantı", value: "PCIe 4.0 x16" },
      { label: "Form Faktörü", value: "ATX" },
      { label: "TDP", value: "320W", highlight: true },
      { label: "Soğutma", value: "Çift Fan (PWM)" },
    ],
  },
  {
    group: "Bellek & Depolama",
    specs: [
      { label: "Bellek Tipi", value: "GDDR6X" },
      { label: "Bellek Kapasitesi", value: "24 GB", highlight: true },
      { label: "Bellek Hızı", value: "21 Gbps" },
      { label: "Bellek Yolu", value: "384-bit" },
    ],
  },
  {
    group: "Çıkış & Bağlantı",
    specs: [
      { label: "Ekran Çıkışı", value: "3× DisplayPort 1.4, 1× HDMI 2.1" },
      { label: "Max Çözünürlük", value: "7680×4320 (8K)" },
      { label: "Max FPS (1080p)", value: "500+ FPS", highlight: true },
    ],
  },
];

interface Props {
  specs?: SpecGroup[];
}

export function ProductSpecsTable({ specs = DEFAULT_SPECS }: Props) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set([specs[0]?.group]));

  const toggle = (group: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 mb-3">
        <Cpu className="h-3.5 w-3.5 text-primary/50" />
        <span className="text-[9px] font-mono font-black text-white/30 uppercase tracking-widest">TEKNİK ÖZELLİKLER</span>
      </div>

      {specs.map(({ group, specs: rows }) => {
        const isOpen = openGroups.has(group);
        return (
          <div key={group} className="border border-white/5 overflow-hidden" style={{ clipPath: clip(8) }}>
            <button onClick={() => toggle(group)}
              className="w-full flex items-center justify-between px-4 py-2.5 bg-white/2 hover:bg-white/4 transition-colors text-left">
              <span className="text-[9px] font-mono font-black text-white/40 uppercase tracking-wider">{group}</span>
              <ChevronDown className={`h-3 w-3 text-white/15 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="divide-y divide-white/4">
                    {rows.map((row, i) => (
                      <div key={i} className="flex items-center justify-between px-4 py-2 hover:bg-white/1 transition-colors">
                        <span className="text-[9px] font-mono text-white/25">{row.label}</span>
                        <span className={`text-[9px] font-mono font-black ${row.highlight ? "text-primary" : "text-white/50"}`}>
                          {row.highlight && <Zap className="h-2 w-2 text-primary inline mr-0.5 -mt-0.5" />}
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
