import { useState } from "react";
import { Share2, Copy, Check, MessageCircle, Twitter, Facebook, Link } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const clip = (s = 6) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  productName: string;
  productId: number;
  price: number;
}

export function SocialShare({ productName, productId, price }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined"
    ? `${window.location.origin}${import.meta.env.BASE_URL?.replace(/\/$/, "") ?? ""}/products/${productId}`
    : "";
  const text = `${productName} — ${price.toLocaleString("tr-TR")} ₺ — Tekden Gaming'de buldum! 🎮`;

  const handleCopy = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const shares = [
    {
      label: "WhatsApp",
      icon: MessageCircle,
      color: "#25D366",
      href: `https://wa.me/?text=${encodeURIComponent(text + "\n" + url)}`,
    },
    {
      label: "Twitter",
      icon: Twitter,
      color: "#1DA1F2",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    {
      label: "Facebook",
      icon: Facebook,
      color: "#1877F2",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 border border-white/10 hover:border-white/20"
        style={{ clipPath: clip(5), color: "rgba(255,255,255,0.4)" }}
      >
        <Share2 className="h-3 w-3" />
        Paylaş
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-full mb-2 left-0 z-50 bg-[#0d0d0d] border border-white/10 p-2 flex flex-col gap-1 min-w-[160px]"
              style={{ clipPath: clip(8) }}
            >
              <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest px-2 pb-1 border-b border-white/6 mb-1">
                Bu ürünü paylaş
              </div>

              {shares.map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-2.5 py-2 text-[11px] font-mono transition-all hover:brightness-125 rounded"
                  style={{ color: s.color, background: `${s.color}10` }}
                >
                  <s.icon className="h-3.5 w-3.5 shrink-0" />
                  {s.label}
                </a>
              ))}

              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-2.5 py-2 text-[11px] font-mono transition-all hover:brightness-125"
                style={{
                  color: copied ? "#00ff41" : "rgba(255,255,255,0.4)",
                  background: copied ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.04)",
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Link className="h-3.5 w-3.5" />}
                {copied ? "Kopyalandı!" : "Linki Kopyala"}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
