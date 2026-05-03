import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { TrendingDown, TrendingUp, Minus, History, AlertCircle } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface PriceHistoryEntry {
  id: number;
  productId: number;
  price: number;
  originalPrice: number | null;
  changeType: string;
  note: string | null;
  createdAt: string;
}

interface Props {
  productId: number;
  currentPrice: number;
}

const RANGE_LABELS = [
  { label: "7G", days: 7 },
  { label: "30G", days: 30 },
  { label: "90G", days: 90 },
  { label: "Tüm", days: 999 },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-white/15 bg-[#0d0d0d] p-2.5 text-[10px] font-mono"
      style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
      <div className="text-white/40 mb-1">{label}</div>
      <div className="text-primary font-black text-sm">{Number(payload[0]?.value).toLocaleString("tr-TR")} ₺</div>
    </div>
  );
}

export function PriceHistoryChart({ productId, currentPrice }: Props) {
  const [history, setHistory] = useState<PriceHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`${BASE}/api/products/${productId}/price-history`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setHistory(data);
        else setHistory([]);
      })
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, [productId, open]);

  // Filter by selected range
  const cutoff = new Date(Date.now() - range * 24 * 60 * 60 * 1000);
  const filtered = history
    .filter(h => range >= 999 || new Date(h.createdAt) >= cutoff)
    .slice()
    .reverse()
    .map(h => ({
      date: new Date(h.createdAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" }),
      price: h.price,
      type: h.changeType,
      note: h.note,
      rawDate: h.createdAt,
    }));

  // Add current price as latest point
  const chartData = [
    ...filtered,
    { date: "Bugün", price: currentPrice, type: "current", note: null, rawDate: new Date().toISOString() },
  ];

  const prices = chartData.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const firstPrice = filtered[0]?.price;
  const priceDiff = firstPrice ? currentPrice - firstPrice : 0;
  const pricePct = firstPrice ? Math.round((priceDiff / firstPrice) * 100) : 0;
  const trend = priceDiff < 0 ? "down" : priceDiff > 0 ? "up" : "flat";

  return (
    <div className="border border-white/8 bg-[#0a0a0a]"
      style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>

      {/* Header — click to expand */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/2 transition-colors group"
      >
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-primary/60" />
          <span className="text-[11px] font-mono font-black text-white/60 uppercase tracking-widest">Fiyat Geçmişi</span>
          {history.length > 0 && (
            <span className="px-1.5 py-0.5 text-[8px] font-mono bg-primary/10 border border-primary/20 text-primary">
              {history.length} kayıt
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {firstPrice && firstPrice !== currentPrice && (
            <div className={`flex items-center gap-1 text-[10px] font-mono font-black ${trend === "down" ? "text-emerald-400" : "text-red-400"}`}>
              {trend === "down" ? <TrendingDown className="h-3.5 w-3.5" /> : <TrendingUp className="h-3.5 w-3.5" />}
              {trend === "down" ? "" : "+"}{pricePct}%
            </div>
          )}
          <div className={`w-4 h-4 flex items-center justify-center text-white/30 group-hover:text-white/60 transition-all ${open ? "rotate-180" : ""}`}>▾</div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden" }}
          >
            <div className="px-4 pb-4 space-y-3">
              {/* Range selector */}
              <div className="flex gap-1.5">
                {RANGE_LABELS.map(r => (
                  <button
                    key={r.days}
                    onClick={() => setRange(r.days)}
                    className="px-2.5 py-1 text-[9px] font-mono font-black uppercase tracking-wider transition-all"
                    style={{
                      clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))",
                      background: range === r.days ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${range === r.days ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`,
                      color: range === r.days ? "#00ff41" : "rgba(255,255,255,0.3)",
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="h-32 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
              ) : chartData.length <= 1 ? (
                <div className="h-32 flex flex-col items-center justify-center gap-2 text-white/20">
                  <AlertCircle className="h-5 w-5" />
                  <span className="text-[10px] font-mono">Fiyat geçmişi henüz kaydedilmedi</span>
                </div>
              ) : (
                <>
                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "En Düşük", value: `${minPrice.toLocaleString("tr-TR")} ₺`, color: "#00ff41" },
                      { label: "En Yüksek", value: `${maxPrice.toLocaleString("tr-TR")} ₺`, color: "#ef4444" },
                      { label: "Değişim", value: `${priceDiff >= 0 ? "+" : ""}${pricePct}%`, color: trend === "down" ? "#00ff41" : trend === "up" ? "#ef4444" : "#ffffff50" },
                    ].map(stat => (
                      <div key={stat.label} className="p-2 bg-white/3 border border-white/6 text-center"
                        style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                        <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{stat.label}</div>
                        <div className="text-[11px] font-mono font-black mt-0.5" style={{ color: stat.color }}>{stat.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Chart */}
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id={`ph-grad-${productId}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00ff41" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#00ff41" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                        <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={56}
                          tickFormatter={v => `${(v / 1000).toFixed(0)}K`}
                          domain={[minPrice * 0.97, maxPrice * 1.02]}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <ReferenceLine y={currentPrice} stroke="rgba(0,255,65,0.3)" strokeDasharray="4 4" />
                        <Area
                          type="monotone" dataKey="price" stroke="#00ff41" strokeWidth={1.5}
                          fill={`url(#ph-grad-${productId})`}
                          dot={{ r: 2.5, fill: "#00ff41", stroke: "#00ff41", strokeWidth: 1 }}
                          activeDot={{ r: 4, fill: "#00ff41", stroke: "#0a0a0a", strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
