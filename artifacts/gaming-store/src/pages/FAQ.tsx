import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, ShoppingCart, Truck, Shield, RotateCcw, CreditCard, Package, Zap, Phone } from "lucide-react";

const CATEGORIES = [
  {
    icon: ShoppingCart,
    label: "Sipariş & Satın Alma",
    color: "#00ff41",
    faqs: [
      {
        q: "Sipariş verdikten sonra ne zaman kargolanır?",
        a: "Hafta içi saat 15:00'e kadar verilen siparişler aynı gün kargoya verilir. 15:00 sonrası ve hafta sonu siparişleri bir sonraki iş günü kargoya verilir. Kargo onayı SMS ve e-posta ile bildirilir.",
      },
      {
        q: "Ürünlerin stok bilgileri güncel mi?",
        a: "Evet, stok bilgilerimiz gerçek zamanlı olarak güncellenmektedir. 'Stokta Var' yazan ürünler o an için stoklarımızda mevcuttur. Nadiren aynı anda birden fazla kişinin aynı son ürünü sepete atması durumunda sipariş iptali yaşanabilir.",
      },
      {
        q: "Birden fazla ürünü tek siparişte verebilir miyim?",
        a: "Evet, birden fazla ürünü sepete ekleyip tek siparişte verebilirsiniz. Farklı ürünler tek kargo kolisiyle veya birden fazla kolide gönderilir, her durumda kargo ücreti tek seferlik uygulanır.",
      },
      {
        q: "Kurum/şirkete fatura alabilir miyim?",
        a: "Evet! Sipariş sırasında fatura bilgileri formunda kurumsal fatura seçeneğini işaretleyip vergi numaranızı girin. Kurumsal alımlar için özel fiyat teklifi için destek hattımızı arayabilirsiniz.",
      },
      {
        q: "Ürünler orijinal mi?",
        a: "Tüm ürünlerimiz resmi distribütörlerden temin edilmektedir. ASUS, MSI, Gigabyte, Kingston ve daha pek çok marka için resmi distribütörlük yetkimiz bulunmaktadır. Satın aldığınız her ürün orijinal kutusunda, tüm aksesuarları ile birlikte gelir.",
      },
    ],
  },
  {
    icon: Truck,
    label: "Kargo & Teslimat",
    color: "#00c8ff",
    faqs: [
      {
        q: "Kargo ücretleri nasıl hesaplanır?",
        a: "5.000 ₺ ve üzeri siparişlerde kargo tamamen ücretsizdir. 5.000 ₺ altı siparişlerde 49 ₺ sabit kargo ücreti uygulanır. Kargo MNG Kargo veya Yurtiçi Kargo ile yapılır.",
      },
      {
        q: "Teslimat süresi ne kadar?",
        a: "İstanbul içi siparişlerde 1 iş günü, diğer iller için 2-3 iş günü teslimat süremiz vardır. Uzak bölgelerde (doğu illeri) 3-5 iş günü sürebilir. Kargo takip numarası SMS ile bildirilir.",
      },
      {
        q: "Kapıda ödeme var mı?",
        a: "Evet, kapıda nakit veya kapıda kredi kartı seçeneklerimiz mevcuttur. Kapıda ödeme seçeneğinde 15 ₺ ek hizmet bedeli uygulanır. Bazı ürünler (özellikle yüksek değerli) için kapıda ödeme sunulmayabilir.",
      },
      {
        q: "Kargo takibini nasıl yapabilirim?",
        a: "Sipariş onay e-postanızda kargo takip numarası paylaşılır. Aynı zamanda Sipariş Takip sayfamızdan sipariş numaranızla sorgulama yapabilirsiniz. SMS ile de kargo hareketleri anlık bildirilir.",
      },
    ],
  },
  {
    icon: RotateCcw,
    label: "İade & Değişim",
    color: "#a78bfa",
    faqs: [
      {
        q: "Ürünü iade etmek istiyorum, ne yapmalıyım?",
        a: "Teslim aldığınız günden itibaren 14 gün içinde koşulsuz iade hakkınız mevcuttur. İade talebi için destek hattımızı arayın veya iade sayfamızı doldurun. Ürün orijinal ambalajında, açılmamış ve eksiksiz olmalıdır.",
      },
      {
        q: "İade sonrası para ne zaman iade edilir?",
        a: "İade edilen ürün depomuzda kontrol edildikten sonra onay verilir. Kredi kartı ödemelerinde 3-5 iş günü içinde iade işlemi başlatılır. Havale/EFT ile ödeme yapıldıysa belirttiğiniz hesaba 2-3 iş gününde aktarılır.",
      },
      {
        q: "Açılmış ürünü iade edebilir miyim?",
        a: "Ürün açılmış ancak kusurlu/arızalı ise garanti kapsamında ücretsiz tamir veya değişim yapılır. Sadece fikir değişikliği nedeniyle iade için ürünün orijinal kutusunda, açılmamış ve eksiksiz olması gerekmektedir.",
      },
      {
        q: "Hatalı ürün aldım, ne yapmalıyım?",
        a: "İlk olarak destek hattımızı arayın veya canlı chat üzerinden bildirin. Size acil geri ödeme ya da ücretsiz değişim yapılır. Hatalı ürün nakliye masrafı tarafımızca karşılanır.",
      },
    ],
  },
  {
    icon: CreditCard,
    label: "Ödeme & Taksit",
    color: "#f59e0b",
    faqs: [
      {
        q: "Hangi ödeme yöntemleri kabul ediliyor?",
        a: "Visa, Mastercard, Troy, Amex kredi/banka kartları, havale/EFT, kapıda ödeme (nakit/kart) ve BKM Express kabul edilmektedir. Tüm kartlar güvenli 3D Secure altyapısıyla işlenir.",
      },
      {
        q: "Kaç taksit yapabiliyorum?",
        a: "Bonus, Axess, World, Miles&Smiles ve diğer tüm büyük bankaların kredi kartlarında 3, 6, 9 ve 12 taksit seçenekleri sunuyoruz. Taksit detayları ödeme sayfasında kredi kartı numaranız girildiğinde otomatik görünür.",
      },
      {
        q: "Havale/EFT ile ödeme yaparsam indirim var mı?",
        a: "Evet! Havale veya EFT ile ödeme yapılan siparişlerde ürün fiyatından %3 ek indirim uygulanıyoruz. İndirim tutarı sipariş sonrası 24 saat içinde iade edilir.",
      },
      {
        q: "Ödeme güvenli mi?",
        a: "Tüm ödemeleriniz 256-bit SSL şifreleme ile korunmaktadır. PCI DSS Level 1 sertifikamız bulunmaktadır. Kart bilgileriniz hiçbir şekilde sistemlerimizde saklanmaz.",
      },
    ],
  },
  {
    icon: Shield,
    label: "Garanti & Servis",
    color: "#ef4444",
    faqs: [
      {
        q: "Garanti süresi ne kadar?",
        a: "Tüm ürünlerde 2 yıl bayi garantisi sunulmaktadır. Bazı ürünler (Samsung, Corsair gibi markalar) üretici garantisi kapsamında 3-5 yıla kadar garanti alabilmektedir. Garanti belgesi ürün kutusunda yer almaktadır.",
      },
      {
        q: "Garanti kapsamı dışında ne gibi durumlar var?",
        a: "Fiziksel hasar (düşürme, kırma), sıvı teması, kullanıcı kaynaklı arızalar, modifikasyon ve orijinal olmayan aksesuarların neden olduğu arızalar garanti dışıdır.",
      },
      {
        q: "Arızalı ürünü nasıl servise gönderirim?",
        a: "Destek hattımızı arayarak servis talebi oluşturabilirsiniz. Ürünü orijinal kutusuyla kargo ile gönderin; kargo masrafını siz ödersiniz, onarım sonrası ücretsiz teslim yapılır. Servis süreci ortalama 10-15 iş günüdür.",
      },
    ],
  },
];

function FAQItem({ q, a, color }: { q: string; a: string; color: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/6 overflow-hidden transition-all hover:border-white/10"
      style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
      <button onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/2 transition-colors">
        <span className="text-sm font-bold text-white/70 leading-snug">{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: .2 }} className="shrink-0">
          <ChevronDown className="h-4 w-4 text-white/30" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: .25, ease: "easeInOut" }}>
            <div className="px-5 pb-5 border-t border-white/5">
              <div className="h-[2px] w-8 mb-4 mt-3" style={{ background: color }} />
              <p className="text-sm text-white/40 leading-relaxed">{a}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FAQ() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [searchQ, setSearchQ] = useState("");

  const allFaqs = CATEGORIES.flatMap(c => c.faqs.map(f => ({ ...f, color: c.color, cat: c.label })));
  const searchResults = searchQ.length >= 2
    ? allFaqs.filter(f => f.q.toLowerCase().includes(searchQ.toLowerCase()) || f.a.toLowerCase().includes(searchQ.toLowerCase()))
    : [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/6 py-16"
        style={{ background: "linear-gradient(135deg, #040404 0%, #080a14 50%, #040404 100%)" }}>
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(rgba(0,200,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.5) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }} />
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-primary/30 bg-primary/6 text-[10px] font-mono font-black text-primary uppercase tracking-[.25em] mb-5"
            style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
            <Zap className="h-3 w-3" />/// SSS
          </div>
          <h1 className="font-mono font-black text-4xl md:text-5xl text-white mb-3">
            SIKÇA SORULAN <span style={{ color: "#00ff41" }}>SORULAR</span>
          </h1>
          <p className="text-white/30 text-sm max-w-md mx-auto mb-8">Aradığınız cevabı bulamadıysanız 7/24 destek hattımız hizmetinizdedir.</p>

          {/* Search */}
          <div className="max-w-md mx-auto">
            <div className="flex items-center gap-2 bg-white/5 border border-white/12 px-4 py-3 focus-within:border-primary/40 transition-colors"
              style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
              <Search className="h-4 w-4 text-white/25 shrink-0" />
              <input value={searchQ} onChange={e => setSearchQ(e.target.value)}
                placeholder="Sorunuzu arayın..."
                className="bg-transparent text-sm text-white/70 placeholder:text-white/20 outline-none w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Search results */}
        {searchQ.length >= 2 ? (
          <div className="max-w-2xl mx-auto">
            <p className="text-[9px] font-mono text-white/25 uppercase tracking-widest mb-4">
              {searchResults.length} sonuç bulundu: "{searchQ}"
            </p>
            {searchResults.length === 0 ? (
              <div className="text-center py-12 border border-white/6"
                style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                <p className="text-white/25 font-mono text-sm">Sonuç bulunamadı. Farklı kelimeler deneyin.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((f, i) => (
                  <div key={i}>
                    <p className="text-[8px] font-mono text-white/20 uppercase tracking-widest mb-1.5 px-1">{f.cat}</p>
                    <FAQItem q={f.q} a={f.a} color={f.color} />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-8">
            {/* Category sidebar */}
            <div className="md:w-56 shrink-0 space-y-1.5">
              {CATEGORIES.map(({ icon: Icon, label, color }, i) => (
                <button key={label} onClick={() => setActiveCategory(i)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left border transition-all text-sm"
                  style={{
                    clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))",
                    borderColor: activeCategory === i ? `${color}50` : "rgba(255,255,255,0.06)",
                    background: activeCategory === i ? `${color}0c` : "transparent",
                    color: activeCategory === i ? color : "rgba(255,255,255,0.4)",
                  }}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-bold text-xs">{label}</span>
                </button>
              ))}
            </div>

            {/* FAQ list */}
            <div className="flex-1 space-y-2">
              <AnimatePresence mode="wait">
                <motion.div key={activeCategory}
                  initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: .2 }}>
                  <p className="text-[9px] font-mono font-black uppercase tracking-widest mb-5"
                    style={{ color: CATEGORIES[activeCategory].color }}>
                    /// {CATEGORIES[activeCategory].label}
                  </p>
                  {CATEGORIES[activeCategory].faqs.map((f, i) => (
                    <div key={i} className="mb-2">
                      <FAQItem q={f.q} a={f.a} color={CATEGORIES[activeCategory].color} />
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 text-center py-12 border border-white/6 relative overflow-hidden"
          style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,255,65,0.05),transparent_70%)] pointer-events-none" />
          <div className="relative z-10">
            <Phone className="h-7 w-7 text-primary/40 mx-auto mb-4" />
            <h3 className="font-mono font-black text-xl text-white mb-2">Cevabı Bulamadınız mı?</h3>
            <p className="text-white/30 text-sm mb-6 max-w-sm mx-auto">7/24 canlı destek ekibimiz her sorunuza çözüm bulur.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <a href="tel:+908501234567"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-black bg-primary font-mono font-black text-xs uppercase tracking-widest hover:bg-primary/90 transition-colors"
                style={{ clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))" }}>
                <Phone className="h-3.5 w-3.5" />0850 123 45 67
              </a>
              <Link href="/">
                <button className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/12 text-white/40 hover:border-white/25 hover:text-white/70 font-mono font-black text-xs uppercase tracking-widest transition-colors"
                  style={{ clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))" }}>
                  Alışverişe Dön
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
