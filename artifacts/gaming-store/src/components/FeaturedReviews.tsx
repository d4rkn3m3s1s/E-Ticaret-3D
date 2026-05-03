import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Review {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  author: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt?: string;
}

export function FeaturedReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/reviews/featured?limit=6`)
      .then(r => r.ok ? r.json() : [])
      .then((d: any) => {
        const list: Review[] = Array.isArray(d) ? d : (d?.reviews ?? []);
        setReviews(list.filter(r => r.comment?.length > 20));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const prev = () => setIdx(i => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIdx(i => (i + 1) % reviews.length);

  useEffect(() => {
    if (reviews.length <= 1) return;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [reviews.length]);

  if (loading || reviews.length === 0) return null;

  const review = reviews[idx];

  return (
    <section className="py-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(ellipse at 30% 50%, rgba(0,255,65,0.03) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(236,72,153,0.03) 0%, transparent 60%)",
        }} />
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />

      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="text-[9px] font-mono font-black text-primary/50 uppercase tracking-[0.3em] mb-1">/// MÜŞTERİ DENEYİMLERİ</div>
            <h2 className="text-2xl font-mono font-black tracking-wide text-white">
              GERÇEK YORUMLAR
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={prev}
              className="w-8 h-8 flex items-center justify-center border border-white/10 hover:border-primary/30 hover:bg-primary/6 transition-all"
              style={{ clipPath: clip(5) }}>
              <ChevronLeft className="h-3.5 w-3.5 text-white/40" />
            </button>
            <button onClick={next}
              className="w-8 h-8 flex items-center justify-center border border-white/10 hover:border-primary/30 hover:bg-primary/6 transition-all"
              style={{ clipPath: clip(5) }}>
              <ChevronRight className="h-3.5 w-3.5 text-white/40" />
            </button>
            <Link href="/products">
              <span className="text-[9px] font-mono font-black text-white/25 hover:text-primary/60 uppercase tracking-widest transition-colors cursor-pointer">
                Tüm Yorumlar →
              </span>
            </Link>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.slice(0, 3).map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="group relative border border-white/6 bg-white/2 hover:border-white/12 transition-all p-5"
              style={{ clipPath: clip(12) }}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: "radial-gradient(ellipse at 0% 0%, rgba(0,255,65,0.04), transparent 70%)" }} />

              {/* Quote icon */}
              <Quote className="h-5 w-5 text-primary/15 mb-3" />

              {/* Stars */}
              <div className="flex items-center gap-0.5 mb-3">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} className="h-3 w-3" fill={s <= r.rating ? "#f59e0b" : "transparent"} stroke={s <= r.rating ? "#f59e0b" : "rgba(255,255,255,0.15)"} />
                ))}
                <span className="text-[8px] font-mono text-white/25 ml-1">{r.rating}/5</span>
              </div>

              {/* Comment */}
              {r.title && (
                <p className="text-xs font-black text-white/70 mb-1 uppercase tracking-wide">{r.title}</p>
              )}
              <p className="text-[11px] text-white/45 leading-relaxed mb-4 line-clamp-3">
                "{r.comment}"
              </p>

              {/* Product + Author */}
              <div className="flex items-center gap-2.5 pt-3 border-t border-white/6">
                {r.productImage && (
                  <img src={r.productImage} alt={r.productName} className="w-8 h-8 object-contain opacity-60" />
                )}
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${r.productId}`}>
                    <p className="text-[9px] text-primary/60 hover:text-primary transition-colors truncate cursor-pointer font-mono">
                      {r.productName}
                    </p>
                  </Link>
                  <p className="text-[9px] text-white/30 font-mono">{r.author}</p>
                </div>
                {r.createdAt && (
                  <span className="text-[8px] text-white/15 font-mono shrink-0">
                    {new Date(r.createdAt).toLocaleDateString("tr-TR", { day: "2-digit", month: "short" })}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dot pagination */}
        {reviews.length > 3 && (
          <div className="flex justify-center gap-1.5 mt-6">
            {Array.from({ length: Math.min(reviews.length, 6) }).map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className="h-1 transition-all"
                style={{
                  width: i === idx ? 20 : 6,
                  background: i === idx ? "#00ff41" : "rgba(255,255,255,0.15)",
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
