import { Link } from "wouter";
import { useCompare } from "@/hooks/useCompare";
import { useGetProduct, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, GitCompare, ArrowLeft, Check, X as XIcon } from "lucide-react";
import { Product } from "@workspace/api-client-react";

function useProductData(id: number | undefined) {
  return useGetProduct(id!, { query: { enabled: !!id } });
}

const COMPARE_SPECS = [
  { key: "Fiyat", render: (p: Product) => `${p.price.toLocaleString("tr-TR")} ₺`, highlight: true },
  { key: "Marka", render: (p: Product) => p.brand },
  { key: "Stok", render: (p: Product) => p.stock > 0 ? `${p.stock} adet` : "Stok Yok" },
  { key: "Puan", render: (p: Product) => `${p.rating.toFixed(1)} / 5 (${p.reviewCount})` },
  { key: "Yeni", render: (p: Product) => p.newArrival ? "Evet" : "Hayır" },
];

export function Compare() {
  const { ids, clear } = useCompare();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const addToCartMutation = useAddToCart();

  const { data: p1 } = useProductData(ids[0]);
  const { data: p2 } = useProductData(ids[1]);
  const { data: p3 } = useProductData(ids[2]);
  const products = [p1, p2, p3].filter(Boolean) as Product[];

  const handleAddToCart = (product: Product) => {
    const sessionId = getSessionId();
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: "Sepete Eklendi", description: `${product.name} eklendi.` });
        },
      }
    );
  };

  if (ids.length < 2) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <GitCompare className="h-16 w-16 text-white/10 mx-auto mb-4" />
        <h2 className="font-mono font-black text-xl text-white/30 mb-2">Karşılaştırmak için en az 2 ürün seçin</h2>
        <p className="text-sm text-white/20 mb-6">Ürün kartlarındaki karşılaştırma butonuna tıklayın.</p>
        <Link href="/products">
          <button className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-black bg-primary hover:bg-primary/90 transition-colors"
            style={{ clipPath: "polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px))" }}>
            Ürünleri İncele
          </button>
        </Link>
      </div>
    );
  }

  const colWidth = ids.length === 2 ? "w-1/2" : "w-1/3";

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/products">
            <button className="flex items-center gap-1.5 text-xs text-white/40 hover:text-primary transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Geri
            </button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2 border border-primary/30 bg-primary/8"
              style={{ clipPath: "polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px))" }}>
              <GitCompare className="h-5 w-5 text-primary" />
            </div>
            <h1 className="font-mono font-black text-2xl tracking-wider text-primary">ÜRÜN KARŞILAŞTIRMA</h1>
          </div>
        </div>
        <button onClick={clear} className="text-xs text-white/30 hover:text-secondary transition-colors font-mono">
          Listeyi Temizle
        </button>
      </div>

      <div className="border border-white/8 bg-[#090909] overflow-hidden"
        style={{ clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" }}>

        {/* Product images row */}
        <div className="flex border-b border-white/6">
          <div className="w-40 shrink-0 border-r border-white/6 p-4 flex items-center">
            <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">/// ÜRÜN</span>
          </div>
          {products.map((p) => (
            <div key={p.id} className={`${colWidth} flex-1 border-r border-white/6 last:border-0 p-6 flex flex-col items-center gap-3`}>
              <div className="relative w-full aspect-square max-w-[160px] bg-black/50 flex items-center justify-center">
                <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,0,0,0.04)_3px,rgba(0,0,0,0.04)_4px)]" />
                <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain p-3 relative z-10" />
              </div>
              <div className="text-center">
                <div className="text-[9px] font-mono text-primary/50 uppercase tracking-widest">{p.brand}</div>
                <h3 className="font-bold text-sm text-white/85 mt-0.5 leading-tight"
                  style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{p.name}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Core comparison rows */}
        {COMPARE_SPECS.map((spec, si) => (
          <div key={spec.key} className={`flex border-b border-white/5 ${si % 2 === 0 ? "bg-white/2" : ""}`}>
            <div className="w-40 shrink-0 border-r border-white/6 px-4 py-3 flex items-center">
              <span className="text-[10px] font-bold text-white/35 uppercase tracking-wider">{spec.key}</span>
            </div>
            {products.map((p) => (
              <div key={p.id} className={`${colWidth} flex-1 border-r border-white/5 last:border-0 px-6 py-3 flex items-center`}>
                <span className={`text-sm font-bold ${spec.highlight ? "font-mono" : ""}`}
                  style={{ color: spec.highlight ? "#00ff41" : "rgba(255,255,255,0.7)", textShadow: spec.highlight ? "0 0 8px rgba(0,255,65,0.4)" : "none" }}>
                  {spec.render(p)}
                </span>
              </div>
            ))}
          </div>
        ))}

        {/* Dynamic specs from product.specs */}
        {(() => {
          const allKeys = new Set<string>();
          products.forEach((p) => {
            if (p.specs && typeof p.specs === "object") {
              Object.keys(p.specs as Record<string, string>).forEach((k) => allKeys.add(k));
            }
          });
          return Array.from(allKeys).map((key, si) => (
            <div key={key} className={`flex border-b border-white/5 ${si % 2 !== 0 ? "bg-white/2" : ""}`}>
              <div className="w-40 shrink-0 border-r border-white/6 px-4 py-3 flex items-center">
                <span className="text-[10px] font-bold text-white/35 uppercase tracking-wider">{key}</span>
              </div>
              {products.map((p) => {
                const val = (p.specs as Record<string, string>)?.[key];
                const hasValue = !!val;
                return (
                  <div key={p.id} className={`${colWidth} flex-1 border-r border-white/5 last:border-0 px-6 py-3 flex items-center gap-1.5`}>
                    {hasValue
                      ? <span className="text-xs text-white/65">{val}</span>
                      : <XIcon className="h-3 w-3 text-white/15" />
                    }
                  </div>
                );
              })}
            </div>
          ));
        })()}

        {/* Add to cart row */}
        <div className="flex bg-primary/3">
          <div className="w-40 shrink-0 border-r border-white/6 px-4 py-4 flex items-center">
            <span className="text-[9px] font-mono text-white/25 uppercase tracking-widest">/// SATIN AL</span>
          </div>
          {products.map((p) => (
            <div key={p.id} className={`${colWidth} flex-1 border-r border-white/6 last:border-0 px-6 py-4 flex items-center`}>
              <button
                onClick={() => handleAddToCart(p)}
                disabled={p.stock === 0}
                className="flex items-center gap-2 px-4 py-2 text-xs font-black uppercase tracking-wider text-black bg-primary hover:bg-primary/90 disabled:opacity-40 transition-colors"
                style={{ clipPath: "polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))" }}
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Sepete Ekle
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
