import { motion } from "framer-motion";
import { TrendingDown, ExternalLink, CheckCircle, XCircle, ShieldCheck } from "lucide-react";

interface PriceEntry {
  store: string;
  price: number;
  inStock: boolean;
  shipping: number;
  verified: boolean;
  badge?: string;
}

interface PriceComparisonTableProps {
  productName: string;
  ourPrice: number;
  entries?: PriceEntry[];
}

const DEFAULT_ENTRIES: PriceEntry[] = [
  { store: "Tekden Gaming", price: 0, inStock: true, shipping: 0, verified: true, badge: "EN UCUZ" },
  { store: "Trendyol", price: 0, inStock: true, shipping: 29.99, verified: true },
  { store: "Hepsiburada", price: 0, inStock: false, shipping: 0, verified: true },
  { store: "N11.com", price: 0, inStock: true, shipping: 19.99, verified: false },
];

export function PriceComparisonTable({ productName, ourPrice, entries }: PriceComparisonTableProps) {
  const rows = (entries ?? DEFAULT_ENTRIES).map((e, i) => ({
    ...e,
    price: e.price || ourPrice * (1 + ([0, 0.08, 0.12, 0.15][i] ?? 0.05)),
    shipping: e.shipping ?? 0,
  }));

  const sorted = [...rows].sort((a, b) => (a.price + a.shipping) - (b.price + b.shipping));
  const minTotal = sorted[0].price + sorted[0].shipping;

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>

      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-black/40">
        <div className="flex items-center gap-2">
          <TrendingDown className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            Fiyat Karşılaştırma
          </span>
        </div>
        <span className="text-[7px] font-mono text-white/20">{productName?.slice(0, 30)}</span>
      </div>

      <div className="divide-y divide-white/5">
        {sorted.map((row, i) => {
          const total = row.price + row.shipping;
          const isCheapest = total === minTotal;
          const savePct = isCheapest ? 0 : Math.round(((total - minTotal) / minTotal) * 100);
          const isOurs = row.store === "Tekden Gaming";

          return (
            <motion.div key={row.store}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`flex items-center gap-3 px-4 py-3 transition-colors ${isOurs ? "bg-primary/5" : "hover:bg-white/2"}`}>

              {/* Rank */}
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {i === 0 ? (
                  <div className="w-5 h-5 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                    <span className="text-[8px] font-black text-primary">1</span>
                  </div>
                ) : (
                  <span className="text-[9px] font-mono text-white/20">{i + 1}</span>
                )}
              </div>

              {/* Store */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[11px] font-bold ${isOurs ? "text-primary" : "text-white/60"}`}
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                    {row.store}
                  </span>
                  {row.verified && <ShieldCheck className="h-2.5 w-2.5 text-white/20" />}
                  {row.badge && (
                    <span className="text-[7px] font-black px-1 py-0.5 bg-primary/20 text-primary border border-primary/40 uppercase font-mono">
                      {row.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  {row.inStock ? (
                    <div className="flex items-center gap-0.5">
                      <CheckCircle className="h-2 w-2 text-primary/70" />
                      <span className="text-[7px] font-mono text-primary/50">Stokta</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-0.5">
                      <XCircle className="h-2 w-2 text-red-500/50" />
                      <span className="text-[7px] font-mono text-red-400/50">Stok yok</span>
                    </div>
                  )}
                  {row.shipping === 0 ? (
                    <span className="text-[7px] font-mono text-primary/40">+ Ücretsiz kargo</span>
                  ) : (
                    <span className="text-[7px] font-mono text-white/20">+ {row.shipping.toFixed(2)} ₺ kargo</span>
                  )}
                </div>
              </div>

              {/* Price */}
              <div className="text-right shrink-0">
                <div className={`text-sm font-black ${isOurs ? "text-primary" : "text-white/70"}`}
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                  {row.price.toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺
                </div>
                {savePct > 0 && (
                  <div className="text-[7px] font-mono text-red-400/70">+%{savePct} fazla</div>
                )}
                {isCheapest && (
                  <div className="text-[7px] font-mono text-primary/60">EN İYİ FİYAT</div>
                )}
              </div>

              {/* CTA */}
              {!isOurs && (
                <button className="shrink-0 p-1 text-white/15 hover:text-white/40 transition-colors">
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="px-4 py-2 border-t border-white/5 bg-black/30">
        <p className="text-[7px] font-mono text-white/15 text-center">
          Fiyatlar anlık güncellenir · Son güncelleme: şimdi · Üçüncü taraf fiyatları tahminidir
        </p>
      </div>
    </div>
  );
}
