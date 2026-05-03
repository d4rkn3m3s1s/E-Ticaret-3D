import { motion } from "framer-motion";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface SpecItem {
  label: string;
  value: string;
  highlight?: boolean;
  color?: string;
}

interface SpecGroup {
  title: string;
  color?: string;
  items: SpecItem[];
}

interface Props {
  groups: SpecGroup[];
}

export function TechSpecsGrid({ groups }: Props) {
  return (
    <div className="space-y-4">
      {groups.map((group, gi) => (
        <div key={group.title} className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(10) }}>
          <div className="px-4 py-2.5 border-b border-white/5 bg-white/1 flex items-center gap-2">
            <div className="w-1 h-3" style={{ background: group.color ?? "#00ff41" }} />
            <span className="text-[7px] font-mono font-black text-white/25 uppercase tracking-widest">{group.title}</span>
          </div>
          <div className="divide-y divide-white/4">
            {group.items.map((item, ii) => (
              <motion.div key={item.label}
                initial={{ opacity: 0, x: -4 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: gi * 0.05 + ii * 0.03 }}
                className="flex items-center justify-between px-4 py-2 hover:bg-white/1 transition-colors">
                <span className="text-[8px] font-mono text-white/20">{item.label}</span>
                <span className="text-[9px] font-mono font-black"
                  style={{ color: item.highlight ? (item.color ?? "#00ff41") : "rgba(255,255,255,0.55)" }}>
                  {item.value}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
