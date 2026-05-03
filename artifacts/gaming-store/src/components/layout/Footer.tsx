import { useState } from "react";
import { Link } from "wouter";
import { Monitor, Twitter, Youtube, Twitch, Instagram, Send, Zap, Shield, Award, Phone, Mail, MapPin } from "lucide-react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-white/6 mt-8"
      style={{ background: "linear-gradient(180deg, #080808 0%, #050505 100%)" }}>

      {/* Top accent */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Newsletter strip */}
      <div className="border-b border-white/5 py-6"
        style={{ background: "linear-gradient(90deg, rgba(0,255,65,0.03) 0%, transparent 50%, rgba(0,255,65,0.03) 100%)" }}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-2 border border-primary/25 bg-primary/6 shrink-0"
                style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-mono font-black text-sm text-white tracking-widest uppercase">Kampanyalar & Fırsatlar</p>
                <p className="text-[10px] text-white/30 mt-0.5">Flaş indirimlerden ilk sen haber ol. Spam yok, söz.</p>
              </div>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 px-5 py-2.5 border border-primary/30 bg-primary/6"
                style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
                <span className="text-primary font-mono font-black text-xs">✓ Kayıt Başarılı!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-0 shrink-0">
                <div className="flex items-center gap-2 bg-white/4 border border-white/10 border-r-0 px-4 py-2.5 w-64"
                  style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e-posta adresin"
                    required
                    className="bg-transparent text-xs text-white/70 placeholder:text-white/20 outline-none w-full"
                  />
                </div>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2.5 text-[10px] font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 transition-colors"
                  style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 0 100%)" }}
                >
                  <Send className="h-3 w-3" /> Abone Ol
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center border border-primary/40 bg-primary/8"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}>
                <Monitor className="h-4 w-4 text-primary" />
              </div>
              <span className="font-mono font-black text-lg tracking-[0.15em]" style={{ color: "#00ff41", textShadow: "0 0 10px rgba(0,255,65,0.4)" }}>
                TEKDEN<span className="text-white/80">GAMING</span>
              </span>
            </div>
            <p className="text-xs text-white/30 leading-relaxed max-w-xs">
              Türkiye'nin en agresif fiyatlı gaming donanım mağazası. En yeni GPU, CPU ve sistemler — aynı gün kargo.
            </p>

            {/* Trust badges */}
            <div className="flex gap-2 pt-1">
              {[
                { icon: Shield, label: "Güvenli Alışveriş" },
                { icon: Award, label: "Resmi Distribütör" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 px-2.5 py-1.5 border border-white/8 bg-white/2"
                  style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
                  <Icon className="h-3 w-3 text-primary/50" />
                  <span className="text-[9px] text-white/35 font-bold">{label}</span>
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="flex items-center gap-3 pt-1">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Youtube, label: "YouTube" },
                { icon: Twitch, label: "Twitch" },
                { icon: Instagram, label: "Instagram" },
              ].map(({ icon: Icon, label }) => (
                <a key={label} href="#"
                  className="w-8 h-8 flex items-center justify-center border border-white/8 text-white/25 hover:text-primary hover:border-primary/40 transition-all"
                  style={{ clipPath: "polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px))" }}>
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            {
              heading: "ALIŞVERİŞ",
              links: [
                { label: "Tüm Ürünler", href: "/products" },
                { label: "Kategoriler", href: "/categories" },
                { label: "Hazır Sistemler", href: "/products?category=hazir-sistem" },
                { label: "Yeni Gelenler", href: "/products?newArrival=true" },
                { label: "🔥 Fırsatlar", href: "/deals" },
                { label: "⚙ PC Yapılandırıcı", href: "/build" },
                { label: "♥ Favorilerim", href: "/wishlist" },
              ],
            },
            {
              heading: "KURUMSAL",
              links: [
                { label: "Hakkımızda", href: "#" },
                { label: "İletişim", href: "#" },
                { label: "Kariyer", href: "#" },
                { label: "Bayi Başvurusu", href: "#" },
                { label: "OEM Paketler", href: "#" },
              ],
            },
            {
              heading: "DESTEK",
              links: [
                { label: "Sıkça Sorulan Sorular", href: "#" },
                { label: "Kargo & Teslimat", href: "#" },
                { label: "İade & Değişim", href: "#" },
                { label: "Garanti Şartları", href: "#" },
                { label: "7/24 Canlı Destek", href: "#" },
              ],
            },
          ].map((col) => (
            <div key={col.heading}>
              <p className="text-[9px] font-mono font-black text-white/25 uppercase tracking-[0.2em] mb-4">/// {col.heading}</p>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}
                      className="text-xs text-white/35 hover:text-primary transition-colors">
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
      <div className="border-t border-white/5 py-4">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-4 text-[10px] font-mono text-white/30">
            {[
              { icon: Phone, text: "0850 123 45 67", sub: "7/24 Destek Hattı" },
              { icon: Mail, text: "destek@tekdengaming.com", sub: "E-posta Desteği" },
              { icon: MapPin, text: "İstanbul, Türkiye", sub: "Merkez Depo" },
            ].map(({ icon: Icon, text, sub }) => (
              <div key={text} className="flex items-center gap-2">
                <Icon className="h-3 w-3 text-primary/40 shrink-0" />
                <div>
                  <div className="text-white/50 font-black">{text}</div>
                  <div className="text-[8px] text-white/20">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5 py-4">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-3 text-[9px] font-mono text-white/20">
          <p>© {new Date().getFullYear()} TEKDENGAMING — Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-4">
            {["Gizlilik Politikası", "Çerez Politikası", "Kullanım Koşulları", "KVKK"].map((t) => (
              <a key={t} href="#" className="hover:text-primary/60 transition-colors">{t}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
