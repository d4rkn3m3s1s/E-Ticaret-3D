import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Twitter, Link, Check, MessageCircle } from "lucide-react";

interface SocialSharePanelProps {
  title?: string;
  url?: string;
  compact?: boolean;
}

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const PLATFORMS = [
  { id: "twitter", label: "Twitter/X", icon: Twitter, color: "#1d9bf0", action: (url: string, title: string) => `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}` },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, color: "#25d366", action: (url: string, title: string) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
];

export function SocialSharePanel({ title = "Tekden Gaming'den harika bir ürün buldum!", url, compact = false }: SocialSharePanelProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "https://tekden.com.tr");

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (compact) {
    return (
      <div className="relative">
        <button onClick={() => setOpen(o => !o)}
          className="flex items-center gap-1.5 px-3 py-2 text-[9px] font-black uppercase tracking-wide border border-white/10 hover:border-white/20 transition-all text-white/40 hover:text-white/60"
          style={{ clipPath: clip(5) }}>
          <Share2 className="h-3 w-3" /> Paylaş
        </button>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0, y: 4, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.95 }}
              className="absolute bottom-full mb-2 right-0 border border-white/10 bg-[#0a0a0a] p-2 flex gap-1.5 z-50" style={{ clipPath: clip(6) }}>
              {PLATFORMS.map(p => {
                const Icon = p.icon;
                return (
                  <a key={p.id} href={p.action(shareUrl, title)} target="_blank" rel="noopener noreferrer"
                    className="w-8 h-8 flex items-center justify-center border hover:opacity-80 transition-opacity"
                    style={{ borderColor: `${p.color}30`, background: `${p.color}15`, clipPath: clip(4) }}>
                    <Icon className="h-3.5 w-3.5" style={{ color: p.color }} />
                  </a>
                );
              })}
              <button onClick={copyLink}
                className="w-8 h-8 flex items-center justify-center border transition-all"
                style={{
                  borderColor: copied ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)",
                  background: copied ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)",
                  clipPath: clip(4),
                }}>
                {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Link className="h-3.5 w-3.5 text-white/40" />}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="border border-white/8 bg-[#060606] p-4" style={{ clipPath: clip(10) }}>
      <div className="flex items-center gap-2 mb-3">
        <Share2 className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
          Paylaş
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {PLATFORMS.map(platform => {
          const Icon = platform.icon;
          return (
            <a key={platform.id} href={platform.action(shareUrl, title)} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-2.5 border transition-all hover:opacity-80"
              style={{ clipPath: clip(5), borderColor: `${platform.color}25`, background: `${platform.color}08` }}>
              <Icon className="h-4 w-4 shrink-0" style={{ color: platform.color }} />
              <span className="text-[9px] font-black text-white/50" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                {platform.label}'da Paylaş
              </span>
            </a>
          );
        })}

        <button onClick={copyLink}
          className="flex items-center gap-3 px-3 py-2.5 border transition-all hover:opacity-80"
          style={{
            clipPath: clip(5),
            borderColor: copied ? "rgba(0,255,65,0.35)" : "rgba(255,255,255,0.08)",
            background: copied ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.02)",
          }}>
          {copied ? <Check className="h-4 w-4 shrink-0 text-primary" /> : <Link className="h-4 w-4 shrink-0 text-white/30" />}
          <span className={`text-[9px] font-black ${copied ? "text-primary" : "text-white/50"}`} style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
            {copied ? "Kopyalandı!" : "Linki Kopyala"}
          </span>
        </button>
      </div>
    </div>
  );
}
