import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, RefreshCw, ShoppingCart, TrendingUp, Eye, Package } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

function Btn({ children, variant = "primary", disabled, onClick }: { children: React.ReactNode; variant?: "primary" | "ghost"; disabled?: boolean; onClick?: () => void }) {
  const s = {
    primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" },
    ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" },
  };
  return <button onClick={onClick} disabled={disabled} className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40" style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

export function WishlistStatsTab({ toast }: { toast: any }) {
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("tg_admin_token") ?? "";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/wishlist-stats`, { headers: { "X-Admin-Token": token } });
      if (r.ok) setStats(await r.json());
    } catch {
      toast({ title: "Yüklenemedi", variant: "destructive" });
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const totalWishlists = stats.reduce((sum, s) => sum + (s.wishlistCount || 0), 0);
  const topProduct = stats[0];
  const potentialRevenue = stats.reduce((sum, s) => sum + ((s.wishlistCount || 0) * (s.currentPrice || 0)), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// İSTEK LİSTESİ</div>
          <h1 className="font-black text-2xl tracking-wider">WİSHLİST İSTATİSTİKLERİ</h1>
        </div>
        <Btn onClick={load} disabled={loading}>
          <RefreshCw className={`h-3 w-3 inline mr-1 ${loading ? "animate-spin" : ""}`} />
          Yenile
        </Btn>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Toplam Wishlist Eklemesi", value: fmt(totalWishlists), icon: Heart, color: "#ec4899" },
          { label: "En Popüler Ürün", value: topProduct?.productName?.slice(0, 20) ?? "—", icon: TrendingUp, color: "#00ff41" },
          { label: "Benzersiz Ürün", value: String(stats.length), icon: Package, color: "#f59e0b" },
          { label: "Potansiyel Gelir", value: `${fmt(Math.round(potentialRevenue))} ₺`, icon: ShoppingCart, color: "#3b82f6" },
        ].map((k, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="relative p-4 border border-white/8 bg-[#0d0d0d] overflow-hidden group" style={{ clipPath: clip(10) }}>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `radial-gradient(ellipse at 0% 0%, ${k.color}10, transparent 60%)` }} />
            <div className="p-1.5 border border-white/8 inline-flex mb-2" style={{ background: `${k.color}12` }}>
              <k.icon className="h-3.5 w-3.5" style={{ color: k.color }} />
            </div>
            <div className="font-mono font-black text-xl truncate" style={{ color: k.color }}>{k.value}</div>
            <div className="text-[9px] text-white/25 uppercase tracking-widest mt-1 font-mono">{k.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Product Table */}
      {loading ? (
        <div className="py-16 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        </div>
      ) : stats.length === 0 ? (
        <div className="py-16 text-center border border-white/6" style={{ clipPath: clip(12) }}>
          <Heart className="h-8 w-8 text-white/10 mx-auto mb-3" />
          <div className="text-white/20 font-mono text-sm">Henüz wishlist verisi yok.</div>
          <div className="text-white/10 font-mono text-[10px] mt-1">Kullanıcılar ürün favorilediğinde burada görünecek.</div>
        </div>
      ) : (
        <div className="border border-white/8 overflow-hidden" style={{ clipPath: clip(12) }}>
          <div className="px-4 py-2 border-b border-white/6 flex items-center gap-2">
            <Heart className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-mono font-black text-white/50 uppercase tracking-widest">En Çok Favorilenen Ürünler</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] font-mono">
              <thead>
                <tr className="border-b border-white/6">
                  {["#", "Ürün", "Marka", "Fiyat", "Wishlist Sayısı", "Ort. Fiyat (Eklenirken)"].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[9px] text-white/25 uppercase tracking-widest font-black">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((s, i) => (
                  <motion.tr key={s.productId ?? i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-white/4 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className={`w-5 h-5 flex items-center justify-center text-[9px] font-black ${i === 0 ? "bg-yellow-500/20 text-yellow-400" : i === 1 ? "bg-gray-400/10 text-gray-400" : i === 2 ? "bg-orange-600/10 text-orange-500" : "text-white/25"}`}
                        style={{ clipPath: clip(3) }}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Heart className="h-3 w-3 text-pink-400/60 shrink-0" />
                        <span className="text-white/70 font-bold truncate max-w-[200px]">{s.productName ?? `Ürün #${s.productId}`}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/35">{s.brand ?? "—"}</td>
                    <td className="px-4 py-3 font-black text-primary">{s.currentPrice ? `${fmt(s.currentPrice)} ₺` : "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 rounded-full bg-white/6 overflow-hidden flex-1 max-w-[80px]">
                          <div className="h-full bg-pink-400 rounded-full transition-all"
                            style={{ width: `${Math.min(100, (s.wishlistCount / (stats[0]?.wishlistCount || 1)) * 100)}%` }} />
                        </div>
                        <span className="font-black text-pink-400">{fmt(s.wishlistCount ?? 0)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/35">{s.avgPriceAtAdd ? `${fmt(Math.round(s.avgPriceAtAdd))} ₺` : "—"}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Insight Card */}
      {stats.length > 0 && (
        <div className="border border-yellow-400/20 bg-yellow-400/4 p-4" style={{ clipPath: clip(10) }}>
          <div className="flex items-start gap-3">
            <Eye className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[10px] font-mono font-black text-yellow-400 uppercase tracking-widest mb-1">İçgörü</div>
              <div className="text-[11px] text-white/50 font-mono">
                En popüler ürün <span className="text-yellow-400 font-black">{topProduct?.productName?.slice(0, 30)}</span> —{" "}
                <span className="text-white/70">{fmt(topProduct?.wishlistCount ?? 0)} kez</span> favorilendi.{" "}
                Bu ürünü kampanya için öne çıkarmayı düşünün.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
