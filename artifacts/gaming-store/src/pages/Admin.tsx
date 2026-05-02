import { useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useHealthCheck,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  useCreateCategory,
  useListProducts,
  useListCategories,
  getListProductsQueryKey,
  getListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, LayoutDashboard, Package, LayoutGrid, Boxes,
  Plus, Edit, Trash2, Search, X, ChevronDown, ChevronUp,
  Star, TrendingUp, AlertTriangle, Zap, ShoppingCart,
  BarChart3, RefreshCw, Check, Eye, EyeOff, Tag, Cpu,
  Save, ArrowUpDown, Shield, Database
} from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

// ── API helpers ──────────────────────────────────────────────────────────────
async function fetchAdminStats() {
  const r = await fetch(`${BASE}/api/admin/stats`);
  return r.json();
}
async function fetchAdminProducts(search = "", categoryId?: number) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (categoryId) params.set("categoryId", String(categoryId));
  const r = await fetch(`${BASE}/api/admin/products?${params}`);
  return r.json();
}
async function patchStock(id: number, stock: number) {
  return fetch(`${BASE}/api/admin/products/${id}/stock`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock }),
  });
}
async function patchFeatured(id: number, featured: boolean) {
  return fetch(`${BASE}/api/admin/products/${id}/featured`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ featured }),
  });
}
async function patchNewArrival(id: number, newArrival: boolean) {
  return fetch(`${BASE}/api/admin/products/${id}/newArrival`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ newArrival }),
  });
}
async function updateCategory(id: number, data: Record<string, string>) {
  return fetch(`${BASE}/api/admin/categories/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
async function deleteCategory(id: number) {
  return fetch(`${BASE}/api/admin/categories/${id}`, { method: "DELETE" });
}

// ── Reusable UI ───────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = "#00ff41" }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color?: string;
}) {
  return (
    <div className="relative p-4 border border-white/8 bg-[#0d0d0d] overflow-hidden group"
      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(ellipse at 0% 0%, ${color}08, transparent 60%)` }} />
      <div className="flex items-start justify-between mb-2">
        <div className="p-1.5 border border-white/8" style={{ background: `${color}10` }}>
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </div>
        <span className="text-[8px] font-mono text-white/20 uppercase tracking-widest">{label}</span>
      </div>
      <div className="font-mono font-black text-2xl" style={{ color, textShadow: `0 0 12px ${color}50` }}>
        {value}
      </div>
      {sub && <div className="text-[9px] text-white/25 mt-0.5 font-mono">{sub}</div>}
    </div>
  );
}

function GamingInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <input
        className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}
        {...props}
      />
    </div>
  );
}

function GamingTextarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <textarea
        className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors resize-none"
        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}
        rows={3}
        {...props}
      />
    </div>
  );
}

function GamingSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <select
        className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors"
        style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!value)}
      className="flex items-center gap-2 text-xs font-mono transition-colors"
      style={{ color: value ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
      <div className="w-8 h-4 border border-current relative transition-colors"
        style={{ background: value ? "rgba(0,255,65,0.15)" : "transparent" }}>
        <div className="absolute top-0.5 h-3 w-3 transition-all"
          style={{ left: value ? "calc(100% - 14px)" : "2px", background: value ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
      </div>
      {label}
    </button>
  );
}

function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "outline";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const styles = {
    primary: { background: "rgba(0,255,65,0.15)", border: "1px solid rgba(0,255,65,0.4)", color: "#00ff41" },
    danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" },
    ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" },
    outline: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{
        ...styles[variant],
        clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))",
      }}>
      {children}
    </button>
  );
}

// ── Product Form Modal ───────────────────────────────────────────────────────
type ProductFormData = {
  name: string; slug: string; brand: string; price: string; originalPrice: string;
  stock: string; imageUrl: string; description: string; categoryId: string;
  rating: string; reviewCount: string;
  featured: boolean; newArrival: boolean; isReadySystem: boolean;
};

const emptyForm = (): ProductFormData => ({
  name: "", slug: "", brand: "", price: "", originalPrice: "", stock: "0",
  imageUrl: "", description: "", categoryId: "", rating: "4.5", reviewCount: "0",
  featured: false, newArrival: false, isReadySystem: false,
});

function productToForm(p: any): ProductFormData {
  return {
    name: p.name ?? "", slug: p.slug ?? "", brand: p.brand ?? "",
    price: String(p.price ?? ""), originalPrice: String(p.originalPrice ?? ""),
    stock: String(p.stock ?? 0), imageUrl: p.imageUrl ?? "",
    description: p.description ?? "", categoryId: String(p.categoryId ?? ""),
    rating: String(p.rating ?? 4.5), reviewCount: String(p.reviewCount ?? 0),
    featured: !!p.featured, newArrival: !!p.newArrival, isReadySystem: !!p.isReadySystem,
  };
}

function ProductModal({ product, categories, onClose, onSaved }: {
  product: any | null; categories: any[]; onClose: () => void; onSaved: () => void;
}) {
  const [form, setForm] = useState<ProductFormData>(product ? productToForm(product) : emptyForm());
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const set = (k: keyof ProductFormData, v: string | boolean) =>
    setForm(f => ({ ...f, [k]: v }));

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9ğüşıöçÀ-ÿ]+/g, "-").replace(/^-|-$/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const data = {
      name: form.name, slug: form.slug || autoSlug(form.name),
      brand: form.brand, price: parseFloat(form.price),
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : undefined,
      stock: parseInt(form.stock), imageUrl: form.imageUrl || "/images/placeholder.png",
      description: form.description || undefined,
      categoryId: parseInt(form.categoryId),
      rating: parseFloat(form.rating), reviewCount: parseInt(form.reviewCount),
      featured: form.featured, newArrival: form.newArrival, isReadySystem: form.isReadySystem,
    };
    try {
      if (product) {
        await new Promise<void>((res, rej) =>
          updateProduct.mutate({ id: product.id, data }, { onSuccess: () => res(), onError: rej }));
        toast({ title: "✓ Ürün güncellendi" });
      } else {
        await new Promise<void>((res, rej) =>
          createProduct.mutate({ data }, { onSuccess: () => res(), onError: rej }));
        toast({ title: "✓ Ürün oluşturuldu" });
      }
      onSaved();
      onClose();
    } catch {
      toast({ title: "Hata", description: "İşlem başarısız", variant: "destructive" });
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-primary/30 bg-[#080808]"
        style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
          <div className="flex items-center gap-3">
            <div className="p-1.5 border border-primary/30 bg-primary/8">
              <Package className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="text-[8px] font-mono text-primary/50 uppercase tracking-widest">/// ÜRÜN</div>
              <h3 className="font-mono font-black text-base text-white">{product ? "ÜRÜN DÜZENLE" : "YENİ ÜRÜN EKLE"}</h3>
            </div>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <GamingInput label="Ürün Adı *" value={form.name} required
                onChange={e => { set("name", e.target.value); if (!product) set("slug", autoSlug(e.target.value)); }} />
            </div>
            <GamingInput label="Slug *" value={form.slug} required onChange={e => set("slug", e.target.value)} />
            <GamingInput label="Marka *" value={form.brand} required onChange={e => set("brand", e.target.value)} />
            <GamingInput label="Fiyat (₺) *" type="number" step="0.01" value={form.price} required onChange={e => set("price", e.target.value)} />
            <GamingInput label="Eski Fiyat (₺)" type="number" step="0.01" value={form.originalPrice} onChange={e => set("originalPrice", e.target.value)} />
            <GamingInput label="Stok *" type="number" value={form.stock} required onChange={e => set("stock", e.target.value)} />
            <GamingSelect label="Kategori *" value={form.categoryId} required onChange={e => set("categoryId", e.target.value)}>
              <option value="">Kategori seçin...</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </GamingSelect>
            <GamingInput label="Puan (0-5)" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => set("rating", e.target.value)} />
            <GamingInput label="Yorum Sayısı" type="number" value={form.reviewCount} onChange={e => set("reviewCount", e.target.value)} />
            <div className="col-span-2">
              <GamingInput label="Görsel URL" value={form.imageUrl} placeholder="/images/product.png" onChange={e => set("imageUrl", e.target.value)} />
            </div>
            <div className="col-span-2">
              <GamingTextarea label="Açıklama" value={form.description} onChange={e => set("description", e.target.value)} placeholder="Ürün açıklaması..." />
            </div>
          </div>

          {/* Flags */}
          <div className="border border-white/6 p-3 space-y-2"
            style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))" }}>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// ETİKETLER</div>
            <div className="flex gap-6 flex-wrap">
              <Toggle value={form.featured} onChange={v => set("featured", v)} label="Öne Çıkan" />
              <Toggle value={form.newArrival} onChange={v => set("newArrival", v)} label="Yeni Ürün" />
              <Toggle value={form.isReadySystem} onChange={v => set("isReadySystem", v)} label="Hazır Sistem" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Btn type="submit" disabled={loading}>
              {loading ? "Kaydediliyor..." : <><Save className="h-3 w-3 inline mr-1" />{product ? "Güncelle" : "Oluştur"}</>}
            </Btn>
            <Btn variant="ghost" onClick={onClose}>İptal</Btn>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ── Category Modal ───────────────────────────────────────────────────────────
function CategoryModal({ category, onClose, onSaved }: {
  category: any | null; onClose: () => void; onSaved: () => void;
}) {
  const [form, setForm] = useState({ name: category?.name ?? "", slug: category?.slug ?? "", description: category?.description ?? "", imageUrl: category?.imageUrl ?? "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const createCategory = useCreateCategory();

  const autoSlug = (n: string) => n.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (category) {
        const r = await updateCategory(category.id, { ...form, slug: form.slug || autoSlug(form.name) });
        if (!r.ok) { const d = await r.json(); throw new Error(d.error); }
        toast({ title: "✓ Kategori güncellendi" });
      } else {
        await new Promise<void>((res, rej) =>
          createCategory.mutate({ data: { ...form, slug: form.slug || autoSlug(form.name) } }, { onSuccess: () => res(), onError: rej }));
        toast({ title: "✓ Kategori oluşturuldu" });
      }
      onSaved();
      onClose();
    } catch (err: any) {
      toast({ title: "Hata", description: err?.message ?? "İşlem başarısız", variant: "destructive" });
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-md border border-primary/30 bg-[#080808]"
        style={{ clipPath: "polygon(0 0,calc(100% - 16px) 0,100% 16px,100% 100%,16px 100%,0 calc(100% - 16px))" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-3">
            <LayoutGrid className="h-4 w-4 text-primary" />
            <h3 className="font-mono font-black text-base">{category ? "KATEGORİ DÜZENLE" : "YENİ KATEGORİ"}</h3>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          <GamingInput label="Kategori Adı *" value={form.name} required
            onChange={e => { setForm(f => ({ ...f, name: e.target.value })); if (!category) setForm(f => ({ ...f, name: e.target.value, slug: autoSlug(e.target.value) })); }} />
          <GamingInput label="Slug *" value={form.slug} required onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
          <GamingTextarea label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <GamingInput label="Görsel URL" value={form.imageUrl ?? ""} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Btn type="submit" disabled={loading}>{loading ? "..." : <><Save className="h-3 w-3 inline mr-1" />{category ? "Güncelle" : "Oluştur"}</>}</Btn>
            <Btn variant="ghost" onClick={onClose}>İptal</Btn>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ── Confirm Dialog ────────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80" onClick={onCancel} />
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-sm border border-secondary/40 bg-[#080808] p-6 space-y-4"
        style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-secondary shrink-0" />
          <p className="text-sm text-white/70 font-mono">{message}</p>
        </div>
        <div className="flex gap-3">
          <Btn variant="danger" onClick={onConfirm}>Sil</Btn>
          <Btn variant="ghost" onClick={onCancel}>İptal</Btn>
        </div>
      </motion.div>
    </div>
  );
}

// ── Sidebar nav ───────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Ürünler", icon: Package },
  { id: "categories", label: "Kategoriler", icon: LayoutGrid },
  { id: "stock", label: "Stok Yönetimi", icon: Boxes },
  { id: "system", label: "Sistem", icon: Database },
];

// ── Main Admin Component ──────────────────────────────────────────────────────
export function Admin() {
  const { data: health } = useHealthCheck();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteProduct = useDeleteProduct();

  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState<any>(null);
  const [adminProducts, setAdminProducts] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");

  // Modals
  const [productModal, setProductModal] = useState<any | null | "new">(undefined);
  const [catModal, setCatModal] = useState<any | null | "new">(undefined);
  const [confirmDelete, setConfirmDelete] = useState<{ type: "product" | "category"; id: number; name: string } | null>(null);

  // Stock inline edit
  const [stockEdits, setStockEdits] = useState<Record<number, string>>({});

  // Categories
  const { data: categories, refetch: refetchCategories } = useListCategories();

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try { setStats(await fetchAdminStats()); } finally { setStatsLoading(false); }
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try { setAdminProducts(await fetchAdminProducts(search, catFilter ? parseInt(catFilter) : undefined)); }
    finally { setProductsLoading(false); }
  }, [search, catFilter]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { if (tab === "products" || tab === "stock") loadProducts(); }, [tab, loadProducts]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({} as any) });
    queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
    loadStats();
    loadProducts();
  };

  const handleDeleteProduct = async (id: number) => {
    deleteProduct.mutate({ id }, {
      onSuccess: () => { toast({ title: "✓ Ürün silindi" }); invalidateAll(); },
      onError: () => toast({ title: "Hata", variant: "destructive" }),
    });
  };

  const handleDeleteCategory = async (id: number) => {
    const r = await deleteCategory(id);
    if (r.ok) {
      toast({ title: "✓ Kategori silindi" });
      refetchCategories();
      loadStats();
    } else {
      const d = await r.json();
      toast({ title: "Silinemedi", description: d.error, variant: "destructive" });
    }
  };

  const handleStockSave = async (id: number) => {
    const val = parseInt(stockEdits[id] ?? "0");
    if (isNaN(val)) return;
    await patchStock(id, val);
    toast({ title: `✓ Stok güncellendi → ${val}` });
    setStockEdits(e => { const n = { ...e }; delete n[id]; return n; });
    loadProducts();
    loadStats();
  };

  const handleToggleFeatured = async (p: any) => {
    await patchFeatured(p.id, !p.featured);
    toast({ title: p.featured ? "Öne çıkarmadan kaldırıldı" : "Öne çıkarıldı" });
    loadProducts();
    loadStats();
  };

  const handleToggleNewArrival = async (p: any) => {
    await patchNewArrival(p.id, !p.newArrival);
    toast({ title: p.newArrival ? "Yeni ürün işareti kaldırıldı" : "Yeni ürün işaretlendi" });
    loadProducts();
    loadStats();
  };

  const isOnline = health?.status === "ok";

  return (
    <div className="flex min-h-screen bg-[#050505] text-white">
      {/* Sidebar */}
      <div className="w-56 shrink-0 border-r border-white/6 bg-[#070707] flex flex-col">
        {/* Brand */}
        <div className="px-4 py-5 border-b border-white/6">
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-4 w-4 text-primary" />
            <span className="font-mono font-black text-sm text-primary tracking-widest">ADMİN</span>
          </div>
          <div className="text-[8px] font-mono text-white/20 uppercase tracking-widest">TEKDEN GAMING PANEL</div>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: isOnline ? "#00ff41" : "#ef4444", boxShadow: isOnline ? "0 0 6px #00ff41" : "none" }} />
            <span className="text-[8px] font-mono text-white/30">{isOnline ? "API Çevrimiçi" : "API Çevrimdışı"}</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button key={item.id} onClick={() => setTab(item.id)}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all relative group"
                style={{ background: active ? "rgba(0,255,65,0.06)" : "transparent", borderLeft: active ? "2px solid #00ff41" : "2px solid transparent" }}>
                <Icon className="h-3.5 w-3.5 shrink-0 transition-colors" style={{ color: active ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                <span className="text-[10px] font-mono font-black uppercase tracking-widest transition-colors"
                  style={{ color: active ? "#00ff41" : "rgba(255,255,255,0.35)" }}>
                  {item.label}
                </span>
                {active && <div className="absolute right-0 top-0 bottom-0 w-px bg-primary/30" />}
              </button>
            );
          })}
        </nav>

        {/* Stats summary */}
        <div className="p-4 border-t border-white/6 space-y-2">
          {stats && (
            <>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-white/25">Ürünler</span>
                <span className="text-primary">{stats.products.total}</span>
              </div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-white/25">Stok Değeri</span>
                <span className="text-white/50">{(stats.products.stockValue / 1000).toFixed(0)}K ₺</span>
              </div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-white/25">Sepetler</span>
                <span className="text-amber-400">{stats.cart.totalSessions}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.15 }} className="p-6">

            {/* ═══ DASHBOARD ═══ */}
            {tab === "dashboard" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// KONTROL MERKEZİ</div>
                    <h1 className="font-mono font-black text-2xl tracking-wider mt-0.5">DASHBOARD</h1>
                  </div>
                  <button onClick={loadStats} className="flex items-center gap-1.5 text-[9px] font-mono text-white/30 hover:text-primary transition-colors">
                    <RefreshCw className="h-3 w-3" /> Yenile
                  </button>
                </div>

                {statsLoading ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Array(8).fill(0).map((_, i) => (
                      <div key={i} className="h-24 bg-white/3 animate-pulse" />
                    ))}
                  </div>
                ) : stats && (
                  <>
                    {/* Stat cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <StatCard icon={Package} label="Toplam Ürün" value={stats.products.total} sub={`${stats.products.brandCount} marka`} />
                      <StatCard icon={Boxes} label="Toplam Stok" value={stats.products.totalStock.toLocaleString()} sub="adet" />
                      <StatCard icon={TrendingUp} label="Stok Değeri" value={`${(stats.products.stockValue / 1000).toFixed(0)}K ₺`} sub="toplam envanter" color="#00d4ff" />
                      <StatCard icon={ShoppingCart} label="Aktif Sepet" value={stats.cart.totalSessions} sub={`${stats.cart.totalCartItems} ürün`} color="#f59e0b" />
                      <StatCard icon={AlertTriangle} label="Düşük Stok" value={stats.products.lowStockCount} sub="≤5 adet" color={stats.products.lowStockCount > 0 ? "#ef4444" : "#00ff41"} />
                      <StatCard icon={Zap} label="Stoksuz" value={stats.products.outOfStockCount} sub="ürün" color="#ef4444" />
                      <StatCard icon={Star} label="Öne Çıkan" value={stats.products.featuredCount} color="#f59e0b" />
                      <StatCard icon={Tag} label="Yeni Ürün" value={stats.products.newArrivalCount} color="#00d4ff" />
                    </div>

                    {/* Cart value */}
                    <div className="p-4 border border-amber-500/20 bg-amber-500/4"
                      style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <ShoppingCart className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-[9px] font-mono font-black text-amber-400/70 uppercase tracking-widest">Aktif Sepet Toplamı</span>
                      </div>
                      <div className="font-mono font-black text-3xl text-amber-400" style={{ textShadow: "0 0 20px rgba(245,158,11,0.4)" }}>
                        {stats.cart.totalCartValue.toLocaleString("tr-TR")} ₺
                      </div>
                    </div>

                    {/* Two columns: top products + category breakdown */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Top products */}
                      <div className="border border-white/6 bg-[#0a0a0a]"
                        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                        <div className="px-4 py-3 border-b border-white/6 flex items-center gap-2">
                          <BarChart3 className="h-3.5 w-3.5 text-primary" />
                          <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">En Popüler Ürünler</span>
                        </div>
                        {stats.topProducts.map((p: any, i: number) => (
                          <div key={p.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-white/4 last:border-0">
                            <span className="text-[8px] font-mono text-white/20 w-4">{i + 1}</span>
                            <img src={p.imageUrl} alt={p.name} className="w-8 h-8 object-contain bg-black/40 p-0.5" />
                            <div className="flex-1 min-w-0">
                              <div className="text-[10px] font-bold truncate text-white/80">{p.name}</div>
                              <div className="text-[8px] font-mono text-white/30">{p.price.toLocaleString("tr-TR")} ₺ • ⭐ {p.rating}</div>
                            </div>
                            <div className="text-[9px] font-mono text-white/40">Stok: {p.stock}</div>
                          </div>
                        ))}
                      </div>

                      {/* Category breakdown */}
                      <div className="border border-white/6 bg-[#0a0a0a]"
                        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                        <div className="px-4 py-3 border-b border-white/6 flex items-center gap-2">
                          <LayoutGrid className="h-3.5 w-3.5 text-primary" />
                          <span className="text-[9px] font-mono font-black text-primary/70 uppercase tracking-widest">Kategori Dağılımı</span>
                        </div>
                        {stats.categoryBreakdown.map((c: any) => {
                          const maxCount = Math.max(...stats.categoryBreakdown.map((x: any) => x.productCount), 1);
                          return (
                            <div key={c.id} className="px-4 py-2.5 border-b border-white/4 last:border-0">
                              <div className="flex justify-between text-[9px] font-mono mb-1">
                                <span className="text-white/60 truncate">{c.name}</span>
                                <span className="text-primary/70">{c.productCount} ürün</span>
                              </div>
                              <div className="h-1 bg-white/5">
                                <div className="h-full bg-primary/50 transition-all"
                                  style={{ width: `${(c.productCount / maxCount) * 100}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Low stock alerts */}
                    {stats.lowStockProducts.length > 0 && (
                      <div className="border border-secondary/20 bg-secondary/4"
                        style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                        <div className="px-4 py-3 border-b border-secondary/15 flex items-center gap-2">
                          <AlertTriangle className="h-3.5 w-3.5 text-secondary" />
                          <span className="text-[9px] font-mono font-black text-secondary/70 uppercase tracking-widest">Düşük Stok Uyarıları</span>
                          <span className="px-1.5 py-0.5 text-[7px] font-mono font-black bg-secondary/20 text-secondary">{stats.lowStockProducts.length}</span>
                        </div>
                        <div className="divide-y divide-white/4">
                          {stats.lowStockProducts.map((p: any) => (
                            <div key={p.id} className="flex items-center gap-3 px-4 py-2">
                              <img src={p.imageUrl} alt={p.name} className="w-7 h-7 object-contain bg-black/40 p-0.5 shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="text-[10px] font-bold truncate text-white/70">{p.name}</div>
                                <div className="text-[8px] text-white/30 font-mono">{p.price.toLocaleString("tr-TR")} ₺</div>
                              </div>
                              <div className="text-[10px] font-mono font-black"
                                style={{ color: p.stock === 0 ? "#ef4444" : "#f59e0b" }}>
                                {p.stock === 0 ? "STOKSUZ" : `${p.stock} adet`}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ═══ PRODUCTS ═══ */}
            {tab === "products" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// ÜRÜN YÖNETİMİ</div>
                    <h1 className="font-mono font-black text-2xl tracking-wider">ÜRÜNLER</h1>
                  </div>
                  <Btn onClick={() => setProductModal("new")}>
                    <Plus className="h-3 w-3 inline mr-1" /> Yeni Ürün
                  </Btn>
                </div>

                {/* Filters */}
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-white/25" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                      placeholder="Ürün ara..."
                      className="w-full pl-8 pr-3 py-2 text-[11px] font-mono bg-[#0d0d0d] border border-white/8 text-white/60 placeholder:text-white/20 outline-none focus:border-primary/40"
                      style={{ clipPath: "polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,5px 100%,0 calc(100% - 5px))" }} />
                  </div>
                  <GamingSelect value={catFilter} onChange={e => setCatFilter(e.target.value)} className="w-48">
                    <option value="">Tüm Kategoriler</option>
                    {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </GamingSelect>
                  <Btn variant="outline" onClick={loadProducts}><RefreshCw className="h-3 w-3" /></Btn>
                </div>

                {/* Products table */}
                <div className="border border-white/6 bg-[#090909] overflow-hidden"
                  style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                  <div className="grid text-[8px] font-mono font-black text-white/25 uppercase tracking-widest px-4 py-2.5 border-b border-white/6 bg-[#0a0a0a]"
                    style={{ gridTemplateColumns: "48px 1fr 120px 100px 80px 80px 80px 80px 100px" }}>
                    <span>IMG</span><span>AD / MARKA</span><span>KATEGORİ</span>
                    <span>FİYAT</span><span>STOK</span><span>PUAN</span>
                    <span>ÖNE Ç.</span><span>YENİ</span><span>İŞLEMLER</span>
                  </div>

                  {productsLoading ? (
                    <div className="flex items-center justify-center h-40 text-white/20 font-mono text-xs">Yükleniyor...</div>
                  ) : adminProducts.length === 0 ? (
                    <div className="flex items-center justify-center h-40 text-white/20 font-mono text-xs">Ürün bulunamadı</div>
                  ) : (
                    <div className="divide-y divide-white/4 max-h-[60vh] overflow-y-auto">
                      {adminProducts.map(p => (
                        <div key={p.id} className="grid items-center px-4 py-2 hover:bg-white/2 transition-colors"
                          style={{ gridTemplateColumns: "48px 1fr 120px 100px 80px 80px 80px 80px 100px" }}>
                          <img src={p.imageUrl} alt={p.name} className="w-9 h-9 object-contain bg-black/50 p-0.5" />
                          <div className="min-w-0 pr-2">
                            <div className="text-[11px] font-bold text-white/80 truncate">{p.name}</div>
                            <div className="text-[8px] font-mono text-white/30">{p.brand} • #{p.id}</div>
                          </div>
                          <div className="text-[9px] text-white/40 font-mono truncate">{p.categoryName}</div>
                          <div className="text-[10px] font-mono font-black text-primary/80">{p.price.toLocaleString("tr-TR")} ₺</div>
                          <div className="text-[10px] font-mono" style={{ color: p.stock === 0 ? "#ef4444" : p.stock <= 5 ? "#f59e0b" : "rgba(255,255,255,0.5)" }}>
                            {p.stock}
                          </div>
                          <div className="text-[9px] font-mono text-white/40">{p.rating.toFixed(1)}</div>
                          <button onClick={() => handleToggleFeatured(p)} className="flex justify-start">
                            <div className="w-5 h-5 flex items-center justify-center"
                              style={{ background: p.featured ? "rgba(0,255,65,0.15)" : "transparent", border: "1px solid", borderColor: p.featured ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)" }}>
                              {p.featured && <Check className="h-2.5 w-2.5 text-primary" />}
                            </div>
                          </button>
                          <button onClick={() => handleToggleNewArrival(p)} className="flex justify-start">
                            <div className="w-5 h-5 flex items-center justify-center"
                              style={{ background: p.newArrival ? "rgba(0,212,255,0.15)" : "transparent", border: "1px solid", borderColor: p.newArrival ? "rgba(0,212,255,0.4)" : "rgba(255,255,255,0.1)" }}>
                              {p.newArrival && <Check className="h-2.5 w-2.5 text-cyan-400" />}
                            </div>
                          </button>
                          <div className="flex gap-1">
                            <button onClick={() => setProductModal(p)} className="p-1.5 border border-white/10 hover:border-primary/40 hover:text-primary transition-colors text-white/40">
                              <Edit className="h-2.5 w-2.5" />
                            </button>
                            <button onClick={() => setConfirmDelete({ type: "product", id: p.id, name: p.name })}
                              className="p-1.5 border border-white/10 hover:border-secondary/40 hover:text-secondary transition-colors text-white/40">
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-[9px] font-mono text-white/20">{adminProducts.length} ürün listelendi</div>
              </div>
            )}

            {/* ═══ CATEGORIES ═══ */}
            {tab === "categories" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// KATEGORİ YÖNETİMİ</div>
                    <h1 className="font-mono font-black text-2xl tracking-wider">KATEGORİLER</h1>
                  </div>
                  <Btn onClick={() => setCatModal("new")}><Plus className="h-3 w-3 inline mr-1" /> Yeni Kategori</Btn>
                </div>

                <div className="border border-white/6 bg-[#090909] overflow-hidden"
                  style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                  <div className="grid text-[8px] font-mono font-black text-white/25 uppercase tracking-widest px-4 py-2.5 border-b border-white/6 bg-[#0a0a0a]"
                    style={{ gridTemplateColumns: "1fr 150px 80px 120px" }}>
                    <span>KATEGORİ</span><span>SLUG</span><span>ÜRÜN</span><span>İŞLEMLER</span>
                  </div>
                  <div className="divide-y divide-white/4">
                    {categories?.map(cat => (
                      <div key={cat.id} className="grid items-center px-4 py-3 hover:bg-white/2"
                        style={{ gridTemplateColumns: "1fr 150px 80px 120px" }}>
                        <div>
                          <div className="text-sm font-bold text-white/80">{cat.name}</div>
                          {cat.description && <div className="text-[9px] text-white/30 mt-0.5 truncate">{cat.description}</div>}
                        </div>
                        <div className="text-[9px] font-mono text-white/35">{cat.slug}</div>
                        <div className="text-[10px] font-mono text-primary/70 font-black">{cat.productCount}</div>
                        <div className="flex gap-1">
                          <button onClick={() => setCatModal(cat)} className="p-1.5 border border-white/10 hover:border-primary/40 hover:text-primary transition-colors text-white/40">
                            <Edit className="h-2.5 w-2.5" />
                          </button>
                          <button onClick={() => setConfirmDelete({ type: "category", id: cat.id, name: cat.name })}
                            className="p-1.5 border border-white/10 hover:border-secondary/40 hover:text-secondary transition-colors text-white/40">
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ STOCK ═══ */}
            {tab === "stock" && (
              <div className="space-y-4">
                <div>
                  <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// STOK YÖNETİMİ</div>
                  <h1 className="font-mono font-black text-2xl tracking-wider">STOK</h1>
                </div>

                {/* Summary */}
                {stats && (
                  <div className="grid grid-cols-3 gap-3">
                    <StatCard icon={Boxes} label="Toplam Stok" value={stats.products.totalStock.toLocaleString()} />
                    <StatCard icon={AlertTriangle} label="Düşük Stok (≤5)" value={stats.products.lowStockCount} color="#f59e0b" />
                    <StatCard icon={X} label="Stoksuz" value={stats.products.outOfStockCount} color="#ef4444" />
                  </div>
                )}

                <div className="flex gap-3">
                  <Btn variant="outline" onClick={loadProducts}><RefreshCw className="h-3 w-3 inline mr-1" /> Yenile</Btn>
                </div>

                <div className="border border-white/6 bg-[#090909] overflow-hidden"
                  style={{ clipPath: "polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))" }}>
                  <div className="grid text-[8px] font-mono font-black text-white/25 uppercase tracking-widest px-4 py-2.5 border-b border-white/6 bg-[#0a0a0a]"
                    style={{ gridTemplateColumns: "48px 1fr 120px 120px 160px" }}>
                    <span></span><span>ÜRÜN</span><span>KATEGORİ</span><span>MEVCUT STOK</span><span>STOK GÜNCELLE</span>
                  </div>
                  <div className="divide-y divide-white/4 max-h-[65vh] overflow-y-auto">
                    {adminProducts.map(p => {
                      const stockColor = p.stock === 0 ? "#ef4444" : p.stock <= 3 ? "#ef4444" : p.stock <= 10 ? "#f59e0b" : "rgba(255,255,255,0.5)";
                      const isEditing = stockEdits[p.id] !== undefined;
                      return (
                        <div key={p.id} className="grid items-center px-4 py-2.5 hover:bg-white/2"
                          style={{ gridTemplateColumns: "48px 1fr 120px 120px 160px" }}>
                          <img src={p.imageUrl} alt={p.name} className="w-8 h-8 object-contain bg-black/50 p-0.5" />
                          <div>
                            <div className="text-[11px] font-bold text-white/75 truncate">{p.name}</div>
                            <div className="text-[8px] font-mono text-white/30">{p.brand}</div>
                          </div>
                          <div className="text-[9px] font-mono text-white/35 truncate">{p.categoryName}</div>
                          <div>
                            <span className="text-[13px] font-mono font-black" style={{ color: stockColor }}>{p.stock}</span>
                            <span className="text-[8px] text-white/25 ml-1">adet</span>
                            {p.stock <= 5 && <div className="text-[7px] font-mono text-secondary/70">⚠ DÜŞÜK STOK</div>}
                          </div>
                          <div className="flex gap-1.5 items-center">
                            <input type="number" min="0"
                              value={isEditing ? stockEdits[p.id] : p.stock}
                              onChange={e => setStockEdits(s => ({ ...s, [p.id]: e.target.value }))}
                              className="w-16 px-2 py-1 text-[10px] font-mono bg-black/60 border text-white/70 outline-none"
                              style={{ borderColor: isEditing ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.1)", clipPath: "polygon(0 0,calc(100% - 3px) 0,100% 3px,100% 100%,3px 100%,0 calc(100% - 3px))" }} />
                            {isEditing && (
                              <>
                                <button onClick={() => handleStockSave(p.id)}
                                  className="p-1 border border-primary/40 text-primary hover:bg-primary/10 transition-colors">
                                  <Check className="h-2.5 w-2.5" />
                                </button>
                                <button onClick={() => setStockEdits(s => { const n = { ...s }; delete n[p.id]; return n; })}
                                  className="p-1 border border-white/10 text-white/30 hover:text-white/60 transition-colors">
                                  <X className="h-2.5 w-2.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ SYSTEM ═══ */}
            {tab === "system" && (
              <div className="space-y-6">
                <div>
                  <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// SİSTEM BİLGİSİ</div>
                  <h1 className="font-mono font-black text-2xl tracking-wider">SİSTEM</h1>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-white/6 bg-[#0a0a0a] p-5"
                    style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Activity className="h-4 w-4 text-primary" />
                      <span className="font-mono font-black text-sm text-primary">API DURUMU</span>
                    </div>
                    <div className="space-y-3">
                      {[
                        { label: "API Server", ok: isOnline },
                        { label: "Veritabanı", ok: isOnline },
                        { label: "Ürün API", ok: isOnline },
                        { label: "Kategori API", ok: isOnline },
                        { label: "Sepet API", ok: isOnline },
                        { label: "Admin API", ok: isOnline },
                      ].map(s => (
                        <div key={s.label} className="flex items-center justify-between">
                          <span className="text-xs font-mono text-white/50">{s.label}</span>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.ok ? "#00ff41" : "#ef4444", boxShadow: s.ok ? "0 0 6px #00ff41" : "none" }} />
                            <span className="text-[9px] font-mono" style={{ color: s.ok ? "#00ff41" : "#ef4444" }}>{s.ok ? "OK" : "HATA"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-white/6 bg-[#0a0a0a] p-5"
                    style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                    <div className="flex items-center gap-2 mb-4">
                      <Database className="h-4 w-4 text-primary" />
                      <span className="font-mono font-black text-sm text-primary">VERİTABANI</span>
                    </div>
                    {stats && (
                      <div className="space-y-3">
                        {[
                          { label: "Ürün kayıtları", value: stats.products.total },
                          { label: "Kategori kayıtları", value: stats.categories.total },
                          { label: "Sepet oturumları", value: stats.cart.totalSessions },
                          { label: "Sepet kalemleri", value: stats.cart.totalCartItems },
                          { label: "Marka sayısı", value: stats.products.brandCount },
                          { label: "Ort. ürün fiyatı", value: `${stats.products.avgPrice.toLocaleString("tr-TR", { maximumFractionDigits: 0 })} ₺` },
                        ].map(r => (
                          <div key={r.label} className="flex justify-between">
                            <span className="text-xs font-mono text-white/40">{r.label}</span>
                            <span className="text-xs font-mono font-black text-primary/80">{r.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Route map */}
                <div className="border border-white/6 bg-[#0a0a0a] p-5"
                  style={{ clipPath: "polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))" }}>
                  <div className="flex items-center gap-2 mb-4">
                    <Cpu className="h-4 w-4 text-primary" />
                    <span className="font-mono font-black text-sm text-primary">API ROUTE HARİTASI</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ["GET", "/api/healthz"],
                      ["GET", "/api/products"],
                      ["POST", "/api/products"],
                      ["GET", "/api/products/:id"],
                      ["PUT", "/api/products/:id"],
                      ["DELETE", "/api/products/:id"],
                      ["GET", "/api/categories"],
                      ["POST", "/api/categories"],
                      ["GET", "/api/cart"],
                      ["POST", "/api/cart"],
                      ["DELETE", "/api/cart/:itemId"],
                      ["GET", "/api/store/featured"],
                      ["GET", "/api/store/popular"],
                      ["GET", "/api/store/new-arrivals"],
                      ["GET", "/api/store/ready-systems"],
                      ["GET", "/api/store/summary"],
                      ["GET", "/api/admin/stats"],
                      ["GET", "/api/admin/products"],
                      ["PUT", "/api/admin/categories/:id"],
                      ["DELETE", "/api/admin/categories/:id"],
                      ["PUT", "/api/admin/products/:id/stock"],
                      ["PUT", "/api/admin/products/:id/featured"],
                      ["PUT", "/api/admin/products/:id/newArrival"],
                    ].map(([method, path]) => (
                      <div key={path} className="flex items-center gap-2 py-1 border-b border-white/4">
                        <span className="text-[8px] font-mono font-black w-10 shrink-0"
                          style={{ color: method === "GET" ? "#00ff41" : method === "POST" ? "#00d4ff" : method === "PUT" ? "#f59e0b" : "#ef4444" }}>
                          {method}
                        </span>
                        <span className="text-[8px] font-mono text-white/35 truncate">{path}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {productModal !== undefined && (
          <ProductModal
            key="product-modal"
            product={productModal === "new" ? null : productModal}
            categories={categories ?? []}
            onClose={() => setProductModal(undefined)}
            onSaved={invalidateAll}
          />
        )}
        {catModal !== undefined && (
          <CategoryModal
            key="cat-modal"
            category={catModal === "new" ? null : catModal}
            onClose={() => setCatModal(undefined)}
            onSaved={() => { refetchCategories(); loadStats(); }}
          />
        )}
        {confirmDelete && (
          <ConfirmDialog
            key="confirm"
            message={`"${confirmDelete.name}" ${confirmDelete.type === "product" ? "ürününü" : "kategorisini"} silmek istediğinize emin misiniz?`}
            onConfirm={() => {
              if (confirmDelete.type === "product") handleDeleteProduct(confirmDelete.id);
              else handleDeleteCategory(confirmDelete.id);
              setConfirmDelete(null);
            }}
            onCancel={() => setConfirmDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
