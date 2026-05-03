import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Share2, Copy, Twitter, Facebook, Link2, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

interface Props {
  productName: string;
  price: number;
}

export function ProductShareWidget({ productName, price }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const url = window.location.href;
  const text = `${productName} — ${price.toLocaleString("tr-TR")}₺ | Tekden Gaming`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "✓ Link Kopyalandı!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
  const shareFacebook = () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank");

  const nativeShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: productName, text, url });
    } else {
      setOpen(o => !o);
    }
  };

  return (
    <div className="relative">
      <button onClick={nativeShare}
        className="flex items-center gap-1.5 px-3 py-2 border border-white/8 text-white/30 hover:border-white/20 hover:text-white/50 transition-all text-[9px] font-mono uppercase tracking-wider"
        style={{ clipPath: clip(6) }}>
        <Share2 className="h-3 w-3" />
        Paylaş
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 6 }}
            transition={{ type: "spring", damping: 20 }}
            className="absolute bottom-full mb-2 right-0 bg-[#0d0d0d] border border-white/10 p-3 space-y-2 min-w-[160px] z-50"
            style={{ clipPath: clip(10) }}
          >
            {[
              { icon: Copy, label: copied ? "Kopyalandı!" : "Linki Kopyala", onClick: copyLink, active: copied },
              { icon: Twitter, label: "Twitter'da Paylaş", onClick: shareTwitter },
              { icon: Facebook, label: "Facebook'ta Paylaş", onClick: shareFacebook },
              { icon: Link2, label: "Direkt Link", onClick: copyLink },
            ].map(({ icon: Icon, label, onClick, active }) => (
              <button key={label} onClick={onClick}
                className="w-full flex items-center gap-2 px-2.5 py-2 border border-white/5 hover:border-white/15 hover:bg-white/3 transition-all text-left"
                style={{ clipPath: clip(5) }}>
                {active ? <Check className="h-3 w-3 text-primary shrink-0" /> : <Icon className="h-3 w-3 text-white/30 shrink-0" />}
                <span className="text-[9px] font-mono text-white/40 hover:text-white/60">{label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
