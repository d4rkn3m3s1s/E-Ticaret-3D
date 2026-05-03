import { motion } from "framer-motion";
import { Package, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface BundleTag {
  id: number;
  name: string;
  discount: number;
  savings: number;
}

interface Props {
  bundles: BundleTag[];
}

export function ProductBundleTag({ bundles }: Props) {
  if (bundles.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest flex items-center gap-1.5">
        <Package className="h-2.5 w-2.5" /> PAKET FIRSATLARI
      </div>
      {bundles.map((b, i) => (
        <motion.div key={b.id}
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-2.5 p-2.5 border border-amber-500/15 bg-amber-500/4 hover:border-amber-500/25 transition-all"
          style={{ clipPath: clip(7) }}>
          <div className="flex-1 min-w-0">
            <div className="text-[8px] font-mono font-black text-white/50 truncate">{b.name}</div>
            <div className="text-[7px] font-mono text-amber-400/60 mt-0.5">
              ₺{b.savings.toLocaleString()} tasarruf — <span className="font-black">%{b.discount} indirim</span>
            </div>
          </div>
          <Link href={`${BASE}/bundles/${b.id}`}>
            <div className="flex items-center gap-1 px-2 py-1 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 transition-all cursor-pointer"
              style={{ clipPath: clip(4) }}>
              <span className="text-[7px] font-mono font-black text-amber-400">Paketi Gör</span>
              <ArrowRight className="h-2.5 w-2.5 text-amber-400/60" />
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
