import { useState } from "react";
import { Star, ThumbsUp, BadgeCheck, PenLine, CheckCircle, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Review {
  id: number;
  name: string;
  initials: string;
  rating: number;
  title: string;
  text: string;
  date: string;
  verified: boolean;
  helpful: number;
  avatarColor: string;
}

const FIRST_NAMES = ["Emre", "Kaan", "Burak", "Mehmet", "Ali", "Deniz", "Çağan", "Serhan", "Tarık", "Ufuk", "Ayşe", "Zeynep", "Merve", "Selin"];
const LAST_INITIALS = ["K.", "Y.", "A.", "D.", "Ö.", "T.", "Ş.", "C.", "B.", "M."];
const AVATAR_COLORS = ["#00ff41", "#ff3214", "#00c8ff", "#ffc800", "#b400ff"];
const REVIEW_TITLES = [
  "Mükemmel performans, beklentilerimi aştı",
  "Fiyat/performans açısından çok iyi",
  "Çok hızlı kargo, ürün sağlam geldi",
  "Uzun süre kullandım, çok memnunum",
  "Gaming için biçilmiş kaftan",
  "Kalite fiyatından daha iyi",
  "Kesinlikle tavsiye ederim",
  "Setup'ıma çok güzel entegre oldu",
  "Beklentilerimin üzerinde bir ürün",
  "Soğutma performansı üstün",
];
const REVIEW_TEXTS = [
  "Aldığımdan bu yana hiçbir sorun yaşamadım. Kurulumu çok kolay, performans beklentilerimin çok ötesinde. Fiyatına kesinlikle değer.",
  "Çok uzun araştırmanın ardından bu ürünü seçtim ve pişman değilim. Oyunlarda inanılmaz sonuçlar alıyorum. Kargo da çok hızlıydı.",
  "Gaming setup'ıma mükemmel uyum sağladı. Sıcaklık değerleri oldukça düşük, gürültü seviyesi de kabul edilebilir sınırlarda.",
  "Fiyat/performans oranı göz önüne alındığında piyasadaki en iyi seçenek. Rakip ürünlerle karşılaştırdığımda belirgin üstünlükleri var.",
  "Paketten çıkışından itibaren her şey kusursuzdu. Kaliteli malzeme, sağlam yapı. Uzun yıllar sorunsuz kullanacağımı düşünüyorum.",
  "Oyun deneyimim çok farklı bir boyuta geçti. Her şey çok pürüzsüz çalışıyor. TekdenGaming'den almaktan memnun kaldım.",
  "Başlangıçta biraz tereddüt ettim ama harika bir seçim oldu. Beklentilerimin tam olarak karşılandığını söyleyebilirim.",
  "3 aydır kullanıyorum, sıfır problem. Isı yönetimi mükemmel, ses seviyesi düşük. Her şey yolunda.",
];

function seededRand(seed: number, max: number, min = 0): number {
  const x = Math.sin(seed) * 10000;
  return min + Math.floor((x - Math.floor(x)) * (max - min));
}

function generateReviews(productId: number, count: number): Review[] {
  return Array(count).fill(0).map((_, i) => {
    const seed = productId * 31 + i * 17;
    const firstName = FIRST_NAMES[seededRand(seed + 1, FIRST_NAMES.length)];
    const lastInit = LAST_INITIALS[seededRand(seed + 2, LAST_INITIALS.length)];
    const rawRating = seededRand(seed + 3, 6, 3);
    const titleIdx = seededRand(seed + 4, REVIEW_TITLES.length);
    const textIdx = seededRand(seed + 5, REVIEW_TEXTS.length);
    const day = seededRand(seed + 6, 28, 1);
    const month = seededRand(seed + 7, 12, 1);
    const yearOffset = seededRand(seed + 8, 2, 0);
    const helpful = seededRand(seed + 9, 85, 2);
    return {
      id: i,
      name: `${firstName} ${lastInit}`,
      initials: `${firstName[0]}${lastInit[0]}`,
      rating: rawRating,
      title: REVIEW_TITLES[titleIdx],
      text: REVIEW_TEXTS[textIdx],
      date: `${day} ${["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"][month - 1]} ${2025 - yearOffset}`,
      verified: seededRand(seed + 10, 10) > 2,
      helpful,
      avatarColor: AVATAR_COLORS[seededRand(seed + 11, AVATAR_COLORS.length)],
    };
  });
}

function RatingBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[9px] font-mono text-white/30 w-3 text-right shrink-0">{label}</span>
      <Star className="h-2.5 w-2.5 shrink-0" style={{ color, fill: color }} />
      <div className="flex-1 h-1.5 bg-white/5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="h-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-[9px] font-mono text-white/25 w-5 text-right shrink-0">{Math.round(pct)}%</span>
    </div>
  );
}

function StarRatingInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(star => (
        <button key={star} type="button"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110">
          <Star className={`h-5 w-5 transition-colors ${star <= (hover || value) ? "fill-amber-400 text-amber-400" : "fill-white/8 text-white/15"}`} />
        </button>
      ))}
      {value > 0 && <span className="text-[10px] font-mono text-white/40 ml-1 self-center">{["","Çok Kötü","Kötü","Orta","İyi","Mükemmel"][value]}</span>}
    </div>
  );
}

function ReviewForm({ productId, onClose }: { productId: number; onClose: () => void }) {
  const [reviewer, setReviewer] = useState("");
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewer.trim() || rating === 0 || !title.trim()) { setError("Ad, puan ve başlık zorunlu."); return; }
    setSubmitting(true); setError("");
    try {
      const r = await fetch(`${BASE}/api/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, reviewer: reviewer.trim(), rating, title: title.trim(), body: body.trim() || null }),
      });
      if (r.ok) {
        setDone(true);
      } else {
        const d = await r.json();
        setError(d.error ?? "Bir hata oluştu.");
      }
    } catch {
      setError("Bağlantı hatası. Tekrar dene.");
    } finally {
      setSubmitting(false);
    }
  };

  const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="border border-primary/20 bg-[#080808] p-5 relative"
      style={{ clipPath: clip(10) }}>
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <button onClick={onClose} className="absolute top-3 right-3 text-white/20 hover:text-white/60 transition-colors">
        <X className="h-4 w-4" />
      </button>

      <div className="text-[8px] font-mono text-primary/50 uppercase tracking-widest mb-3">/// YORUM YAZ</div>

      {done ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <CheckCircle className="h-10 w-10 text-primary" />
          <div className="font-mono font-black text-white/80">Yorumunuz alındı!</div>
          <div className="text-[10px] text-white/30">İnceleme sonrası yayınlanacak.</div>
          <button onClick={onClose} className="mt-2 text-[10px] font-mono text-primary/60 hover:text-primary transition-colors">Kapat</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="text-[8px] font-mono text-white/30 mb-1 uppercase tracking-widest">Adınız *</div>
              <input value={reviewer} onChange={e => setReviewer(e.target.value)} maxLength={80}
                placeholder="Ahmet Y."
                className="w-full bg-white/4 border border-white/8 focus:border-primary/40 outline-none px-3 py-2 text-xs font-mono text-white/80 transition-colors"
                style={{ clipPath: clip(5) }} />
            </div>
            <div>
              <div className="text-[8px] font-mono text-white/30 mb-1 uppercase tracking-widest">Puanınız *</div>
              <div className="py-1.5"><StarRatingInput value={rating} onChange={setRating} /></div>
            </div>
          </div>
          <div>
            <div className="text-[8px] font-mono text-white/30 mb-1 uppercase tracking-widest">Başlık *</div>
            <input value={title} onChange={e => setTitle(e.target.value)} maxLength={120}
              placeholder="Kısa bir başlık"
              className="w-full bg-white/4 border border-white/8 focus:border-primary/40 outline-none px-3 py-2 text-xs font-mono text-white/80 transition-colors"
              style={{ clipPath: clip(5) }} />
          </div>
          <div>
            <div className="text-[8px] font-mono text-white/30 mb-1 uppercase tracking-widest">Yorumunuz</div>
            <textarea value={body} onChange={e => setBody(e.target.value)} maxLength={2000} rows={3}
              placeholder="Ürün hakkında detaylı görüşünüzü paylaşın..."
              className="w-full bg-white/4 border border-white/8 focus:border-primary/40 outline-none px-3 py-2 text-xs font-mono text-white/80 resize-none transition-colors"
              style={{ clipPath: clip(5) }} />
          </div>
          {error && <div className="text-[10px] font-mono text-secondary/80 border border-secondary/20 px-3 py-1.5">{error}</div>}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[8px] font-mono text-white/20">Yorumunuz inceleme sonrası yayınlanır</span>
            <button type="submit" disabled={submitting}
              className="flex items-center gap-1.5 px-4 py-1.5 text-[10px] font-black uppercase tracking-wider disabled:opacity-40 transition-all"
              style={{ background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41", clipPath: clip(6) }}>
              {submitting ? "Gönderiliyor..." : "Yorumu Gönder"}
            </button>
          </div>
        </form>
      )}
    </motion.div>
  );
}

export function ProductReviews({ productId, rating, reviewCount }: { productId: number; rating: number; reviewCount: number }) {
  const [helpful, setHelpful] = useState<Set<number>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const reviews = generateReviews(productId, Math.min(reviewCount, 6));

  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const base = seededRand(productId * stars + 99, 100);
    const weight = stars === 5 ? 55 : stars === 4 ? 30 : stars === 3 ? 10 : 3;
    return { stars, pct: (base * weight) / 100 };
  });
  const total = breakdown.reduce((a, b) => a + b.pct, 0);
  const normalized = breakdown.map((b) => ({ ...b, pct: (b.pct / total) * 100 }));

  const starColor = (stars: number) => stars >= 4 ? "#00ff41" : stars === 3 ? "#ffc800" : "#ff3214";
  const clip = (n: number) => `polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,${n}px 100%,0 calc(100% - ${n}px))`;

  return (
    <div className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-1.5 border border-primary/30 bg-primary/8">
          <Star className="h-4 w-4 text-primary fill-primary" />
        </div>
        <h2 className="font-mono font-black text-lg tracking-wider text-white">KULLANICI YORUMLARI</h2>
        <span className="text-[10px] font-mono text-white/25">({reviewCount} yorum)</span>
        <div className="flex-1 h-px bg-white/5" />
        <button onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider transition-all"
          style={{ background: showForm ? "rgba(0,255,65,0.12)" : "transparent", border: "1px solid rgba(0,255,65,0.25)", color: "#00ff41", clipPath: clip(6) }}>
          <PenLine className="h-3 w-3" />
          Yorum Yaz
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="mb-5">
            <ReviewForm productId={productId} onClose={() => setShowForm(false)} />
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="border border-white/8 bg-[#0a0a0a] p-5"
          style={{ clipPath: clip(10) }}>
          <div className="text-center mb-4">
            <div className="font-mono font-black text-5xl" style={{ color: "#00ff41", textShadow: "0 0 20px rgba(0,255,65,0.4)" }}>
              {rating.toFixed(1)}
            </div>
            <div className="flex justify-center gap-0.5 my-1.5">
              {Array(5).fill(0).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.round(rating) ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
              ))}
            </div>
            <p className="text-[10px] text-white/25 font-mono">{reviewCount} değerlendirme</p>
          </div>
          <div className="space-y-1.5">
            {normalized.map(({ stars, pct }) => (
              <RatingBar key={stars} label={String(stars)} pct={pct} color={starColor(stars)} />
            ))}
          </div>
          <button onClick={() => setShowForm(true)}
            className="w-full mt-4 py-2 text-[9px] font-black uppercase tracking-widest transition-all"
            style={{ background: "rgba(0,255,65,0.06)", border: "1px solid rgba(0,255,65,0.2)", color: "rgba(0,255,65,0.6)", clipPath: clip(6) }}>
            + Yorum Ekle
          </button>
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="border border-white/6 bg-[#0a0a0a] p-4 flex flex-col gap-2.5"
              style={{ clipPath: clip(8) }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 flex items-center justify-center text-[10px] font-black text-black shrink-0"
                    style={{ background: review.avatarColor, clipPath: clip(4) }}>
                    {review.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white/70">{review.name}</span>
                      {review.verified && <BadgeCheck className="h-3 w-3 text-primary/70" />}
                    </div>
                    <span className="text-[9px] font-mono text-white/20">{review.date}</span>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className={`h-2.5 w-2.5 ${i < review.rating ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold text-white/60 mb-1">{review.title}</p>
                <p className="text-[10px] text-white/35 leading-relaxed">{review.text}</p>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-white/5">
                {review.verified && (
                  <span className="text-[8px] font-mono text-primary/40 flex items-center gap-1">
                    <BadgeCheck className="h-2.5 w-2.5" /> Doğrulanmış Alıcı
                  </span>
                )}
                <button
                  onClick={() => setHelpful((prev) => {
                    const n = new Set(prev);
                    if (n.has(review.id)) n.delete(review.id); else n.add(review.id);
                    return n;
                  })}
                  className="flex items-center gap-1 text-[8px] font-mono transition-colors ml-auto"
                  style={{ color: helpful.has(review.id) ? "#00ff41" : "rgba(255,255,255,0.2)" }}
                >
                  <ThumbsUp className="h-2.5 w-2.5" /> {review.helpful + (helpful.has(review.id) ? 1 : 0)}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
