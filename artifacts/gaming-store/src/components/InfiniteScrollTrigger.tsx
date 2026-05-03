import { useEffect, useRef } from "react";
import { CyberLoader } from "./CyberLoader";

interface Props {
  onLoadMore: () => void;
  hasMore: boolean;
  loading?: boolean;
  rootMargin?: string;
}

export function InfiniteScrollTrigger({ onLoadMore, hasMore, loading = false, rootMargin = "200px" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore || loading) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) onLoadMore(); },
      { rootMargin }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore, rootMargin]);

  if (!hasMore) return null;

  return (
    <div ref={ref} className="flex justify-center py-8">
      {loading && <CyberLoader size={36} label="Daha fazla yükleniyor..." />}
    </div>
  );
}
