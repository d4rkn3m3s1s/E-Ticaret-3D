import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STORAGE_KEY = "tg_wishlist";

export function getWishlist(): number[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); } catch { return []; }
}

export function toggleWishlist(id: number): boolean {
  const list = getWishlist();
  const idx = list.indexOf(id);
  if (idx === -1) { list.push(id); localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
  list.splice(idx, 1); localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return false;
}

interface Props {
  productId: number;
  productName?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function WishlistButton({ productId, productName, size = "md", showLabel = false }: Props) {
  const [wishlisted, setWishlisted] = useState(false);
  const [particles, setParticles] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setWishlisted(getWishlist().includes(productId));
  }, [productId]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const added = toggleWishlist(productId);
    setWishlisted(added);
    if (added) {
      setParticles(true);
      setTimeout(() => setParticles(false), 800);
      toast({ title: "❤️ İstek Listesine Eklendi", description: productName ?? "Ürün kaydedildi." });
    } else {
      toast({ title: "💔 İstek Listesinden Çıkarıldı", description: productName ?? "" });
    }
  };

  const iconSize = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const btnSize = size === "sm" ? "w-7 h-7" : size === "lg" ? "w-11 h-11" : "w-9 h-9";

  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      onClick={handleClick}
      className={`relative ${btnSize} flex items-center justify-center border transition-all`}
      style={{
        clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))",
        background: wishlisted ? "rgba(239,68,68,0.18)" : "rgba(0,0,0,0.6)",
        borderColor: wishlisted ? "rgba(239,68,68,0.6)" : "rgba(255,255,255,0.12)",
        boxShadow: wishlisted ? "0 0 15px rgba(239,68,68,0.2)" : "none",
      }}>
      <motion.div animate={wishlisted ? { scale: [1, 1.4, 1] } : {}} transition={{ duration: 0.3 }}>
        <Heart className={`${iconSize} transition-colors ${wishlisted ? "fill-red-500 text-red-500" : "text-white/40"}`} />
      </motion.div>

      {/* Heart particles */}
      <AnimatePresence>
        {particles && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div key={i}
                className="absolute w-1 h-1 rounded-full bg-red-500 pointer-events-none"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{
                  x: Math.cos((i / 6) * Math.PI * 2) * 20,
                  y: Math.sin((i / 6) * Math.PI * 2) * 20,
                  opacity: 0, scale: 0,
                }}
                exit={{}}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {showLabel && (
        <span className="ml-1.5 text-[10px] font-bold">
          {wishlisted ? "Kaydedildi" : "Kaydet"}
        </span>
      )}
    </motion.button>
  );
}

export function WishlistCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const update = () => setCount(getWishlist().length);
    update();
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);
  if (count === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 flex items-center justify-center px-1 bg-red-500 text-white font-mono font-black text-[8px] rounded-none"
      style={{ clipPath: "polygon(0 0,calc(100% - 2px) 0,100% 2px,100% 100%,2px 100%,0 calc(100% - 2px))" }}>
      {count > 9 ? "9+" : count}
    </span>
  );
}
