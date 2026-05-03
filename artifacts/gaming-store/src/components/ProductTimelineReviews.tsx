import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ThumbsUp, ThumbsDown, Filter, ChevronDown } from "lucide-react";

interface Review {
  id: number;
  username: string;
  avatar: string;
  rating: number;
  title: string;
  body: string;
  pros: string[];
  cons: string[];
  date: string;
  helpful: number;
  verified: boolean;
  platform: string;
}

const SAMPLE_REVIEWS: Review[] = [
  {
    id: 1, username: "TekGamer_Pro", avatar: "TG", rating: 5,
    title: "Mükemmel performans, tam beklediğim gibi",
    body: "Ürünü aldığım günden beri çok memnunum. Oyunlarda fark çok belirgin, özellikle 4K oyunlarda.",
    pros: ["Hızlı kargo", "Sağlam ambalaj", "Performans beklentileri karşıladı"],
    cons: ["Kutu içi kablo biraz kısa"],
    date: "15 Nis 2026", helpful: 24, verified: true, platform: "PC",
  },
  {
    id: 2, username: "CyberPlayer99", avatar: "CP", rating: 4,
    title: "Güçlü donanım, küçük şikayetler var",
    body: "Genel olarak çok iyi bir ürün. Fiyat performans oranı harika, sadece fan gürültüsü biraz fazla.",
    pros: ["İyi fiyat performans", "Kolay kurulum"],
    cons: ["Fan biraz gürültülü", "Kutudaki kılavuz yetersiz"],
    date: "2 May 2026", helpful: 12, verified: true, platform: "PC",
  },
  {
    id: 3, username: "NightOwl_IST", avatar: "NO", rating: 5,
    title: "5 yıldızdan az veremezdim",
    body: "İstanbul'a 2 günde geldi. Ürün kutusu sağlamdı, hiçbir hasar yoktu. Performans konusunda ise söyleyecek çok şeyim var...",
    pros: ["Ultra hızlı kargo", "Mükemmel performans", "Sessiz çalışma"],
    cons: [],
    date: "28 Nis 2026", helpful: 31, verified: true, platform: "Console",
  },
];

function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "xs" }) {
  const sz = size === "sm" ? "h-3 w-3" : "h-2 w-2";
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={sz} fill={i < value ? "#00ff41" : "transparent"} stroke={i < value ? "#00ff41" : "rgba(255,255,255,0.15)"} />
      ))}
    </div>
  );
}

export function ProductTimelineReviews({ productId: _productId }: { productId?: number }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"helpful" | "recent">("helpful");

  const toggle = (id: number) => setExpanded(s => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const filtered = SAMPLE_REVIEWS
    .filter(r => filter === null || r.rating === filter)
    .sort((a, b) => sortBy === "helpful" ? b.helpful - a.helpful : 0);

  const avgRating = SAMPLE_REVIEWS.reduce((s, r) => s + r.rating, 0) / SAMPLE_REVIEWS.length;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="border border-white/8 bg-[#060606] p-4 grid grid-cols-2 gap-4"
        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
        <div className="flex flex-col items-center justify-center">
          <div className="text-5xl font-black text-primary" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{avgRating.toFixed(1)}</div>
          <Stars value={Math.round(avgRating)} size="sm" />
          <div className="text-[8px] font-mono text-white/25 mt-1">{SAMPLE_REVIEWS.length} değerlendirme</div>
        </div>
        <div className="space-y-1.5">
          {[5,4,3,2,1].map(star => {
            const count = SAMPLE_REVIEWS.filter(r => r.rating === star).length;
            const pct = Math.round((count / SAMPLE_REVIEWS.length) * 100);
            return (
              <button key={star} onClick={() => setFilter(filter === star ? null : star)}
                className={`w-full flex items-center gap-2 group transition-colors ${filter === star ? "opacity-100" : "opacity-70 hover:opacity-100"}`}>
                <span className="text-[8px] font-mono text-white/40 w-5 text-right">{star}★</span>
                <div className="flex-1 h-1.5 bg-white/5 overflow-hidden rounded-full">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "#00ff41" }} />
                </div>
                <span className="text-[7px] font-mono text-white/25 w-6">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-3 w-3 text-white/25" />
          <span className="text-[8px] font-mono text-white/25">Sırala:</span>
          {(["helpful","recent"] as const).map(s => (
            <button key={s} onClick={() => setSortBy(s)}
              className={`text-[8px] font-mono px-2 py-0.5 border transition-colors ${sortBy === s ? "border-primary/40 text-primary" : "border-white/8 text-white/30 hover:text-white/50"}`}
              style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
              {s === "helpful" ? "En Faydalı" : "En Yeni"}
            </button>
          ))}
        </div>
        {filter && (
          <button onClick={() => setFilter(null)} className="text-[7px] font-mono text-primary/60 hover:text-primary transition-colors">
            Filtreyi temizle ×
          </button>
        )}
      </div>

      {/* Review cards */}
      <div className="space-y-3">
        <AnimatePresence>
          {filtered.map((review, i) => {
            const isExp = expanded.has(review.id);
            return (
              <motion.div key={review.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="border border-white/8 bg-[#060606] overflow-hidden"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 bg-primary/10 border border-primary/20 text-primary">
                        {review.avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-white/70">{review.username}</span>
                          {review.verified && (
                            <span className="text-[6px] font-mono text-primary/50 border border-primary/20 px-1 py-0.5">✓ DOĞRULANMIŞ ALIM</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Stars value={review.rating} size="xs" />
                          <span className="text-[7px] font-mono text-white/20">{review.date}</span>
                          <span className="text-[7px] font-mono text-white/20">{review.platform}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-bold text-white/80" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{review.title}</div>

                  <div className={`text-[9px] font-mono text-white/40 leading-relaxed transition-all ${isExp ? "" : "line-clamp-2"}`}>
                    {review.body}
                  </div>

                  {isExp && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {review.pros.length > 0 && (
                        <div>
                          <div className="text-[7px] font-mono text-primary/60 uppercase mb-1">+ Artılar</div>
                          {review.pros.map(p => (
                            <div key={p} className="text-[8px] font-mono text-white/35">• {p}</div>
                          ))}
                        </div>
                      )}
                      {review.cons.length > 0 && (
                        <div>
                          <div className="text-[7px] font-mono text-red-400/60 uppercase mb-1">− Eksiler</div>
                          {review.cons.map(c => (
                            <div key={c} className="text-[8px] font-mono text-white/35">• {c}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[7px] font-mono text-white/20">Faydalı mıydı?</span>
                      <button className="flex items-center gap-0.5 text-[8px] font-mono text-white/30 hover:text-primary transition-colors">
                        <ThumbsUp className="h-2.5 w-2.5" /> {review.helpful}
                      </button>
                      <button className="flex items-center gap-0.5 text-[8px] font-mono text-white/30 hover:text-red-400 transition-colors">
                        <ThumbsDown className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <button onClick={() => toggle(review.id)} className="flex items-center gap-0.5 text-[7px] font-mono text-white/25 hover:text-white/50 transition-colors">
                      {isExp ? "Küçült" : "Daha fazla"}
                      <ChevronDown className={`h-2.5 w-2.5 transition-transform ${isExp ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
