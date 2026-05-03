import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ProductCard } from "@/components/ProductCard";
import { motion } from "framer-motion";
import { TrendingUp, Users, Star } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

interface Props { productId: number; }

interface RecommendationData {
  sameCat: any[];
  sameBrand: any[];
  trending: any[];
}

const TABS = [
  { key: "sameCat", label: "Benzer Ürünler", icon: Star },
  { key: "sameBrand", label: "Aynı Marka", icon: Users },
  { key: "trending", label: "Trend", icon: TrendingUp },
] as const;

export function ProductRecommendations({ productId }: Props) {
  const [data, setData] = useState<RecommendationData | null>(null);
  const [activeTab, setActiveTab] = useState<"sameCat" | "sameBrand" | "trending">("sameCat");

  useEffect(() => {
    if (!productId) return;
    fetch(`${BASE}/api/recommendations/${productId}`)
      .then(r => r.json())
      .then(setData)
      .catch(() => {});
  }, [productId]);

  if (!data) return null;

  const items = data[activeTab];
  if (!items?.length && activeTab === "sameCat") return null;

  return (
    <div className="mt-8">
      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 border-b border-white/6 overflow-x-auto">
        {TABS.map(t => {
          const list = data[t.key];
          if (!list?.length) return null;
          const Icon = t.icon;
          const isActive = activeTab === t.key;
          return (
            <button key={t.key}
              onClick={() => setActiveTab(t.key)}
              className="flex items-center gap-1.5 px-4 py-2.5 text-[10px] font-mono font-black uppercase tracking-widest shrink-0 transition-all relative"
              style={{ color: isActive ? "#00ff41" : "rgba(255,255,255,0.25)", borderBottom: isActive ? "2px solid #00ff41" : "2px solid transparent" }}>
              <Icon className="h-3 w-3" />
              {t.label}
              <span className="text-[8px] px-1 py-0.5 rounded" style={{ background: isActive ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.05)" }}>
                {list.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {items.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </motion.div>
    </div>
  );
}
