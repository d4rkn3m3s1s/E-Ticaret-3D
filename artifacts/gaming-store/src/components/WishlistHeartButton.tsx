import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";

interface Props {
  productId: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function WishlistHeartButton({ productId, size = "md", className = "" }: Props) {
  const { has, toggle } = useWishlist();
  const isWished = has(productId);

  const dims = { sm: "w-7 h-7", md: "w-9 h-9", lg: "w-11 h-11" };
  const iconDims = { sm: "h-3 w-3", md: "h-4 w-4", lg: "h-5 w-5" };
  const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

  return (
    <motion.button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId); }}
      whileTap={{ scale: 0.85 }}
      className={`${dims[size]} flex items-center justify-center border transition-all ${className}`}
      style={{
        clipPath: clip(size === "lg" ? 7 : size === "md" ? 6 : 4),
        borderColor: isWished ? "rgba(239,68,68,0.4)" : "rgba(255,255,255,0.08)",
        background: isWished ? "rgba(239,68,68,0.1)" : "rgba(0,0,0,0.4)",
      }}
      title={isWished ? "Favorilerden çıkar" : "Favorilere ekle"}
    >
      <motion.div
        animate={isWished ? { scale: [1, 1.3, 1] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Heart
          className={iconDims[size]}
          style={{ color: isWished ? "#ef4444" : "rgba(255,255,255,0.2)" }}
          fill={isWished ? "#ef4444" : "none"}
        />
      </motion.div>
    </motion.button>
  );
}
