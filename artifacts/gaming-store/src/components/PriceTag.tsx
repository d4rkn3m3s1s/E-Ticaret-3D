interface Props {
  price: number;
  originalPrice?: number | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: string;
  showDiscount?: boolean;
}

const SIZES = {
  xs: { price: "text-xs", original: "text-[7px]", badge: "text-[6px]" },
  sm: { price: "text-sm", original: "text-[8px]", badge: "text-[7px]" },
  md: { price: "text-lg", original: "text-[9px]", badge: "text-[8px]" },
  lg: { price: "text-2xl", original: "text-xs", badge: "text-[9px]" },
  xl: { price: "text-3xl", original: "text-sm", badge: "text-[10px]" },
};

const clip = (s = 4) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function PriceTag({ price, originalPrice, size = "md", color = "#00ff41", showDiscount = true }: Props) {
  const sz = SIZES[size];
  const discount = originalPrice && originalPrice > price
    ? Math.round((1 - price / originalPrice) * 100) : 0;

  return (
    <div className="flex items-end gap-2 flex-wrap">
      <span className={`font-mono font-black ${sz.price}`} style={{ color }}>
        {price.toLocaleString("tr-TR")}₺
      </span>
      {discount > 0 && (
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className={`font-mono text-white/20 line-through ${sz.original}`}>
            {originalPrice!.toLocaleString("tr-TR")}₺
          </span>
          {showDiscount && (
            <span className={`font-mono font-black px-1 py-0.5 bg-secondary/15 text-secondary ${sz.badge}`}
              style={{ clipPath: clip(2) }}>
              -{discount}%
            </span>
          )}
        </div>
      )}
    </div>
  );
}
