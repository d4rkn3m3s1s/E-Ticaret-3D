import { useState, useEffect, useRef } from "react";
import { X, Zap } from "lucide-react";

const FALLBACK = [
  "⚡ RTX 4090'da %10 indirim — bugün sona eriyor!",
  "🚀 500₺ üzeri alışverişlerde ÜCRETSİZ KARGO",
  "🔥 Ryzen 7 7800X3D STOKTA — Türkiye'nin en hızlı oyuncu işlemcisi",
  "🎮 Hazır Gaming Sistemlerde 12 aya kadar 0 faiz taksit",
  "⭐ 10.000+ mutlu müşteri — Türkiye'nin #1 gaming mağazası",
];

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const [current, setCurrent] = useState(0);
  const [visible, setVisible] = useState(true);
  const [items, setItems] = useState<string[]>(FALLBACK);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
    fetch(`${BASE}/api/settings`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.announcements?.length) setItems(d.announcements); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setCurrent((c) => (c + 1) % items.length);
        setVisible(true);
      }, 300);
    }, 4000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [items]);

  if (dismissed) return null;

  return (
    <div
      className="relative flex items-center justify-center px-8 py-2 text-xs font-bold overflow-hidden"
      style={{
        background: "linear-gradient(90deg, #0a0a0a 0%, #111 20%, #0a150a 50%, #111 80%, #0a0a0a 100%)",
        borderBottom: "1px solid rgba(0,255,65,0.2)",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(0,255,65,0.04) 50%, transparent 100%)",
          animation: "sweep 3s ease-in-out infinite",
        }}
      />

      <style>{`
        @keyframes sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      <Zap className="h-3 w-3 text-primary mr-2 shrink-0 animate-pulse" />

      <div
        className="transition-all duration-300 text-center text-white/80 tracking-wide"
        style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(-4px)" }}
      >
        {items[current]}
      </div>

      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
