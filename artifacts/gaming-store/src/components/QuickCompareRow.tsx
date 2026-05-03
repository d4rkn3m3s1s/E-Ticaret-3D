import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const FALLBACK = "/images/placeholder.png";

interface CompareItem {
  id: number;
  name: string;
  brand?: string;
  price: number;
  imageUrl?: string | null;
  specs: Record<string, string | number | boolean | null>;
}

interface Props {
  items: CompareItem[];
  specKeys: { key: string; label: string }[];
}

export function QuickCompareRow({ items, specKeys }: Props) {
  if (items.length < 2) return null;

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="px-4 py-2.5 border-b border-white/5 bg-white/1">
        <span className="text-[7px] font-mono font-black text-white/20 uppercase tracking-widest">HIZLI KARŞILAŞTIRMA</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-4 py-2.5 text-left text-[7px] font-mono text-white/10 uppercase tracking-widest w-28">Özellik</th>
              {items.map(item => (
                <th key={item.id} className="px-4 py-2.5">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="w-10 h-10 bg-black/50 overflow-hidden" style={{ clipPath: clip(5) }}>
                      <img src={item.imageUrl || FALLBACK} alt={item.name}
                        onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
                        className="w-full h-full object-cover" />
                    </div>
                    <div className="text-[8px] font-mono font-black text-white/50 text-center line-clamp-1">{item.name}</div>
                    <div className="text-[9px] font-mono font-black text-primary">₺{item.price.toLocaleString()}</div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {specKeys.map((sk, si) => (
              <motion.tr key={sk.key}
                initial={{ opacity: 0, x: -4 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: si * 0.04 }}
                className={si % 2 === 0 ? "bg-white/1" : ""}>
                <td className="px-4 py-2 text-[7px] font-mono text-white/20">{sk.label}</td>
                {items.map(item => {
                  const val = item.specs[sk.key];
                  return (
                    <td key={item.id} className="px-4 py-2 text-center">
                      {typeof val === "boolean" ? (
                        val
                          ? <Check className="h-3 w-3 text-primary/60 mx-auto" />
                          : <Minus className="h-3 w-3 text-white/10 mx-auto" />
                      ) : (
                        <span className="text-[8px] font-mono font-black text-white/40">{val ?? "—"}</span>
                      )}
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
