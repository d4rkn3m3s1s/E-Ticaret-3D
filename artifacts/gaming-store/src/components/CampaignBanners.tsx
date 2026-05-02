import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

const banners = [
  {
    title: "En İyi Kampanyalar",
    sub: "Tek Noktada",
    desc: "Teknolojiyi daha avantajlı yaşamak için doğru yerdesin.",
    href: "/products?featured=true",
    bg: "from-blue-600/25 to-indigo-600/10",
    border: "border-blue-500/30",
    accent: "text-blue-400",
    icon: "🏆",
  },
  {
    title: "GeForce RTX 50 Serisi",
    sub: "Geleceğe Hazır Ol",
    desc: "Seçili RTX 50 ürünlerde özel fiyatlar ve stok garantisi.",
    href: "/products?category=ekran-kartlari",
    bg: "from-green-600/25 to-emerald-600/10",
    border: "border-green-500/30",
    accent: "text-green-400",
    icon: "🎮",
  },
  {
    title: "Ryzen 9000 Serisi",
    sub: "Zen 5 Devrimde",
    desc: "AMD'nin en yeni mimarisine sahip işlemciler stokta.",
    href: "/products?category=islemciler",
    bg: "from-orange-600/25 to-red-600/10",
    border: "border-orange-500/30",
    accent: "text-orange-400",
    icon: "⚡",
  },
];

export function CampaignBanners() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
      {banners.map((b) => (
        <Link key={b.title} href={b.href}>
          <div className={`group relative overflow-hidden rounded-xl bg-gradient-to-r ${b.bg} border ${b.border} p-4 cursor-pointer hover:brightness-110 transition-all h-full`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl shrink-0">{b.icon}</span>
              <div className="min-w-0">
                <p className={`text-[10px] font-mono font-bold uppercase tracking-widest ${b.accent}`}>{b.sub}</p>
                <h3 className="font-mono font-bold text-sm text-foreground mt-0.5">{b.title}</h3>
                <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{b.desc}</p>
              </div>
            </div>
            <ArrowRight className={`absolute bottom-4 right-4 h-4 w-4 ${b.accent} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all`} />
          </div>
        </Link>
      ))}
    </div>
  );
}
