import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useEffect, useState, useRef } from "react";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

export function FloatingCartButton() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const count = cart?.itemCount ?? 0;
  const [prevCount, setPrevCount] = useState(count);
  const [bounce, setBounce] = useState(false);
  const isMounted = useRef(false);

  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; return; }
    if (count > prevCount) {
      setBounce(true);
      setTimeout(() => setBounce(false), 600);
    }
    setPrevCount(count);
  }, [count]);

  if (count === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="fixed left-4 bottom-20 md:bottom-8 z-40 hidden lg:block"
      >
        <Link href={`${BASE}/cart`}>
          <motion.div
            animate={bounce ? { scale: [1, 1.12, 0.95, 1.05, 1] } : {}}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 px-4 py-3 border border-primary/30 bg-[#080808]/95 backdrop-blur-xl hover:border-primary/60 transition-all cursor-pointer shadow-2xl"
            style={{ clipPath: clip(10), boxShadow: "0 4px 30px rgba(0,255,65,0.15)" }}>
            <div className="relative">
              <ShoppingCart className="h-4 w-4 text-primary/70" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-primary text-black text-[7px] font-black">
                {count > 9 ? "9+" : count}
              </span>
            </div>
            <div>
              <div className="text-[7px] font-mono text-white/15 uppercase tracking-widest">Sepetim</div>
              <div className="font-mono font-black text-xs text-primary">₺{(cart?.total ?? 0).toLocaleString()}</div>
            </div>
            <ArrowRight className="h-3 w-3 text-white/20" />
          </motion.div>
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
