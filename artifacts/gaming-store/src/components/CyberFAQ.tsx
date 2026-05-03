import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ChevronDown, Search } from "lucide-react";

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

const FAQ: FAQItem[] = [
  { category: "kargo", q: "Kargo süresi ne kadar?", a: "Standart kargo 1-3 iş günü, hızlı kargo İstanbul ve Ankara için aynı gün teslimattır. Anadolu genelinde 2-4 iş günü beklenir." },
  { category: "kargo", q: "Ücretsiz kargo var mı?", a: "500 ₺ ve üzeri siparişlerde ücretsiz kargo uygulanmaktadır. Premium üyelerimiz her siparişte ücretsiz kargo avantajından faydalanır." },
  { category: "iade", q: "İade nasıl yapılır?", a: "Ürünü teslim aldıktan itibaren 14 gün içinde iade talebinde bulunabilirsiniz. Ürünün kullanılmamış, orijinal ambalajında olması gerekmektedir." },
  { category: "iade", q: "Para iadesi ne zaman yapılır?", a: "İade ürünümüze ulaştıktan sonra 3-5 iş günü içinde ödeme yönteminize iade yapılır." },
  { category: "garanti", q: "Garanti süresi ne kadar?", a: "Tüm ürünlerimiz resmi distribütör garantisi ile satılmaktadır. Garanti süreleri ürüne göre 1-5 yıl arasında değişir." },
  { category: "garanti", q: "Garanti kapsamı nedir?", a: "Üretim hatalarını kapsar. Fiziksel hasar, yanlış kullanım ve su hasarı garanti kapsamı dışındadır." },
  { category: "odeme", q: "Hangi ödeme yöntemleri kabul ediliyor?", a: "Kredi kartı, banka kartı, havale/EFT ve kapıda ödeme kabul edilmektedir. Kredi kartına 12 aya kadar taksit imkânı mevcuttur." },
  { category: "odeme", q: "Taksit seçenekleri neler?", a: "Özel anlaşmalı bankalar ile 3, 6, 9 ve 12 taksit yapılabilir. Taksit tablosunu ödeme adımında görebilirsiniz." },
];

const CATEGORIES = [
  { id: "all", label: "Tümü" },
  { id: "kargo", label: "Kargo" },
  { id: "iade", label: "İade" },
  { id: "garanti", label: "Garanti" },
  { id: "odeme", label: "Ödeme" },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberFAQ() {
  const [open, setOpen] = useState<number | null>(null);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = FAQ.filter(item =>
    (category === "all" || item.category === category) &&
    (search === "" || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <HelpCircle className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Sık Sorulan Sorular</span>
      </div>

      {/* Search */}
      <div className="px-4 pt-3">
        <div className="flex items-center gap-2 border border-white/8 bg-white/2 px-3 py-2 mb-3" style={{ clipPath: clip(6) }}>
          <Search className="h-3 w-3 text-white/20 shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Soru ara..."
            className="flex-1 bg-transparent text-[8px] font-mono text-white/50 placeholder:text-white/15 outline-none" />
        </div>

        {/* Category tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setCategory(cat.id)}
              className="shrink-0 px-2.5 py-1 text-[6px] font-black uppercase tracking-widest border transition-all"
              style={{ clipPath: clip(3), borderColor: category === cat.id ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.06)", background: category === cat.id ? "rgba(0,255,65,0.08)" : "transparent", color: category === cat.id ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4 mt-1 space-y-1.5">
        {filtered.length === 0 && (
          <div className="py-6 text-center text-[8px] font-mono text-white/20">Sonuç bulunamadı</div>
        )}
        {filtered.map((item, i) => (
          <div key={i} className="border border-white/6 overflow-hidden" style={{ clipPath: clip(6) }}>
            <button onClick={() => setOpen(open === i ? null : i)}
              className="flex items-center gap-2 w-full px-3 py-2.5 hover:bg-white/3 transition-colors text-left">
              <span className="text-[8px] font-bold text-white/60 flex-1 leading-tight"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{item.q}</span>
              <motion.div animate={{ rotate: open === i ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0">
                <ChevronDown className="h-3 w-3 text-white/20" />
              </motion.div>
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }} className="overflow-hidden">
                  <div className="px-3 pb-2.5 pt-0.5 border-t border-white/4 bg-white/1">
                    <p className="text-[7px] font-mono text-white/35 leading-relaxed">{item.a}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
