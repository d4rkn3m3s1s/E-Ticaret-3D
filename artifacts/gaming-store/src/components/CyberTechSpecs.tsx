import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, ChevronDown, Copy, Check } from "lucide-react";

interface SpecGroup {
  group: string;
  color: string;
  specs: { key: string; value: string }[];
}

interface CyberTechSpecsProps {
  productName?: string;
  specs?: SpecGroup[];
}

const DEFAULT_SPECS: SpecGroup[] = [
  {
    group: "İşlemci",
    color: "#00ff41",
    specs: [
      { key: "Model", value: "Intel Core i9-14900KS" },
      { key: "Çekirdek", value: "24C/32T (8P+16E)" },
      { key: "Boost Frekans", value: "6.20 GHz" },
      { key: "Önbellek", value: "36MB L3" },
      { key: "TDP", value: "253W" },
    ],
  },
  {
    group: "Bellek",
    color: "#00d4ff",
    specs: [
      { key: "Tür", value: "DDR5-7200 XMP" },
      { key: "Kapasite", value: "64GB (2×32GB)" },
      { key: "Gecikme", value: "CL32-39-39-76" },
      { key: "Voltaj", value: "1.40V" },
    ],
  },
  {
    group: "Depolama",
    color: "#a78bfa",
    specs: [
      { key: "Arayüz", value: "PCIe 5.0 ×4 NVMe 2.0" },
      { key: "Okuma", value: "14.500 MB/s" },
      { key: "Yazma", value: "12.700 MB/s" },
      { key: "Kapasite", value: "4TB" },
      { key: "Dayanıklılık", value: "3.000 TBW" },
    ],
  },
];

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberTechSpecs({ productName = "Tekden Elite Build", specs = DEFAULT_SPECS }: CyberTechSpecsProps) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set([specs[0]?.group]));
  const [copied, setCopied] = useState(false);

  const toggle = (group: string) => {
    setOpenGroups(prev => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  const copyAll = () => {
    const text = specs.map(g => `[${g.group}]\n${g.specs.map(s => `${s.key}: ${s.value}`).join("\n")}`).join("\n\n");
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
            style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Teknik Özellikler</span>
        </div>
        <button onClick={copyAll} className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-white/50 transition-colors">
          {copied ? <><Check className="h-2.5 w-2.5 text-primary" /> Kopyalandı</> : <><Copy className="h-2.5 w-2.5" /> Tümünü Kopyala</>}
        </button>
      </div>

      <div className="divide-y divide-white/4">
        {specs.map(group => {
          const isOpen = openGroups.has(group.group);
          return (
            <div key={group.group}>
              <button onClick={() => toggle(group.group)}
                className="flex items-center gap-2 w-full px-4 py-2.5 hover:bg-white/2 transition-colors text-left">
                <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: group.color }} />
                <span className="text-[9px] font-black uppercase tracking-wide flex-1"
                  style={{ color: group.color, fontFamily: "'Barlow Condensed',sans-serif" }}>{group.group}</span>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className="h-3 w-3 text-white/20" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden bg-white/1">
                    <div className="px-4 pb-3 pt-1 space-y-1.5">
                      {group.specs.map(spec => (
                        <div key={spec.key} className="flex items-center justify-between border-b border-white/3 pb-1.5 last:border-0 last:pb-0">
                          <span className="text-[7px] font-mono text-white/20">{spec.key}</span>
                          <span className="text-[8px] font-mono font-bold text-white/55">{spec.value}</span>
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

      <div className="px-4 py-2 border-t border-white/5 bg-white/1">
        <div className="text-[6px] font-mono text-white/15">* Teknik özellikler üretici tarafından değiştirilebilir. Güncel bilgi için ürün sayfasına başvurun.</div>
      </div>
    </div>
  );
}
