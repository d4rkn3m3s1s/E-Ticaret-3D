import { useState, useEffect } from "react";
import { Eye } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props {
  productId: number;
}

export function LiveViewerCount({ productId }: Props) {
  const [viewCount, setViewCount] = useState<number | null>(null);
  const [liveCount, setLiveCount] = useState<number>(0);

  useEffect(() => {
    if (!productId) return;
    fetch(`${BASE}/api/products/${productId}/views`)
      .then(r => r.json())
      .then(d => {
        setViewCount(d.viewCount ?? 0);
        // Simulate "currently viewing" — between 1-8 based on view count
        const count = d.viewCount > 0
          ? Math.min(8, Math.max(1, Math.floor(Math.log(d.viewCount + 1) * 1.5 + Math.random() * 2)))
          : 0;
        setLiveCount(count);
      })
      .catch(() => {});
  }, [productId]);

  if (!viewCount && viewCount !== 0) return null;

  return (
    <div className="flex items-center gap-3 text-[9px] font-mono">
      {viewCount > 0 && (
        <div className="flex items-center gap-1 text-white/25">
          <Eye className="h-3 w-3" />
          <span>{viewCount.toLocaleString("tr-TR")} görüntüleme</span>
        </div>
      )}
      {liveCount > 0 && (
        <div className="flex items-center gap-1.5">
          <div className="flex gap-0.5">
            {Array(Math.min(liveCount, 5)).fill(0).map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" 
                style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
            {liveCount > 5 && <span className="text-primary/50">+{liveCount - 5}</span>}
          </div>
          <span className="text-primary/50 font-bold">{liveCount} kişi şu an inceliyor</span>
        </div>
      )}
    </div>
  );
}
