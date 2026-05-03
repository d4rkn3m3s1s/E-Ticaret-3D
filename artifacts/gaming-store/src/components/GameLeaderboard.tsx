import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, TrendingUp, Flame, Zap, Star, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

const CATEGORIES = ["Tümü", "GPU", "CPU", "RAM", "SSD", "Monitör"];

const MEDAL_COLORS: Record<number, string> = { 1: "#f59e0b", 2: "#c0c0c0", 3: "#b87333" };
const MEDAL_ICONS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export function GameLeaderboard() {
  const [category, setCategory] = useState("Tümü");
  const { data } = useListProducts({ limit: 10, sort: "popular" } as any);
  const products = data?.products ?? [];

  return (
    <section className="py-12 border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.35em] mb-1">/// SATIŞ SIRALAMALARI</div>
            <h2 className="font-mono font-black text-2xl tracking-wider text-white flex items-center gap-2">
              <Trophy className="h-6 w-6 text-amber-400" />
              HAFTALIK <span style={{ color: "#00ff41" }}>TOP 10</span>
            </h2>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className="px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-wider transition-all"
                style={{
                  clipPath: clip(5),
                  background: category === cat ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${category === cat ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
                  color: category === cat ? "#00ff41" : "rgba(255,255,255,0.3)",
                }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {products.slice(0, 10).map((product, i) => {
            const rank = i + 1;
            const medalColor = MEDAL_COLORS[rank];
            const soldCount = ((product.id * 31 + 7) % 140 + 60);
            const trendPct = ((product.id * 17 + 3) % 35 + 5);
            const isHot = soldCount > 130;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
              >
                <Link href={`/products/${product.id}`}>
                  <div className="group flex items-center gap-3 border border-white/6 bg-[#0d0d0d] hover:border-white/15 transition-all px-4 py-3 cursor-pointer relative overflow-hidden"
                    style={{ clipPath: clip(8) }}>
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: medalColor ? `radial-gradient(ellipse at 0% 50%,${medalColor}06,transparent 60%)` : "radial-gradient(ellipse at 0% 50%,rgba(0,255,65,0.04),transparent 60%)" }} />

                    {/* Rank */}
                    <div className="w-10 h-10 flex items-center justify-center shrink-0 relative"
                      style={{
                        background: medalColor ? `${medalColor}15` : "rgba(255,255,255,0.04)",
                        border: `1px solid ${medalColor ?? "rgba(255,255,255,0.08)"}`,
                        clipPath: clip(5),
                      }}>
                      {rank <= 3 ? (
                        <span className="text-lg">{MEDAL_ICONS[rank]}</span>
                      ) : (
                        <span className="font-mono font-black text-sm text-white/40">#{rank}</span>
                      )}
                    </div>

                    {/* Image */}
                    <div className="w-10 h-10 shrink-0 border border-white/6 overflow-hidden bg-black/50" style={{ clipPath: clip(4) }}>
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Zap className="h-4 w-4 text-white/10" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="text-[8px] font-mono text-white/20 uppercase mb-0.5">{product.brand}</div>
                      <div className="font-bold text-sm text-white/80 group-hover:text-white transition-colors truncate"
                        style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        {product.name}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <div className="flex items-center gap-1 text-[8px] font-mono text-white/30">
                          <Flame className="h-2.5 w-2.5 text-amber-400" />
                          {soldCount} satıldı
                        </div>
                        <div className="flex items-center gap-1 text-[8px] font-mono text-primary/50">
                          <TrendingUp className="h-2.5 w-2.5" />
                          +{trendPct}%
                        </div>
                        {isHot && (
                          <div className="text-[7px] font-mono font-black px-1.5 py-0.5 border border-amber-400/30 bg-amber-400/10 text-amber-400">
                            HOT
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price + score bar */}
                    <div className="shrink-0 text-right">
                      <div className="font-mono font-black text-sm text-primary">{fmt(product.price)}₺</div>
                      <div className="flex items-center gap-1 mt-1 justify-end">
                        <div className="w-16 h-1 bg-white/5 overflow-hidden" style={{ clipPath: clip(2) }}>
                          <div className="h-full bg-primary/60" style={{ width: `${Math.max(10, 100 - i * 9)}%` }} />
                        </div>
                        <span className="text-[8px] font-mono text-white/20">{Math.max(10, 100 - i * 9)}</span>
                      </div>
                    </div>

                    <ChevronRight className="h-3.5 w-3.5 text-white/15 group-hover:text-primary/50 transition-colors shrink-0" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-6">
          <Link href="/products?sort=popular">
            <button className="px-8 py-2.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ clipPath: clip(8), border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)", background: "transparent" }}>
              Tüm Sıralamayı Gör →
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
