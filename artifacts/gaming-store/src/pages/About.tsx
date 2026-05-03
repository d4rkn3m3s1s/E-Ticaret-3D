import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Zap, Truck, Award, Users, Package, Star, MapPin, Phone, Mail, Monitor, Cpu, HeartHandshake } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

function AnimatedCounter({ target, suffix = "", duration = 1800, isFloat = false }: { target: number; suffix?: string; duration?: number; isFloat?: boolean }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = Date.now();
        const tick = () => {
          const elapsed = Date.now() - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setVal(isFloat ? Math.round(eased * target * 10) / 10 : Math.round(eased * target));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration, isFloat]);
  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(0)}K` : isFloat ? n.toFixed(1) : String(n);
  return <span ref={ref}>{fmt(val)}{suffix}</span>;
}

const TIMELINE = [
  { year: "2018", title: "Tekden Gaming Kuruluyor", desc: "İstanbul Küçükçekmece'de küçük bir depoyla gaming donanımları satışına başladık.", color: "#00ff41" },
  { year: "2019", title: "İlk 1.000 Müşteri", desc: "Sosyal medyadan gelen ilgi ve ağızdan ağıza yayılma ile bin kişiyi aştık.", color: "#00c8ff" },
  { year: "2020", title: "E-Ticaret Platformu", desc: "Pandemide e-ticaret platformumuzu kurduk; online siparişler %400 arttı.", color: "#a78bfa" },
  { year: "2021", title: "Resmi Distribütörlük", desc: "ASUS, MSI ve Gigabyte için resmi distribütörlük yetkisi aldık.", color: "#f59e0b" },
  { year: "2023", title: "10K+ Müşteri Ailesi", desc: "On bin mutlu müşteriye ulaştık. Aynı gün kargo garantisi başladı.", color: "#f97316" },
  { year: "2025", title: "Tam Entegre Platform", desc: "AI destekli ürün öneri, fiyat alarmı ve gerçek zamanlı stok sistemi.", color: "#00ff41" },
];

const TEAM = [
  { name: "Ahmet Tekden", role: "CEO & Kurucu", avatar: "AT", color: "#00ff41", bio: "10 yıllık teknoloji ticareti deneyimi. Gamer, builder, dreamer." },
  { name: "Merve Kaya", role: "CTO", avatar: "MK", color: "#00c8ff", bio: "Full-stack dev, donanım entüziyastı. RTX 4090 sahibi." },
  { name: "Burak Şahin", role: "Ürün Müdürü", avatar: "BŞ", color: "#a78bfa", bio: "5K+ ürün kataloğunu yönetir. Overclocking uzmanı." },
  { name: "Selin Demir", role: "Müşteri Deneyimi", avatar: "SD", color: "#f59e0b", bio: "7/24 destek ekibi lideri. Her sorun için bir çözüm." },
];

const VALUES = [
  { icon: Shield, title: "Güvenilirlik", desc: "Resmi distribütör, orijinal ürün garantisi. Sahte ürün sıfır tolerans.", color: "#00ff41" },
  { icon: Zap, title: "Hız", desc: "Aynı gün kargo, 2 saat içinde sipariş işleme, anlık stok güncelleme.", color: "#f59e0b" },
  { icon: HeartHandshake, title: "Müşteri Önce", desc: "14 gün koşulsuz iade, 7/24 canlı destek, fiyat farkı iade garantisi.", color: "#00c8ff" },
  { icon: Award, title: "Kalite", desc: "Her ürün gelmeden önce kalite kontrol. Hasar görmüş paket teslim edilmez.", color: "#a78bfa" },
];

export function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/6 py-20"
        style={{ background: "linear-gradient(135deg, #040404 0%, #0a0f08 50%, #040404 100%)" }}>
        <div className="absolute inset-0 pointer-events-none opacity-[0.05]"
          style={{
            backgroundImage: "linear-gradient(rgba(0,255,65,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,65,0.5) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgba(0,255,65,0.07),transparent)] pointer-events-none" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-primary/30 bg-primary/6 text-[10px] font-mono font-black text-primary uppercase tracking-[.25em] mb-6"
              style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />/// HAKKIMIZDA
            </div>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .18 }}
            className="font-mono font-black text-5xl md:text-7xl text-white mb-4"
            style={{ textShadow: "0 0 60px rgba(0,255,65,.15)" }}>
            TÜRKİYE'NİN<br />
            <span style={{ color: "#00ff41", textShadow: "0 0 30px rgba(0,255,65,.6)" }}>GAMING</span> ÜSSÜ
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .28 }}
            className="text-white/35 text-base max-w-xl mx-auto leading-relaxed">
            2018'den bu yana Türkiye'nin en agresif fiyatlı, en güvenilir gaming donanım mağazası olarak binlerce oyuncuya hizmet verdik.
          </motion.p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 space-y-20">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Mutlu Müşteri", target: 12400, suffix: "+", color: "#00ff41", icon: Users },
            { label: "Ürün Çeşidi", target: 850, suffix: "+", color: "#00c8ff", icon: Package },
            { label: "Ortalama Puan", target: 4.9, suffix: "/5", color: "#f59e0b", icon: Star, isFloat: true },
            { label: "Aynı Gün Kargo", target: 98, suffix: "%", color: "#a78bfa", icon: Truck },
          ].map(({ label, target, suffix, color, icon: Icon, isFloat }) => (
            <motion.div key={label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="relative p-6 border border-white/8 bg-[#0b0b0b] text-center overflow-hidden group"
              style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(ellipse at 50% 0%,${color}12,transparent 70%)` }} />
              <div className="p-2 border border-white/8 inline-flex mb-3"
                style={{ background: `${color}10`, clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <div className="font-mono font-black text-3xl mb-1" style={{ color, textShadow: `0 0 20px ${color}50` }}>
                <AnimatedCounter target={target} suffix={suffix} isFloat={isFloat} />
              </div>
              <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest">{label}</div>
            </motion.div>
          ))}
        </div>

        {/* Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[9px] font-mono font-black text-primary/50 uppercase tracking-[.25em] mb-3">/// HİKAYEMİZ</p>
            <h2 className="font-mono font-black text-3xl text-white mb-6 leading-tight">
              Bir Tutkudan<br /><span style={{ color: "#00ff41" }}>Güvenilir Bir Marka</span>
            </h2>
            <div className="space-y-4 text-sm text-white/40 leading-relaxed">
              <p>Her şey 2018 yılında İstanbul'un arka sokaklarında küçük bir depoyla başladı. Kurucumuz Ahmet Tekden, gaming donanımlarına olan tutkusunu işe dönüştürmek istedi.</p>
              <p>İlk yıllarda saatte saatte fiyat karşılaştırması yapan müşterilere en düşük fiyatı garantilemek için elimizden geleni yaptık. Bu yaklaşım bizi farklı kıldı.</p>
              <p>Bugün Türkiye'nin her köşesine aynı gün kargo yapıyor, resmi distribütörlük yetkimizle orijinal ürün garantisi sunuyor ve 12.000+ mutlu müşteriye hizmet veriyoruz.</p>
            </div>
            <div className="mt-6">
              <Link href="/products">
                <button className="px-5 py-2.5 font-mono font-black text-xs uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-all"
                  style={{ clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))" }}>
                  Ürünleri İncele →
                </button>
              </Link>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-0">
            <p className="text-[9px] font-mono font-black text-white/20 uppercase tracking-[.25em] mb-6">/// ZAMAN ÇİZGİSİ</p>
            {TIMELINE.map((item, i) => (
              <motion.div key={item.year}
                initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                transition={{ delay: i * .08 }}
                className="relative flex gap-4 pb-6 last:pb-0">
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-8 h-8 flex items-center justify-center border text-[8px] font-mono font-black shrink-0"
                    style={{ borderColor: `${item.color}50`, background: `${item.color}10`, color: item.color,
                      clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                    {item.year.slice(2)}
                  </div>
                  {i < TIMELINE.length - 1 && (
                    <div className="w-[1px] flex-1 mt-1" style={{ background: `linear-gradient(to bottom, ${item.color}30, transparent)` }} />
                  )}
                </div>
                <div className="pb-4 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[8px] font-mono font-black" style={{ color: item.color }}>{item.year}</span>
                    <span className="text-xs font-bold text-white/70">{item.title}</span>
                  </div>
                  <p className="text-[11px] text-white/30 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Values */}
        <div>
          <p className="text-[9px] font-mono font-black text-primary/50 uppercase tracking-[.25em] mb-3 text-center">/// DEĞERLERİMİZ</p>
          <h2 className="font-mono font-black text-2xl text-white mb-8 text-center">Bizi Farklı Kılan Ne?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {VALUES.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * .1 }}
                className="p-5 border border-white/8 bg-[#0b0b0b] group hover:border-white/15 transition-all"
                style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                <div className="p-2.5 inline-flex border border-white/8 mb-4 group-hover:scale-110 transition-transform"
                  style={{ background: `${color}10`, clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                  <Icon className="h-5 w-5" style={{ color }} />
                </div>
                <h3 className="font-mono font-black text-sm text-white mb-2">{title}</h3>
                <p className="text-[11px] text-white/30 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div>
          <p className="text-[9px] font-mono font-black text-primary/50 uppercase tracking-[.25em] mb-3 text-center">/// EKİBİMİZ</p>
          <h2 className="font-mono font-black text-2xl text-white mb-8 text-center">Arkamızdaki İnsanlar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TEAM.map(({ name, role, avatar, color, bio }, i) => (
              <motion.div key={name}
                initial={{ opacity: 0, scale: .9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                transition={{ delay: i * .1 }}
                className="p-5 border border-white/8 bg-[#0b0b0b] text-center group hover:border-white/15 transition-all"
                style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                <div className="w-14 h-14 mx-auto mb-3 flex items-center justify-center border-2 font-mono font-black text-lg"
                  style={{ borderColor: `${color}50`, color, background: `${color}10`,
                    clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  {avatar}
                </div>
                <div className="font-bold text-sm text-white/80 mb-0.5">{name}</div>
                <div className="text-[9px] font-mono font-black uppercase tracking-wider mb-2" style={{ color }}>{role}</div>
                <p className="text-[10px] text-white/25 leading-relaxed">{bio}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact CTA */}
        <div className="text-center py-12 border border-white/6 relative overflow-hidden"
          style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_50%,rgba(0,255,65,0.05),transparent)] pointer-events-none" />
          <div className="relative z-10">
            <Monitor className="h-8 w-8 text-primary/40 mx-auto mb-4" />
            <h3 className="font-mono font-black text-2xl text-white mb-2">Benimle Konuşalım</h3>
            <p className="text-white/30 text-sm mb-6 max-w-sm mx-auto">Bir sorunuz mu var? Toplu alım için teklif mi istiyorsunuz?</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              {[
                { icon: Phone, text: "0850 123 45 67", href: "tel:+908501234567" },
                { icon: Mail, text: "destek@tekdengaming.com", href: "mailto:destek@tekdengaming.com" },
                { icon: MapPin, text: "İstanbul, Türkiye", href: "#" },
              ].map(({ icon: Icon, text, href }) => (
                <a key={text} href={href}
                  className="flex items-center gap-2 px-4 py-2.5 border border-white/10 text-white/40 hover:border-primary/40 hover:text-primary transition-all text-xs font-mono"
                  style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))" }}>
                  <Icon className="h-3.5 w-3.5" />{text}
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
