import { useState } from "react";
import { Star, ThumbsUp, BadgeCheck } from "lucide-react";
import { motion } from "framer-motion";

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
    const rawRating = seededRand(seed + 3, 6, 3); // 3-5 stars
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
      verified: seededRand(seed + 10, 10) > 2, // 70% verified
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

export function ProductReviews({ productId, rating, reviewCount }: { productId: number; rating: number; reviewCount: number }) {
  const [helpful, setHelpful] = useState<Set<number>>(new Set());
  const reviews = generateReviews(productId, Math.min(reviewCount, 6));

  // Rating breakdown
  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const base = seededRand(productId * stars + 99, 100);
    const weight = stars === 5 ? 55 : stars === 4 ? 30 : stars === 3 ? 10 : 3;
    return { stars, pct: (base * weight) / 100 };
  });
  // Normalize
  const total = breakdown.reduce((a, b) => a + b.pct, 0);
  const normalized = breakdown.map((b) => ({ ...b, pct: (b.pct / total) * 100 }));

  const starColor = (stars: number) => stars >= 4 ? "#00ff41" : stars === 3 ? "#ffc800" : "#ff3214";

  return (
    <div className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-1.5 border border-primary/30 bg-primary/8">
          <Star className="h-4 w-4 text-primary fill-primary" />
        </div>
        <h2 className="font-mono font-black text-lg tracking-wider text-white">KULLANICI YORUMLARI</h2>
        <span className="text-[10px] font-mono text-white/25">({reviewCount} yorum)</span>
        <div className="flex-1 h-px bg-white/5" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Rating summary */}
        <div className="border border-white/8 bg-[#0a0a0a] p-5"
          style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))" }}>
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
        </div>

        {/* Review cards */}
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {reviews.map((review, idx) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="border border-white/6 bg-[#0a0a0a] p-4 flex flex-col gap-2.5"
              style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 flex items-center justify-center text-[10px] font-black text-black shrink-0"
                    style={{
                      background: review.avatarColor,
                      clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))",
                    }}>
                    {review.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white/70">{review.name}</span>
                      {review.verified && (
                        <BadgeCheck className="h-3 w-3 text-primary/70" />
                      )}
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

              {/* Content */}
              <div>
                <p className="text-[11px] font-bold text-white/60 mb-1">{review.title}</p>
                <p className="text-[10px] text-white/35 leading-relaxed">{review.text}</p>
              </div>

              {/* Footer */}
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
