import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Monitor, Twitter, Youtube, Twitch, Instagram, Send, Zap, Shield, Award, Phone, Mail, MapPin, Lock, Star, Package, Users } from "lucide-react";

/* ── Animated counter ── */
function Counter({ target, suffix = "", duration = 1800 }: { target: number; suffix?: string; duration?: number }) {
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
          setVal(Math.round(eased * target));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: .3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  const fmt = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(0)}K` : String(n);
  return <span ref={ref}>{fmt(val)}{suffix}</span>;
}

const PAYMENT_ICONS = [
  { label: "Visa", color: "#1A1F71", text: "VISA" },
  { label: "Mastercard", color: "#EB001B", text: "MC" },
  { label: "Troy", color: "#005F9E", text: "TROY" },
  { label: "Amex", color: "#007BC1", text: "AMEX" },
  { label: "PayPal", color: "#003087", text: "PP" },
  { label: "Havale", color: "#2c6e1a", text: "EFT" },
];

const STATS = [
  { label: "Mutlu Müşteri", target: 12400, suffix: "+", icon: Users, color: "#00ff41" },
  { label: "Ürün Çeşidi", target: 850, suffix: "+", icon: Package, color: "#00c8ff" },
  { label: "Memnuniyet", target: 4.9, suffix: "/5", icon: Star, color: "#f59e0b", isFloat: true },
  { label: "Aynı Gün Kargo", target: 98, suffix: "%", icon: Zap, color: "#a78bfa" },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || subscribing) return;
    setSubscribing(true);
    try {
      await fetch(`${BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {}
    setSubscribed(true);
    setEmail("");
    setSubscribing(false);
  };

  return (
    <footer className="border-t border-white/6 mt-8"
      style={{ background: "linear-gradient(180deg, #080808 0%, #040404 100%)" }}>

      {/* Top accent */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      {/* ── Animated Stats Strip ── */}
      <div className="border-b border-white/5 py-8"
        style={{ background: "linear-gradient(90deg, rgba(0,255,65,.02) 0%, transparent 30%, transparent 70%, rgba(0,255,65,.02) 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map(({ label, target, suffix, icon: Icon, color, isFloat }) => (
              <div key={label} className="relative flex flex-col items-center py-5 border border-white/5 overflow-hidden group"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}10, transparent 70%)` }} />
                <div className="p-2 border border-white/8 mb-3 relative"
                  style={{ background: `${color}10`, clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}>
                  <Icon className="h-4 w-4" style={{ color }} />
                </div>
                <div className="font-mono font-black text-2xl relative" style={{ color, textShadow: `0 0 20px ${color}50` }}>
                  {isFloat ? `${target}${suffix}` : <><Counter target={target} suffix={suffix} /></>}
                </div>
                <div className="text-[9px] font-mono text-white/25 uppercase tracking-widest mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Newsletter ── */}
      <div className="border-b border-white/5 py-7"
        style={{ background: "linear-gradient(90deg, rgba(0,255,65,.025) 0%, transparent 50%, rgba(0,255,65,.025) 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-2.5 border border-primary/25 bg-primary/8 shrink-0"
                style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-mono font-black text-sm text-white tracking-widest uppercase">Kampanya & Flash Fırsat Bildirimleri</p>
                <p className="text-[10px] text-white/25 mt-0.5">Flaş indirimlerden ilk sen haber ol — spam yok, söz.</p>
              </div>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 px-5 py-2.5 border border-primary/40 bg-primary/8"
                style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
                <span className="text-primary font-mono font-black text-xs">✓ Kayıt Başarılı! Flash fırsatlar geliyor.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-0 shrink-0">
                <div className="flex items-center gap-2 bg-white/4 border border-white/10 border-r-0 px-4 py-2.5 w-60"
                  style={{ clipPath: "polygon(0 0,100% 0,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="e-posta adresin" required
                    className="bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none w-full" />
                </div>
                <button type="submit" disabled={subscribing}
                  className="flex items-center gap-2 px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-colors disabled:opacity-60"
                  style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,0 100%)" }}>
                  <Send className="h-3 w-3" />{subscribing ? "..." : "Abone Ol"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 flex items-center justify-center border border-primary/40 bg-primary/8"
                style={{ clipPath: "polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,7px 100%,0 calc(100% - 7px))" }}>
                <Monitor className="h-4 w-4 text-primary" />
              </div>
              <span className="font-mono font-black text-xl tracking-[.15em]"
                style={{ color: "#00ff41", textShadow: "0 0 14px rgba(0,255,65,.4)" }}>
                TEKDEN<span className="text-white/75">GAMING</span>
              </span>
            </div>
            <p className="text-xs text-white/25 leading-relaxed max-w-xs">
              Türkiye'nin en agresif fiyatlı gaming donanım mağazası. En yeni GPU, CPU ve hazır sistemler — aynı gün kargo garantisi.
            </p>

            {/* Trust badges */}
            <div className="flex gap-2 flex-wrap pt-1">
              {[
                { icon: Shield, label: "256-bit SSL" },
                { icon: Award, label: "Resmi Dağıtıcı" },
                { icon: Lock, label: "PCI DSS" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/8 bg-white/2"
                  style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}>
                  <Icon className="h-3 w-3 text-primary/40" />
                  <span className="text-[9px] text-white/30 font-bold">{label}</span>
                </div>
              ))}
            </div>

            {/* Payment methods */}
            <div>
              <p className="text-[8px] font-mono font-black text-white/20 uppercase tracking-widest mb-2">/// ÖDEME YÖNTEMLERİ</p>
              <div className="flex gap-1.5 flex-wrap">
                {PAYMENT_ICONS.map(({ label, color, text }) => (
                  <div key={label} title={label}
                    className="px-2 py-1 border border-white/8 bg-white/3 text-[8px] font-mono font-black tracking-wider"
                    style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))", color }}>
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Social */}
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Twitter, href: "#", label: "Twitter", hoverColor: "#1DA1F2" },
                { icon: Youtube, href: "#", label: "YouTube", hoverColor: "#FF0000" },
                { icon: Twitch, href: "#", label: "Twitch", hoverColor: "#9146FF" },
                { icon: Instagram, href: "#", label: "Instagram", hoverColor: "#E1306C" },
              ].map(({ icon: Icon, href, label, hoverColor }) => (
                <a key={label} href={href} aria-label={label}
                  className="w-8 h-8 flex items-center justify-center border border-white/8 text-white/20 hover:text-white hover:border-white/30 transition-all group"
                  style={{ clipPath: "polygon(0 0,calc(100% - 4px) 0,100% 4px,100% 100%,4px 100%,0 calc(100% - 4px))" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = hoverColor + "60"; (e.currentTarget as HTMLElement).style.color = hoverColor; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.2)"; }}>
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {[
            {
              heading: "ALIŞVERİŞ",
              links: [
                { label: "Tüm Ürünler", href: "/products" },
                { label: "Kategoriler", href: "/categories" },
                { label: "Hazır Sistemler", href: "/products?category=hazir-sistem" },
                { label: "Yeni Gelenler", href: "/products?newArrival=true" },
                { label: "🔥 Fırsatlar", href: "/deals" },
                { label: "⚡ Flash Satış", href: "/flash-sales" },
                { label: "⚙ PC Yapılandırıcı", href: "/build" },
                { label: "♥ Favorilerim", href: "/wishlist" },
              ],
            },
            {
              heading: "TOPLULUK",
              links: [
                { label: "🏆 Liderlik Tablosu", href: "/leaderboard" },
                { label: "🎮 Setup Galerisi", href: "/gaming-setup" },
                { label: "📰 Gaming Haberleri", href: "/news" },
                { label: "💎 Puan Sistemi", href: "/loyalty" },
                { label: "👥 Arkadaşını Davet Et", href: "/referral" },
                { label: "Blog & Rehberler", href: "/blog" },
              ],
            },
            {
              heading: "KURUMSAL",
              links: [
                { label: "Hakkımızda", href: "/about" },
                { label: "İletişim", href: "/about#contact" },
                { label: "Kariyer", href: "#" },
                { label: "Bayi Başvurusu", href: "#" },
                { label: "OEM Paketler", href: "#" },
              ],
            },
            {
              heading: "DESTEK",
              links: [
                { label: "Sıkça Sorulan Sorular", href: "/faq" },
                { label: "Kargo & Teslimat", href: "#" },
                { label: "İade & Değişim", href: "/returns" },
                { label: "Garanti Şartları", href: "#" },
                { label: "Sipariş Takip", href: "/order-tracking" },
                { label: "7/24 Canlı Destek", href: "#" },
              ],
            },
          ].map(col => (
            <div key={col.heading}>
              <p className="text-[8px] font-mono font-black text-white/20 uppercase tracking-[.25em] mb-4">/// {col.heading}</p>
              <ul className="space-y-2">
                {col.links.map(l => (
                  <li key={l.label}>
                    <Link href={l.href}
                      className="text-xs text-white/30 hover:text-primary transition-colors flex items-center gap-1.5 group">
                      <span className="w-0 group-hover:w-2 h-[1px] bg-primary transition-all duration-200 overflow-hidden" />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Contact strip */}
      <div className="border-t border-white/5 py-5">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-[10px] font-mono text-white/25">
            {[
              { icon: Phone, text: "0850 123 45 67", sub: "7/24 Destek Hattı" },
              { icon: Mail, text: "destek@tekdengaming.com", sub: "E-posta Desteği" },
              { icon: MapPin, text: "İstanbul, Türkiye", sub: "Merkez Depo" },
            ].map(({ icon: Icon, text, sub }) => (
              <div key={text} className="flex items-center gap-2 group">
                <div className="p-1.5 border border-primary/15 bg-primary/5 group-hover:border-primary/35 transition-colors"
                  style={{ clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }}>
                  <Icon className="h-3 w-3 text-primary/40 group-hover:text-primary/70 transition-colors" />
                </div>
                <div>
                  <div className="text-white/45 font-black group-hover:text-white/60 transition-colors">{text}</div>
                  <div className="text-[8px] text-white/15">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5 py-4">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[9px] font-mono text-white/15">
          <p>© {new Date().getFullYear()} TEKDENGAMING A.Ş. — Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-4">
            {["Gizlilik Politikası", "Çerez Politikası", "Kullanım Koşulları", "KVKK", "İptal & İade"].map(t => (
              <a key={t} href="#" className="hover:text-primary/50 transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
