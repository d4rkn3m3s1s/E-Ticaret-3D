import { motion } from "framer-motion";
import { Link2, Check } from "lucide-react";
import { useState } from "react";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const PLATFORMS = [
  { label: "Twitter/X", color: "#1DA1F2", symbol: "𝕏", getUrl: (url: string, text: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
  { label: "WhatsApp", color: "#25D366", symbol: "W", getUrl: (url: string, text: string) => `https://wa.me/?text=${encodeURIComponent(text + " " + url)}` },
  { label: "Telegram", color: "#0088cc", symbol: "T", getUrl: (url: string, text: string) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
];

interface Props {
  url?: string;
  text?: string;
  label?: string;
}

export function SocialShareBar({ url, text = "Bu ürüne bak!", label = "Paylaş" }: Props) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");

  function copyLink() {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {label && <span className="text-[7px] font-mono text-white/15 uppercase tracking-widest shrink-0">{label}</span>}
      {PLATFORMS.map(p => (
        <motion.a key={p.label}
          href={p.getUrl(shareUrl, text)}
          target="_blank" rel="noopener noreferrer"
          title={p.label}
          whileHover={{ scale: 1.1 }}
          className="w-7 h-7 flex items-center justify-center border text-[9px] font-black transition-all"
          style={{ clipPath: clip(4), borderColor: `${p.color}25`, color: p.color, background: `${p.color}06` }}>
          {p.symbol}
        </motion.a>
      ))}
      <motion.button onClick={copyLink} whileHover={{ scale: 1.1 }}
        title="Linki kopyala"
        className="w-7 h-7 flex items-center justify-center border transition-all"
        style={{ clipPath: clip(4), borderColor: copied ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)", background: copied ? "rgba(0,255,65,0.08)" : "transparent" }}>
        {copied ? <Check className="h-2.5 w-2.5 text-primary" /> : <Link2 className="h-2.5 w-2.5 text-white/25" />}
      </motion.button>
    </div>
  );
}
