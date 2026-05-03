import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Send, Check } from "lucide-react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props {
  productId: number;
  onSubmit?: () => void;
}

export function ProductReviewForm({ productId, onSubmit }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!rating || !body || !author) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title, body, authorName: author }),
      });
    } catch {}
    setSubmitted(true);
    setLoading(false);
    onSubmit?.();
  }

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-3 p-5 border border-primary/20 bg-primary/5"
        style={{ clipPath: clip(10) }}>
        <div className="w-10 h-10 flex items-center justify-center border border-primary/40 bg-primary/15" style={{ clipPath: clip(6) }}>
          <Check className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="font-mono font-black text-sm text-primary">Yorum gönderildi!</div>
          <div className="text-[9px] font-mono text-white/25">Yorumun inceleme sonrası yayınlanacak.</div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="px-4 py-2.5 border-b border-white/5 bg-white/1">
        <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest">YORUM YAZ</span>
      </div>
      <form onSubmit={handleSubmit} className="p-4 space-y-3">
        {/* Star rating */}
        <div>
          <div className="text-[7px] font-mono text-white/15 uppercase tracking-wider mb-2">Puanın</div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} type="button" onClick={() => setRating(s)}
                onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}
                className="transition-transform hover:scale-110">
                <Star className="h-6 w-6" fill={(hover || rating) >= s ? "#fbbf24" : "none"} stroke="#fbbf24" strokeWidth={1.5} />
              </button>
            ))}
          </div>
        </div>

        {/* Author */}
        <div>
          <label className="text-[7px] font-mono text-white/15 uppercase tracking-wider block mb-1">Adın</label>
          <input type="text" value={author} onChange={e => setAuthor(e.target.value)} required
            placeholder="Oyuncu adı..."
            className="w-full bg-white/4 border border-white/8 px-3 py-2 text-[10px] font-mono text-white placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors"
            style={{ clipPath: clip(5) }} />
        </div>

        {/* Title */}
        <div>
          <label className="text-[7px] font-mono text-white/15 uppercase tracking-wider block mb-1">Başlık (İsteğe bağlı)</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Kısa bir başlık..."
            className="w-full bg-white/4 border border-white/8 px-3 py-2 text-[10px] font-mono text-white placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors"
            style={{ clipPath: clip(5) }} />
        </div>

        {/* Body */}
        <div>
          <label className="text-[7px] font-mono text-white/15 uppercase tracking-wider block mb-1">Yorumun</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} required rows={3}
            placeholder="Bu ürün hakkında ne düşünüyorsun?"
            className="w-full bg-white/4 border border-white/8 px-3 py-2 text-[10px] font-mono text-white placeholder:text-white/15 outline-none focus:border-primary/30 transition-colors resize-none"
            style={{ clipPath: clip(5) }} />
        </div>

        <button type="submit" disabled={loading || !rating || !body || !author}
          className="w-full flex items-center justify-center gap-2 py-2.5 font-mono font-black text-[10px] uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-all"
          style={{ clipPath: clip(8) }}>
          <Send className="h-3.5 w-3.5" />
          {loading ? "Gönderiliyor..." : "Yorumu Gönder"}
        </button>
      </form>
    </div>
  );
}
