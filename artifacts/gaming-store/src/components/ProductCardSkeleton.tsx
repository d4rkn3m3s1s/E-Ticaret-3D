import { motion } from "framer-motion";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function Shimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-white/4 ${className}`} style={{ clipPath: clip(4) }}>
      <motion.div
        className="absolute inset-0 -translate-x-full"
        animate={{ translateX: ["−100%", "100%"] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)" }}
      />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="border border-white/6 bg-[#0a0a0a] overflow-hidden" style={{ clipPath: clip(12) }}>
      <Shimmer className="aspect-[4/3] w-full" />
      <div className="p-3 space-y-2">
        <Shimmer className="h-3 w-1/3" />
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-3 w-2/3" />
        <div className="flex items-center justify-between pt-1">
          <Shimmer className="h-5 w-1/3" />
          <Shimmer className="h-7 w-1/3" />
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {Array.from({ length: count }).map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  );
}
