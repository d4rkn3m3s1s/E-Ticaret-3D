import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Search, Trash2, CheckCircle, XCircle, BadgeCheck, BarChart3, TrendingUp, Filter } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const FIRST_NAMES = ["Emre","Kaan","Burak","Mehmet","Ali","Deniz","Çağan","Serhan","Tarık","Ufuk","Ayşe","Zeynep","Merve","Selin","Can","Bora","Hande","Fatma","Elif","Sercan"];
const LAST_INITIALS = ["K.","Y.","A.","D.","Ö.","T.","Ş.","C.","B.","M.","G.","P."];
const AVATAR_COLORS = ["#00ff41","#ff3214","#00c8ff","#ffc800","#b400ff","#ff6b00"];
const TITLES = [
  "Mükemmel performans, beklentilerimi aştı","Fiyat/performans açısından çok iyi","Çok hızlı kargo, ürün sağlam geldi",
  "Uzun süre kullandım, çok memnunum","Gaming için biçilmiş kaftan","Kalite fiyatından daha iyi",
  "Kesinlikle tavsiye ederim","Setup'ıma çok güzel entegre oldu","Soğutma performansı üstün",
];
const TEXTS = [
  "Aldığımdan bu yana hiçbir sorun yaşamadım. Kurulumu çok kolay, performans beklentilerimin çok ötesinde.",
  "Çok uzun araştırmanın ardından bu ürünü seçtim ve pişman değilim. Oyunlarda inanılmaz sonuçlar alıyorum.",
  "Gaming setup'ıma mükemmel uyum sağladı. Sıcaklık değerleri oldukça düşük, gürültü seviyesi de kabul edilebilir.",
  "Fiyat/performans oranı göz önüne alındığında piyasadaki en iyi seçenek.",
  "Paketten çıkışından itibaren her şey kusursuzdu. Kaliteli malzeme, sağlam yapı.",
  "Oyun deneyimim çok farklı bir boyuta geçti. Her şey çok pürüzsüz çalışıyor.",
  "3 aydır kullanıyorum, sıfır problem. Isı yönetimi mükemmel, ses seviyesi düşük.",
];

function seededRand(seed: number, max: number, min = 0) {
  const x = Math.sin(seed) * 10000;
  return min + Math.floor((x - Math.floor(x)) * (max - min));
}

function generateReviews(productId: number, productName: string, count: number) {
  return Array(count).fill(0).map((_, i) => {
    const seed = productId * 31 + i * 17;
    const month = seededRand(seed + 7, 12, 1);
    const day = seededRand(seed + 6, 28, 1);
    return {
      id: `${productId}-${i}`,
      productId,
      productName,
      reviewer: `${FIRST_NAMES[seededRand(seed+1,FIRST_NAMES.length)]} ${LAST_INITIALS[seededRand(seed+2,LAST_INITIALS.length)]}`,
      initials: `${FIRST_NAMES[seededRand(seed+1,FIRST_NAMES.length)][0]}${LAST_INITIALS[seededRand(seed+2,LAST_INITIALS.length)][0]}`,
      avatarColor: AVATAR_COLORS[seededRand(seed+11,AVATAR_COLORS.length)],
      rating: seededRand(seed+3,6,3),
      title: TITLES[seededRand(seed+4,TITLES.length)],
      text: TEXTS[seededRand(seed+5,TEXTS.length)],
      date: `${day} ${["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"][month-1]} 2025`,
      verified: seededRand(seed+10,10) > 2,
      helpful: seededRand(seed+9,85,2),
      status: seededRand(seed+12,10) > 1 ? "approved" : "pending",
    };
  });
}

interface Product { id: number; name: string; rating: number; reviewCount: number; }

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array(5).fill(0).map((_,i) => (
        <Star key={i} className={`h-2.5 w-2.5 ${i < rating ? "fill-primary text-primary" : "fill-white/8 text-white/8"}`} />
      ))}
    </div>
  );
}

export function ReviewsTab({ toast }: { toast: any }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleted, setDeleted] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch real reviews from DB
      const params = new URLSearchParams();
      if (ratingFilter !== "all") params.set("rating", ratingFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const r = await fetch(`${BASE}/api/admin/reviews?${params}`, { headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } });
      if (r.ok) {
        const data = await r.json();
        setReviews(data);
      }
      // Also load products for context
      const rp = await fetch(`${BASE}/api/admin/products`, { headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } });
      if (rp.ok) {
        const data = await rp.json();
        setProducts(data.map((p: any) => ({ id: p.id, name: p.name, rating: p.rating, reviewCount: p.reviewCount })));
      }
    } finally { setLoading(false); }
  }, [ratingFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    await fetch(`${BASE}/api/admin/reviews/${id}`, { method: "DELETE", headers: { "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" } });
    setDeleted(d => new Set([...d, id]));
    toast({ title: "✓ Yorum silindi" });
  };

  const handleToggleStatus = async (id: string) => {
    const review = reviews.find(r => r.id === Number(id) || r.id === id);
    const newStatus = review?.status === "approved" ? "pending" : "approved";
    await fetch(`${BASE}/api/admin/reviews/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json", "X-Admin-Token": localStorage.getItem("tg_admin_token") ?? "" }, body: JSON.stringify({ status: newStatus }) });
    setReviews(prev => prev.map(r => (r.id === id || r.id === Number(id)) ? { ...r, status: newStatus } : r));
    toast({ title: "✓ Yorum durumu güncellendi" });
  };

  const visible = reviews.filter(r =>
    !deleted.has(String(r.id)) &&
    (ratingFilter === "all" || String(r.rating) === ratingFilter) &&
    (statusFilter === "all" || r.status === statusFilter) &&
    (!search || r.reviewer.toLowerCase().includes(search.toLowerCase()) || r.title.toLowerCase().includes(search.toLowerCase()) || (r.productName ?? "").toLowerCase().includes(search.toLowerCase()))
  );

  const avgRating = reviews.length ? (reviews.reduce((s,r) => s + r.rating, 0) / reviews.length).toFixed(1) : "0.0";
  const approvedCount = reviews.filter(r => r.status === "approved" && !deleted.has(String(r.id))).length;
  const pendingCount = reviews.filter(r => r.status === "pending" && !deleted.has(String(r.id))).length;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// KULLANICI GERİBİLDİRİMİ</div>
        <h1 className="font-black text-2xl tracking-wider">YORUM YÖNETİMİ</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Toplam Yorum", value: reviews.length - deleted.size, color: "#00ff41", icon: Star },
          { label: "Onaylı", value: approvedCount, color: "#00ff41", icon: CheckCircle },
          { label: "Bekleyen", value: pendingCount, color: "#f59e0b", icon: XCircle },
          { label: "Ort. Puan", value: avgRating, color: "#ffc800", icon: BarChart3 },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="border border-white/8 p-4 space-y-1" style={{ clipPath: clip(8) }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon className="h-3.5 w-3.5" style={{ color }} />
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">{label}</span>
            </div>
            <div className="font-mono font-black text-xl" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Yorum, ürün veya kullanıcı ara..."
            className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white/4 border border-white/8 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/30 transition-colors" style={{ clipPath: clip(6) }} />
        </div>
        <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)} className="text-xs font-mono bg-white/4 border border-white/8 text-white/50 outline-none px-3 py-2 focus:border-primary/30" style={{ clipPath: clip(6) }}>
          <option value="all">Tüm Puanlar</option>
          {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Yıldız</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-xs font-mono bg-white/4 border border-white/8 text-white/50 outline-none px-3 py-2 focus:border-primary/30" style={{ clipPath: clip(6) }}>
          <option value="all">Tüm Durumlar</option>
          <option value="approved">Onaylı</option>
          <option value="pending">Bekleyen</option>
        </select>
        <div className="text-[9px] text-white/25 self-center font-mono">{visible.length} yorum</div>
      </div>

      {/* Reviews Table */}
      <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center text-white/20 text-sm">Yorum bulunamadı.</div>
        ) : (
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-white/6 bg-white/2">
                {["Kullanıcı", "Ürün", "Puan", "Başlık", "Tarih", "Durum", "İşlem"].map(h => (
                  <th key={h} className="text-left px-3 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {visible.map(r => (
                  <motion.tr key={r.id} initial={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}
                    className="border-b border-white/4 hover:bg-white/2 transition-colors group">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 flex items-center justify-center text-[9px] font-black text-black shrink-0"
                          style={{ background: r.avatarColor, clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                          {r.initials}
                        </div>
                        <div>
                          <div className="text-white/70 font-black text-[9px]">{r.reviewer}</div>
                          {r.verified && <div className="flex items-center gap-0.5 text-[8px] text-primary/50"><BadgeCheck className="h-2 w-2" />Onaylı</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-white/40 max-w-[120px]"><div className="truncate">{r.productName}</div></td>
                    <td className="px-3 py-2.5"><StarRow rating={r.rating} /></td>
                    <td className="px-3 py-2.5 text-white/50 max-w-[160px]">
                      <div className="truncate" title={r.title}>{r.title}</div>
                      <div className="text-white/20 text-[8px] truncate mt-0.5">{r.text.slice(0,50)}…</div>
                    </td>
                    <td className="px-3 py-2.5 text-white/30">{r.date}</td>
                    <td className="px-3 py-2.5">
                      <span className="px-2 py-0.5 text-[8px] font-black uppercase tracking-widest"
                        style={{
                          background: r.status === "approved" ? "rgba(0,255,65,0.12)" : "rgba(245,158,11,0.12)",
                          color: r.status === "approved" ? "#00ff41" : "#f59e0b",
                          clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))",
                        }}>
                        {r.status === "approved" ? "Onaylı" : "Bekleyen"}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleToggleStatus(r.id)} title="Durumu değiştir"
                          className="p-1.5 border border-white/8 text-white/30 hover:text-primary hover:border-primary/30 transition-colors" style={{ clipPath: clip(4) }}>
                          {r.status === "approved" ? <XCircle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                        </button>
                        <button onClick={() => handleDelete(r.id)} title="Sil"
                          className="p-1.5 border border-white/8 text-white/30 hover:text-red-400 hover:border-red-500/30 transition-colors" style={{ clipPath: clip(4) }}>
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      {/* Rating distribution */}
      {!loading && reviews.length > 0 && (
        <div className="border border-white/8 p-5 space-y-3" style={{ clipPath: clip(10) }}>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-3.5 w-3.5 text-primary/60" />
            <span className="text-[8px] font-mono text-primary/50 uppercase tracking-widest">/// PUAN DAĞILIMI</span>
          </div>
          {[5,4,3,2,1].map(stars => {
            const count = reviews.filter(r => r.rating === stars && !deleted.has(String(r.id))).length;
            const pct = reviews.length ? (count / reviews.length) * 100 : 0;
            const color = stars >= 4 ? "#00ff41" : stars === 3 ? "#ffc800" : "#ef4444";
            return (
              <div key={stars} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16 shrink-0">
                  <span className="text-[9px] font-mono text-white/30">{stars}</span>
                  <Star className="h-2.5 w-2.5" style={{ color, fill: color }} />
                </div>
                <div className="flex-1 h-2 bg-white/5 overflow-hidden" style={{ clipPath: clip(3) }}>
                  <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="text-[9px] font-mono text-white/30 w-10 text-right">{count} yorum</span>
                <span className="text-[9px] font-mono text-white/20 w-8 text-right">%{Math.round(pct)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
