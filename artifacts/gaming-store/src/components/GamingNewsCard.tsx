import { motion } from "framer-motion";
import { Link } from "wouter";
import { Clock, ArrowRight, Tag } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const FALLBACK = "/images/placeholder.png";

interface NewsArticle {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  imageUrl?: string | null;
  publishedAt?: string;
  category?: string;
  readTime?: number;
}

interface Props {
  article: NewsArticle;
  variant?: "default" | "compact" | "featured";
  index?: number;
}

export function GamingNewsCard({ article, variant = "default", index = 0 }: Props) {
  const isCompact = variant === "compact";
  const isFeatured = variant === "featured";

  return (
    <Link href={`${BASE}/news/${article.slug}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.06 }}
        whileHover={{ scale: 1.01 }}
        className="group border border-white/5 bg-[#080808] hover:border-white/10 overflow-hidden cursor-pointer transition-all"
        style={{ clipPath: clip(isCompact ? 8 : 12) }}
      >
        {!isCompact && (
          <div className={`relative overflow-hidden ${isFeatured ? "h-48" : "h-32"}`}>
            <img src={article.imageUrl || FALLBACK} alt={article.title}
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK; }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent" />
            {article.category && (
              <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 border border-primary/30 bg-primary/10"
                style={{ clipPath: clip(4) }}>
                <Tag className="h-2 w-2 text-primary" />
                <span className="text-[6px] font-mono font-black text-primary uppercase tracking-wider">{article.category}</span>
              </div>
            )}
          </div>
        )}
        <div className="p-3 space-y-1.5">
          {isCompact && article.category && (
            <span className="text-[6px] font-mono font-black text-primary/60 uppercase tracking-wider">{article.category}</span>
          )}
          <div className={`font-mono font-black ${isFeatured ? "text-base" : "text-[10px]"} text-white/60 group-hover:text-white/80 transition-colors leading-tight line-clamp-2`}>
            {article.title}
          </div>
          {!isCompact && article.excerpt && (
            <div className="text-[8px] font-mono text-white/20 leading-relaxed line-clamp-2">{article.excerpt}</div>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[7px] font-mono text-white/15">
              <Clock className="h-2 w-2" />
              {article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short" })
                : "Bugün"}
              {article.readTime && <span>· {article.readTime} dk okuma</span>}
            </div>
            <div className="flex items-center gap-1 text-[7px] font-mono text-primary/50 group-hover:text-primary transition-colors">
              Oku <ArrowRight className="h-2 w-2" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
