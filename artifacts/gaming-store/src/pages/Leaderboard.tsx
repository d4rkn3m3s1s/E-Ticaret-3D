import { useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Medal, Flame, Star, Crown, Zap, TrendingUp, Users } from "lucide-react";
import { Link } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { SpeedrunLeaderboard } from "@/components/SpeedrunLeaderboard";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
function fmt(n: number) { return n.toLocaleString("tr-TR"); }

const PERIODS = ["Bu Hafta", "Bu Ay", "Tüm Zamanlar"];
const CATEGORIES_LIST = ["Tümü", "GPU", "CPU", "RAM", "SSD", "Monitör", "Klavye", "Mouse"];

const TOP_REVIEWERS = [
  { name: "Mert K.", city: "İstanbul", reviews: 47, rating: 4.9, badge: "Elit Yorumcu", color: "#f59e0b" },
  { name: "Elif T.", city: "Ankara", reviews: 38, rating: 4.8, badge: "Pro Yorumcu", color: "#c0c0c0" },
  { name: "Can D.", city: "İzmir", reviews: 31, rating: 5.0, badge: "Uzman", color: "#b87333" },
  { name: "Zeynep Y.", city: "Bursa", reviews: 24, rating: 4.7, badge: "Aktif Üye", color: "#00ff41" },
  { name: "Burak S.", city: "Antalya", reviews: 19, rating: 4.9, badge: "Aktif Üye", color: "#00ff41" },
];

export function Leaderboard() {
  const [period, setPeriod] = useState("Bu Hafta");
  const [catFilter, setCatFilter] = useState("Tümü");
  const [tab, setTab] = useState<"products" | "reviewers" | "speedrun">("products");

  const { data } = useListProducts({ limit: 20, sort: "popular" } as any);
  const products = data?.products ?? [];

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// ŞAMPİYONLAR TABLOSU</div>
        <h1 className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-2">
          <span className="text-amber-400">🏆</span> LİDERBOARD
        </h1>
        <p className="text-white/30 text-sm">En çok satılan ürünler ve en aktif topluluk üyeleri</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 justify-center">
        {(["products", "reviewers", "speedrun"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-6 py-2.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all"
            style={{
              clipPath: clip(8),
              background: tab === t ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${tab === t ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
              color: tab === t ? "#00ff41" : "rgba(255,255,255,0.3)",
            }}>
            {t === "products" ? "🏆 Ürün Sıralaması" : "⭐ Top Yorumcular"}
          </button>
        ))}
      </div>

      {tab === "products" && (
        <>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-6 items-center justify-between">
            <div className="flex gap-1.5 flex-wrap">
              {PERIODS.map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className="px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-wider transition-all"
                  style={{
                    clipPath: clip(5),
                    background: period === p ? "rgba(245,158,11,0.12)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${period === p ? "rgba(245,158,11,0.4)" : "rgba(255,255,255,0.08)"}`,
                    color: period === p ? "#f59e0b" : "rgba(255,255,255,0.3)",
                  }}>
                  {p}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {CATEGORIES_LIST.slice(0, 5).map(cat => (
                <button key={cat} onClick={() => setCatFilter(cat)}
                  className="px-2.5 py-1 text-[8px] font-mono font-black uppercase tracking-wider transition-all"
                  style={{
                    clipPath: clip(4),
                    background: catFilter === cat ? "rgba(0,170,255,0.12)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${catFilter === cat ? "rgba(0,170,255,0.4)" : "rgba(255,255,255,0.06)"}`,
                    color: catFilter === cat ? "#00aaff" : "rgba(255,255,255,0.2)",
                  }}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Top 3 podium */}
          {products.length >= 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="grid grid-cols-3 gap-3 mb-6">
              {[1, 0, 2].map((prodIdx, podiumPos) => {
                const product = products[prodIdx];
                const rank = prodIdx + 1;
                const heights = ["h-40", "h-48", "h-36"];
                const colors = ["#c0c0c0", "#f59e0b", "#b87333"];
                const icons = ["🥈", "🥇", "🥉"];
                const soldCount = ((product.id * 31 + 7) % 140 + 60);
                return (
                  <Link key={product.id} href={`/products/${product.id}`}>
                    <motion.div
                      whileHover={{ y: -4, scale: 1.02 }}
                      className={`${heights[podiumPos]} border flex flex-col items-center justify-end pb-4 px-3 bg-[#0d0d0d] cursor-pointer relative overflow-hidden group`}
                      style={{ clipPath: clip(10), borderColor: `${colors[podiumPos]}30` }}>
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: `radial-gradient(ellipse at 50% 100%,${colors[podiumPos]}10,transparent 70%)` }} />
                      {prodIdx === 0 && (
                        <div className="absolute top-2 left-1/2 -translate-x-1/2">
                          <Crown className="h-6 w-6 text-amber-400" style={{ filter: "drop-shadow(0 0 8px rgba(245,158,11,0.8))" }} />
                        </div>
                      )}
                      <div className="text-3xl mb-1">{icons[podiumPos]}</div>
                      <div className="font-bold text-[11px] text-white/70 text-center line-clamp-2 mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                        {product.name.split(" ").slice(0, 4).join(" ")}
                      </div>
                      <div className="font-mono font-black text-xs" style={{ color: colors[podiumPos] }}>#{rank}</div>
                      <div className="text-[8px] font-mono text-white/25 mt-0.5">{soldCount} satış</div>
                    </motion.div>
                  </Link>
                );
              })}
            </motion.div>
          )}

          {/* Full list */}
          <div className="space-y-2">
            {products.slice(0, 15).map((product, i) => {
              const rank = i + 1;
              const soldCount = ((product.id * 31 + 7) % 140 + 60);
              const trendPct = ((product.id * 17 + 3) % 35 + 5);
              const medalColor = rank === 1 ? "#f59e0b" : rank === 2 ? "#c0c0c0" : rank === 3 ? "#b87333" : undefined;
              const medalIcon = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : undefined;

              return (
                <motion.div key={product.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                  <Link href={`/products/${product.id}`}>
                    <div className="group flex items-center gap-3 border bg-[#0d0d0d] hover:border-white/15 transition-all px-4 py-3 cursor-pointer relative overflow-hidden"
                      style={{ clipPath: clip(8), borderColor: medalColor ? `${medalColor}25` : "rgba(255,255,255,0.06)" }}>
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "radial-gradient(ellipse at 0% 50%,rgba(0,255,65,0.04),transparent 60%)" }} />

                      {/* Rank badge */}
                      <div className="w-9 h-9 flex items-center justify-center shrink-0 font-mono font-black"
                        style={{ clipPath: clip(4), background: medalColor ? `${medalColor}15` : "rgba(255,255,255,0.04)", border: `1px solid ${medalColor ?? "rgba(255,255,255,0.08)"}` }}>
                        {medalIcon ? <span className="text-lg">{medalIcon}</span> : <span className="text-sm text-white/30">#{rank}</span>}
                      </div>

                      {/* Rank change indicator */}
                      <div className="w-6 shrink-0 flex items-center justify-center">
                        <TrendingUp className="h-3 w-3 text-primary/40" />
                      </div>

                      {/* Product image */}
                      <div className="w-9 h-9 border border-white/6 overflow-hidden shrink-0 bg-black/50" style={{ clipPath: clip(4) }}>
                        {product.imageUrl && <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain p-1" />}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-[7px] font-mono text-white/20 uppercase tracking-wider">{product.brand}</div>
                        <div className="font-bold text-sm text-white/75 group-hover:text-white transition-colors truncate"
                          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{product.name}</div>
                      </div>

                      {/* Stats */}
                      <div className="hidden md:flex items-center gap-6 shrink-0">
                        <div className="text-center">
                          <div className="text-[8px] font-mono text-white/20">SATIŞ</div>
                          <div className="font-mono font-black text-sm text-amber-400">{soldCount}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[8px] font-mono text-white/20">TREND</div>
                          <div className="font-mono font-black text-sm text-primary">+{trendPct}%</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[8px] font-mono text-white/20">PUAN</div>
                          <div className="flex items-center gap-0.5">
                            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                            <span className="font-mono font-black text-sm text-amber-400">{product.rating.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="font-mono font-black text-sm text-primary shrink-0">{fmt(product.price)}₺</div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      {tab === "speedrun" && (
        <div className="space-y-4">
          <SpeedrunLeaderboard />
        </div>
      )}

      {tab === "reviewers" && (
        <div className="space-y-3">
          {TOP_REVIEWERS.map((reviewer, i) => {
            const rank = i + 1;
            const medalIcon = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;
            return (
              <motion.div key={reviewer.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                <div className="flex items-center gap-4 border border-white/8 bg-[#0d0d0d] px-5 py-4 hover:border-white/15 transition-all"
                  style={{ clipPath: clip(10) }}>
                  <div className="w-10 h-10 flex items-center justify-center border border-white/10 bg-white/4 font-mono font-black text-lg"
                    style={{ clipPath: clip(5) }}>
                    {rank <= 3 ? medalIcon : `#${rank}`}
                  </div>
                  <div className="w-10 h-10 flex items-center justify-center border font-mono font-black text-lg bg-primary/10 border-primary/30 text-primary shrink-0"
                    style={{ clipPath: clip(5) }}>
                    {reviewer.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm text-white/80">{reviewer.name}</div>
                    <div className="text-[9px] font-mono text-white/25">{reviewer.city}</div>
                  </div>
                  <div className="text-center hidden md:block">
                    <div className="text-[8px] font-mono text-white/20 mb-0.5">YORUM</div>
                    <div className="font-mono font-black text-sm text-primary">{reviewer.reviews}</div>
                  </div>
                  <div className="text-center hidden md:block">
                    <div className="text-[8px] font-mono text-white/20 mb-0.5">PUAN</div>
                    <div className="flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                      <span className="font-mono font-black text-sm text-amber-400">{reviewer.rating}</span>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 text-[8px] font-mono font-black border transition-all"
                    style={{ clipPath: clip(5), borderColor: `${reviewer.color}40`, color: reviewer.color, background: `${reviewer.color}10` }}>
                    {reviewer.badge}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
