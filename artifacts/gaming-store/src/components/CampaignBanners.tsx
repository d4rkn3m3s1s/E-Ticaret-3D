import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, Zap, Shield, Cpu } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const ACCENT_MAP: Record<string, { bg: string; border: string; accent: string }> = {
  "#3b82f6": { bg: "from-blue-600/25 to-indigo-600/10", border: "border-blue-500/30", accent: "text-blue-400" },
  "#00ff41": { bg: "from-green-600/25 to-emerald-600/10", border: "border-green-500/30", accent: "text-green-400" },
  "#f97316": { bg: "from-orange-600/25 to-red-600/10", border: "border-orange-500/30", accent: "text-orange-400" },
  "#ef4444": { bg: "from-red-600/25 to-rose-600/10", border: "border-red-500/30", accent: "text-red-400" },
  "#8b5cf6": { bg: "from-violet-600/25 to-purple-600/10", border: "border-violet-500/30", accent: "text-violet-400" },
  "#f59e0b": { bg: "from-yellow-600/25 to-amber-600/10", border: "border-yellow-500/30", accent: "text-yellow-400" },
};

const FALLBACK = [
  { id: "f1", title: "Flaş İndirimler", subtitle: "Bugün Yakala", badge: "⚡", ctaHref: "/products?sort=discount", accentColor: "#f97316" },
  { id: "f2", title: "Hazır Sistemler", subtitle: "Kutu Aç, Oyna", badge: "🖥️", ctaHref: "/products?category=hazir-sistemler", accentColor: "#00ff41" },
  { id: "f3", title: "Kurumsal Teklif", subtitle: "Toplu Alım Avantajı", badge: "🏢", ctaHref: "/products?category=kurumsal", accentColor: "#3b82f6" },
];

type BannerData = {
  id: number | string; title: string; subtitle?: string | null; badge?: string | null;
  ctaHref?: string | null; accentColor: string;
};

function BannerCard({ b }: { b: BannerData }) {
  const style = ACCENT_MAP[b.accentColor] ?? { bg: "from-white/5 to-white/0", border: "border-white/10", accent: "text-primary" };
  const Icon = b.id === "f1" ? Zap : b.id === "f2" ? Cpu : Shield;
  return (
    <Link href={b.ctaHref ?? "/products"}>
      <div className={`group relative overflow-hidden rounded-xl bg-gradient-to-r ${style.bg} border ${style.border} p-4 cursor-pointer hover:brightness-110 transition-all h-full`}>
        <div className="flex items-start gap-3">
          <div className={`shrink-0 w-9 h-9 rounded-lg border ${style.border} flex items-center justify-center bg-black/20`}>
            <Icon className={`h-4 w-4 ${style.accent}`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-[10px] font-mono font-bold uppercase tracking-widest ${style.accent}`}>{b.subtitle}</p>
            <h3 className="font-mono font-bold text-sm text-foreground mt-0.5">{b.title}</h3>
          </div>
          {b.badge && <span className="text-xl shrink-0">{b.badge}</span>}
        </div>
        <ArrowRight className={`absolute bottom-4 right-4 h-4 w-4 ${style.accent} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all`} />
      </div>
    </Link>
  );
}

export function CampaignBanners() {
  const [banners, setBanners] = useState<BannerData[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/banners/campaign`)
      .then(r => r.ok ? r.json() : [])
      .then((data: any[]) => {
        if (Array.isArray(data) && data.length > 0) setBanners(data);
        else setBanners(FALLBACK);
      })
      .catch(() => setBanners(FALLBACK))
      .finally(() => setLoaded(true));
  }, []);

  const display = loaded ? banners : FALLBACK;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
      {display.map((b) => <BannerCard key={b.id} b={b} />)}
    </div>
  );
}
