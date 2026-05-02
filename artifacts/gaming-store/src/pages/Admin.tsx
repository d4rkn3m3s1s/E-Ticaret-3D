import { useState, useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useHealthCheck, useCreateProduct, useUpdateProduct, useDeleteProduct,
  useCreateCategory, useListProducts, useListCategories,
  getListProductsQueryKey, getListCategoriesQueryKey,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Activity, LayoutDashboard, Package, LayoutGrid, Boxes,
  Plus, Edit, Trash2, Search, X, ChevronDown,
  Star, TrendingUp, AlertTriangle, Zap, ShoppingCart,
  BarChart3, RefreshCw, Check, Tag,
  Save, Shield, Database, Ticket, ShoppingBag,
  ArrowUp, ArrowDown, DollarSign, Users, Package2,
  CheckSquare, Square, Truck, Clock, Ban,
  Percent, Hash, ToggleLeft, ToggleRight, LogOut, Lock, Key,
  Bell, FileDown, Layers, MapPin, Phone, Receipt, ChevronRight, ExternalLink,
} from "lucide-react";
import { AdminLogin, getAdminToken, clearAdminToken, ADMIN_TOKEN_KEY } from "./AdminLogin";
import { CustomersTab } from "./admin/CustomersTab";
import { QuoteBuilderTab } from "./admin/QuoteBuilderTab";
import { CargoTab } from "./admin/CargoTab";
import { BulkPriceModalComp } from "./admin/BulkPriceModalComp";
import { InvoiceModal } from "./admin/InvoiceModal";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const fmtK = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(0)}K` : String(n);

async function api(path: string, opts?: RequestInit) {
  const token = getAdminToken() ?? "";
  const headers = { "Content-Type": "application/json", "X-Admin-Token": token, ...((opts?.headers as any) ?? {}) };
  const r = await fetch(`${BASE}/api/admin/${path}`, { ...opts, headers });
  if (!r.ok && r.status !== 204) { const e = await r.json().catch(() => ({})); throw new Error(e.error ?? "API error"); }
  return r.status === 204 ? null : r.json();
}

// ── Reusable components ────────────────────────────────────────────────────────
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function StatCard({ icon: Icon, label, value, sub, color = "#00ff41", trend, trendVal }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string;
  color?: string; trend?: "up" | "down"; trendVal?: string;
}) {
  return (
    <div className="relative p-4 border border-white/8 bg-[#0d0d0d] overflow-hidden group" style={{ clipPath: clip(10) }}>
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(ellipse at 0% 0%, ${color}10, transparent 60%)` }} />
      <div className="flex items-start justify-between mb-2">
        <div className="p-1.5 border border-white/8" style={{ background: `${color}12` }}>
          <Icon className="h-3.5 w-3.5" style={{ color }} />
        </div>
        {trend && trendVal && (
          <div className={`flex items-center gap-0.5 text-[9px] font-mono ${trend === "up" ? "text-emerald-400" : "text-red-400"}`}>
            {trend === "up" ? <ArrowUp className="h-2.5 w-2.5" /> : <ArrowDown className="h-2.5 w-2.5" />}{trendVal}
          </div>
        )}
      </div>
      <div className="font-mono font-black text-2xl" style={{ color, textShadow: `0 0 12px ${color}40` }}>{value}</div>
      {sub && <div className="text-[9px] text-white/25 mt-0.5 font-mono">{sub}</div>}
      <div className="absolute bottom-0 right-0 text-[7px] font-mono text-white/10 uppercase tracking-widest px-2 pb-1">{label}</div>
    </div>
  );
}

function GamingInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}
function GamingTextarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <textarea className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors resize-none" style={{ clipPath: clip(5) }} rows={3} {...props} />
    </div>
  );
}
function GamingSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[9px] font-mono font-black text-white/40 uppercase tracking-widest mb-1">{label}</div>}
      <select className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props}>{children}</select>
    </div>
  );
}
function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!value)} className="flex items-center gap-2 text-xs font-mono transition-colors" style={{ color: value ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
      <div className="w-8 h-4 border border-current relative transition-colors" style={{ background: value ? "rgba(0,255,65,0.15)" : "transparent" }}>
        <div className="absolute top-0.5 h-3 w-3 transition-all" style={{ left: value ? "calc(100% - 14px)" : "2px", background: value ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
      </div>
      {label}
    </button>
  );
}
function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button", size = "md" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "outline" | "warning";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit"; size?: "sm" | "md";
}) {
  const s = {
    primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" },
    danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" },
    warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" },
    ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" },
    outline: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${size === "sm" ? "px-2 py-1" : "px-3 py-1.5"} text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
      style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>
  );
}
function Badge({ children, color = "#00ff41" }: { children: React.ReactNode; color?: string }) {
  return <span className="px-1.5 py-0.5 text-[8px] font-mono font-black uppercase tracking-widest" style={{ background: `${color}15`, border: `1px solid ${color}35`, color }}>{children}</span>;
}

const ORDER_STATUS_MAP: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "Bekliyor", color: "#f59e0b", icon: Clock },
  processing: { label: "Hazırlanıyor", color: "#3b82f6", icon: Package2 },
  shipped: { label: "Kargoda", color: "#a78bfa", icon: Truck },
  delivered: { label: "Teslim", color: "#00ff41", icon: Check },
  cancelled: { label: "İptal", color: "#ef4444", icon: Ban },
};

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0d0d0d] border border-white/10 px-3 py-2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
      <div className="text-white/40 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }}>{p.name}: <span className="text-white">{typeof p.value === "number" && p.value > 1000 ? `${fmtK(p.value)} ₺` : p.value}</span></div>
      ))}
    </div>
  );
}

// ── Product Form Modal ─────────────────────────────────────────────────────────
type ProductFormData = {
  name: string; slug: string; brand: string; price: string; originalPrice: string;
  stock: string; imageUrl: string; description: string; categoryId: string;
  rating: string; reviewCount: string; featured: boolean; newArrival: boolean; isReadySystem: boolean;
};
const emptyForm = (): ProductFormData => ({ name: "", slug: "", brand: "", price: "", originalPrice: "", stock: "0", imageUrl: "", description: "", categoryId: "", rating: "4.5", reviewCount: "0", featured: false, newArrival: false, isReadySystem: false });
function productToForm(p: any): ProductFormData {
  return { name: p.name ?? "", slug: p.slug ?? "", brand: p.brand ?? "", price: String(p.price ?? ""), originalPrice: String(p.originalPrice ?? ""), stock: String(p.stock ?? 0), imageUrl: p.imageUrl ?? "", description: p.description ?? "", categoryId: String(p.categoryId ?? ""), rating: String(p.rating ?? 4.5), reviewCount: String(p.reviewCount ?? 0), featured: !!p.featured, newArrival: !!p.newArrival, isReadySystem: !!p.isReadySystem };
}

function ProductModal({ product, categories, onClose, onSaved }: { product: any | null; categories: any[]; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<ProductFormData>(product ? productToForm(product) : emptyForm());
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const set = (k: keyof ProductFormData, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));
  const autoSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9ğüşıöçà-ÿ]+/g, "-").replace(/^-|-$/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const data = { name: form.name, slug: form.slug || autoSlug(form.name), brand: form.brand, price: parseFloat(form.price), originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : undefined, stock: parseInt(form.stock), imageUrl: form.imageUrl || "/images/placeholder.png", description: form.description || undefined, categoryId: parseInt(form.categoryId), rating: parseFloat(form.rating), reviewCount: parseInt(form.reviewCount), featured: form.featured, newArrival: form.newArrival, isReadySystem: form.isReadySystem };
    try {
      if (product) { await new Promise<void>((res, rej) => updateProduct.mutate({ id: product.id, data }, { onSuccess: () => res(), onError: rej })); toast({ title: "✓ Ürün güncellendi" }); }
      else { await new Promise<void>((res, rej) => createProduct.mutate({ data }, { onSuccess: () => res(), onError: rej })); toast({ title: "✓ Ürün oluşturuldu" }); }
      onSaved(); onClose();
    } catch { toast({ title: "Hata", description: "İşlem başarısız", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
          <div className="flex items-center gap-3"><Package className="h-4 w-4 text-primary" /><h3 className="font-mono font-black text-base">{product ? "ÜRÜN DÜZENLE" : "YENİ ÜRÜN EKLE"}</h3></div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><GamingInput label="Ürün Adı *" value={form.name} required onChange={e => { set("name", e.target.value); if (!product) set("slug", autoSlug(e.target.value)); }} /></div>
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
            <div className="col-span-2"><GamingInput label="Görsel URL" value={form.imageUrl} placeholder="/images/product.png" onChange={e => set("imageUrl", e.target.value)} /></div>
            <div className="col-span-2"><GamingTextarea label="Açıklama" value={form.description} onChange={e => set("description", e.target.value)} /></div>
          </div>
          <div className="border border-white/6 p-3 space-y-2" style={{ clipPath: clip(8) }}>
            <div className="text-[8px] font-mono text-white/25 uppercase tracking-widest mb-2">/// ETİKETLER</div>
            <div className="flex gap-6 flex-wrap">
              <Toggle value={form.featured} onChange={v => set("featured", v)} label="Öne Çıkan" />
              <Toggle value={form.newArrival} onChange={v => set("newArrival", v)} label="Yeni Ürün" />
              <Toggle value={form.isReadySystem} onChange={v => set("isReadySystem", v)} label="Hazır Sistem" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Btn type="submit" disabled={loading}><Save className="h-3 w-3 inline mr-1" />{loading ? "Kaydediliyor..." : product ? "Güncelle" : "Oluştur"}</Btn>
            <Btn variant="ghost" onClick={onClose}>İptal</Btn>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function CategoryModal({ category, onClose, onSaved }: { category: any | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: category?.name ?? "", slug: category?.slug ?? "", description: category?.description ?? "", imageUrl: category?.imageUrl ?? "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const createCategory = useCreateCategory();
  const autoSlug = (n: string) => n.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      if (category) {
        const r = await fetch(`${BASE}/api/admin/categories/${category.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, slug: form.slug || autoSlug(form.name) }) });
        if (!r.ok) { const d = await r.json(); throw new Error(d.error); }
        toast({ title: "✓ Kategori güncellendi" });
      } else {
        await new Promise<void>((res, rej) => createCategory.mutate({ data: { ...form, slug: form.slug || autoSlug(form.name) } }, { onSuccess: () => res(), onError: rej }));
        toast({ title: "✓ Kategori oluşturuldu" });
      }
      onSaved(); onClose();
    } catch (err: any) { toast({ title: "Hata", description: err?.message, variant: "destructive" }); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-3"><LayoutGrid className="h-4 w-4 text-primary" /><h3 className="font-mono font-black text-base">{category ? "KATEGORİ DÜZENLE" : "YENİ KATEGORİ"}</h3></div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          <GamingInput label="Kategori Adı *" value={form.name} required onChange={e => { const v = e.target.value; setForm(f => ({ ...f, name: v, slug: category ? f.slug : autoSlug(v) })); }} />
          <GamingInput label="Slug *" value={form.slug} required onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
          <GamingTextarea label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <GamingInput label="Görsel URL" value={form.imageUrl ?? ""} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Btn type="submit" disabled={loading}><Save className="h-3 w-3 inline mr-1" />{loading ? "..." : category ? "Güncelle" : "Oluştur"}</Btn>
            <Btn variant="ghost" onClick={onClose}>İptal</Btn>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80" onClick={onCancel} />
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-sm border border-red-500/40 bg-[#080808] p-6 space-y-4" style={{ clipPath: clip(12) }}>
        <div className="flex items-center gap-3"><AlertTriangle className="h-5 w-5 text-red-400 shrink-0" /><p className="text-sm text-white/70 font-mono">{message}</p></div>
        <div className="flex gap-3"><Btn variant="danger" onClick={onConfirm}>Onayla</Btn><Btn variant="ghost" onClick={onCancel}>İptal</Btn></div>
      </motion.div>
    </div>
  );
}

function CouponModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ code: "", discount: "", type: "percent", description: "", maxUsage: "100" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      await api("coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, discount: Number(form.discount), maxUsage: Number(form.maxUsage) }) });
      toast({ title: "✓ Kupon oluşturuldu" }); onSaved(); onClose();
    } catch (err: any) { toast({ title: "Hata", description: err.message, variant: "destructive" }); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
          <div className="flex items-center gap-3"><Ticket className="h-4 w-4 text-primary" /><h3 className="font-mono font-black text-base">YENİ KUPON EKLE</h3></div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          <GamingInput label="Kupon Kodu *" value={form.code} required onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="TEKDEN20" />
          <div className="grid grid-cols-2 gap-3">
            <GamingInput label="İndirim Değeri *" type="number" step="0.01" value={form.discount} required onChange={e => setForm(f => ({ ...f, discount: e.target.value }))} />
            <GamingSelect label="Tür" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="percent">Yüzde (%)</option><option value="fixed">Sabit (₺)</option>
            </GamingSelect>
          </div>
          <GamingInput label="Açıklama" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <GamingInput label="Maksimum Kullanım" type="number" value={form.maxUsage} onChange={e => setForm(f => ({ ...f, maxUsage: e.target.value }))} />
          <div className="flex gap-3 pt-2"><Btn type="submit" disabled={loading}><Save className="h-3 w-3 inline mr-1" />{loading ? "..." : "Oluştur"}</Btn><Btn variant="ghost" onClick={onClose}>İptal</Btn></div>
        </form>
      </motion.div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────────
const PIE_COLORS = ["#00ff41", "#ff3d3d", "#f59e0b", "#3b82f6", "#a78bfa", "#ec4899", "#06b6d4", "#84cc16"];

const NAV_GROUPS = [
  { group: "Yönetim", items: [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "analytics", label: "Analitik", icon: BarChart3 },
    { id: "orders", label: "Siparişler", icon: ShoppingBag },
  ]},
  { group: "Katalog", items: [
    { id: "products", label: "Ürünler", icon: Package },
    { id: "categories", label: "Kategoriler", icon: LayoutGrid },
    { id: "coupons", label: "Kuponlar", icon: Ticket },
    { id: "stock", label: "Stok Yönetimi", icon: Boxes },
  ]},
  { group: "Satış & CRM", items: [
    { id: "customers", label: "Müşteriler", icon: Users },
    { id: "quotes", label: "PC Teklif", icon: Tag },
    { id: "cargo", label: "Kargo", icon: Truck },
  ]},
  { group: "Sistem", items: [
    { id: "security", label: "Güvenlik", icon: Shield },
    { id: "system", label: "Sistem", icon: Database },
  ]},
];

// ── Main Admin Panel ──────────────────────────────────────────────────────────
function AdminPanel() {
  const { data: health } = useHealthCheck();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteProduct = useDeleteProduct();

  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [adminProducts, setAdminProducts] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [analyticsRange, setAnalyticsRange] = useState<"daily" | "weekly">("daily");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const [productModal, setProductModal] = useState<any>(undefined);
  const [catModal, setCatModal] = useState<any>(undefined);
  const [couponModal, setCouponModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ type: "product" | "category"; id: number; name: string } | null>(null);
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [stockEdits, setStockEdits] = useState<Record<number, string>>({});
  const [priceEdits, setPriceEdits] = useState<Record<number, string>>({});
  const [orderDetail, setOrderDetail] = useState<any>(null);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [bulkPriceModal, setBulkPriceModal] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notifUnread, setNotifUnread] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Güvenlik tab state
  const [loginLogs] = useState([
    { time: "Bugün 14:32", ip: "212.154.xxx.xx", device: "Chrome / Windows", status: "success" },
    { time: "Bugün 09:15", ip: "212.154.xxx.xx", device: "Chrome / Windows", status: "success" },
    { time: "Dün 23:48", ip: "176.88.xxx.xx", device: "Firefox / MacOS", status: "success" },
    { time: "Dün 16:05", ip: "95.70.xxx.xx", device: "Bilinmeyen", status: "failed" },
    { time: "3 gün önce", ip: "212.154.xxx.xx", device: "Chrome / Windows", status: "success" },
  ]);

  const { data: categories, refetch: refetchCategories } = useListCategories();

  const loadStats = useCallback(async () => { setStatsLoading(true); try { setStats(await api("stats")); } finally { setStatsLoading(false); } }, []);
  const loadAnalytics = useCallback(async () => { setAnalyticsLoading(true); try { setAnalytics(await api("analytics")); } finally { setAnalyticsLoading(false); } }, []);
  const loadOrders = useCallback(async () => {
    const params = new URLSearchParams();
    if (orderStatusFilter !== "all") params.set("status", orderStatusFilter);
    if (orderSearch) params.set("search", orderSearch);
    try { setOrders(await api(`orders?${params}`)); } catch {}
  }, [orderStatusFilter, orderSearch]);
  const loadCoupons = useCallback(async () => { try { setCoupons(await api("coupons")); } catch {} }, []);
  const loadNotifications = useCallback(async () => { try { const d = await api("notifications"); setNotifications(d.notifications ?? []); setNotifUnread(d.unread ?? 0); } catch {} }, []);
  const openOrderDetail = async (id: string) => { setOrderDetailLoading(true); setOrderDetail({}); try { const d = await api(`orders/${id}`); setOrderDetail(d); } catch { setOrderDetail(null); } finally { setOrderDetailLoading(false); } };
  const handleExport = (type: "products" | "orders" | "customers") => { const token = getAdminToken() ?? ""; window.open(`${BASE}/api/admin/export/${type}?token=${encodeURIComponent(token)}`, "_blank"); };
  const handleBulkPriceApply = async (filter: string, filterValue: string, operation: string, value: string) => { try { const d = await api("products/bulk-price", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ filter, filterValue, operation, value }) }); toast({ title: `✓ ${d.message}` }); setBulkPriceModal(false); loadProducts(); loadStats(); } catch (err: any) { toast({ title: "Hata", description: err?.message, variant: "destructive" }); } };
  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (catFilter) params.set("categoryId", catFilter);
    if (brandFilter) params.set("brand", brandFilter);
    try { setAdminProducts(await api(`products?${params}`)); } finally { setProductsLoading(false); }
  }, [search, catFilter, brandFilter]);

  useEffect(() => { loadStats(); loadNotifications(); }, [loadStats, loadNotifications]);
  useEffect(() => { if (tab === "analytics") loadAnalytics(); }, [tab, loadAnalytics]);
  useEffect(() => { if (tab === "orders") loadOrders(); }, [tab, loadOrders, orderStatusFilter, orderSearch]);
  useEffect(() => { if (tab === "coupons") loadCoupons(); }, [tab, loadCoupons]);
  useEffect(() => { if (tab === "products" || tab === "stock") loadProducts(); }, [tab, loadProducts]);
  useEffect(() => { function handleClick(e: MouseEvent) { if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false); } document.addEventListener("mousedown", handleClick); return () => document.removeEventListener("mousedown", handleClick); }, []);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({} as any) });
    queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
    loadStats(); loadProducts();
  };

  const handleDeleteProduct = async (id: number) => deleteProduct.mutate({ id }, { onSuccess: () => { toast({ title: "✓ Ürün silindi" }); invalidateAll(); }, onError: () => toast({ title: "Hata", variant: "destructive" }) });
  const handleBulkDelete = async () => {
    for (const id of selectedIds) await new Promise<void>((res, rej) => deleteProduct.mutate({ id }, { onSuccess: () => res(), onError: rej }));
    toast({ title: `✓ ${selectedIds.size} ürün silindi` }); setSelectedIds(new Set()); invalidateAll();
  };
  const handleDeleteCategory = async (id: number) => {
    const r = await fetch(`${BASE}/api/admin/categories/${id}`, { method: "DELETE" });
    if (r.ok) { toast({ title: "✓ Kategori silindi" }); refetchCategories(); loadStats(); }
    else { const d = await r.json(); toast({ title: "Silinemedi", description: d.error, variant: "destructive" }); }
  };
  const handleStockSave = async (id: number) => {
    const val = parseInt(stockEdits[id] ?? "0"); if (isNaN(val)) return;
    await api(`products/${id}/stock`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stock: val }) });
    toast({ title: `✓ Stok → ${val}` }); setStockEdits(e => { const n = { ...e }; delete n[id]; return n; }); loadProducts(); loadStats();
  };
  const handlePriceSave = async (id: number) => {
    const val = parseFloat(priceEdits[id] ?? "0"); if (isNaN(val) || val <= 0) return;
    await api(`products/${id}/price`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ price: val }) });
    toast({ title: `✓ Fiyat → ${fmt(val)} ₺` }); setPriceEdits(e => { const n = { ...e }; delete n[id]; return n; }); loadProducts(); loadStats();
  };
  const handleToggleFeatured = async (p: any) => { await api(`products/${p.id}/featured`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !p.featured }) }); loadProducts(); loadStats(); };
  const handleToggleNewArrival = async (p: any) => { await api(`products/${p.id}/newArrival`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ newArrival: !p.newArrival }) }); loadProducts(); loadStats(); };
  const handleOrderStatus = async (id: string, status: string) => { try { await api(`orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) }); loadOrders(); loadStats(); } catch {} };
  const handleToggleCoupon = async (code: string) => { try { await api(`coupons/${code}/toggle`, { method: "PATCH" }); loadCoupons(); } catch {} };
  const handleDeleteCoupon = async (code: string) => { try { await api(`coupons/${code}`, { method: "DELETE" }); toast({ title: "✓ Kupon silindi" }); loadCoupons(); } catch {} };

  const isOnline = health?.status === "ok";
  const brands = Array.from(new Set(adminProducts.map(p => p.brand))).sort();
  const toggleSelect = (id: number) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelectedIds(selectedIds.size === adminProducts.length ? new Set() : new Set(adminProducts.map(p => p.id)));

  const handleLogout = () => { clearAdminToken(); window.location.reload(); };

  return (
    <div className="flex min-h-screen bg-[#050505] text-white font-mono">
      {/* Sidebar */}
      <div className="w-52 shrink-0 border-r border-white/6 bg-[#070707] flex flex-col">
        <div className="px-4 py-4 border-b border-white/6">
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <span className="font-black text-sm text-primary tracking-widest">ADMİN</span>
            </div>
            {/* Notification bell */}
            <div ref={notifRef} className="relative">
              <button onClick={() => setNotifOpen(v => !v)} className="relative p-1.5 text-white/30 hover:text-white transition-colors">
                <Bell className="h-4 w-4" />
                {notifUnread > 0 && <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full text-[7px] font-black flex items-center justify-center text-black" style={{ background: "#ef4444", boxShadow: "0 0 6px rgba(239,68,68,0.8)" }}>{notifUnread}</span>}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity: 0, scale: 0.95, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }} transition={{ duration: 0.1 }}
                    className="absolute top-full right-0 mt-1 w-72 z-50 border border-white/10 bg-[#0d0d0d] overflow-hidden"
                    style={{ clipPath: "polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))", boxShadow: "0 16px 48px rgba(0,0,0,0.9)" }}>
                    <div className="h-[1px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
                    <div className="px-3 py-2 border-b border-white/6 flex items-center justify-between">
                      <span className="text-[8px] font-mono font-black text-white/30 uppercase tracking-widest">BİLDİRİMLER</span>
                      <button onClick={() => { loadNotifications(); }} className="text-white/20 hover:text-primary"><RefreshCw className="h-2.5 w-2.5" /></button>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="px-3 py-6 text-center text-[10px] text-white/20 font-mono">Bildirim yok</div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.map((n, i) => (
                          <button key={i} onClick={() => { if (n.tab) setTab(n.tab); setNotifOpen(false); }}
                            className="w-full flex items-start gap-2.5 px-3 py-2.5 hover:bg-white/3 border-b border-white/4 last:border-0 text-left transition-colors">
                            <span className="text-base shrink-0 mt-0.5">{n.icon}</span>
                            <div>
                              <div className="text-[9px] font-mono font-black" style={{ color: n.type === "error" ? "#ef4444" : n.type === "warning" ? "#f59e0b" : n.type === "info" ? "#3b82f6" : "rgba(255,255,255,0.7)" }}>{n.title}</div>
                              <div className="text-[8px] text-white/30 font-mono mt-0.5">{n.message}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="text-[7px] text-white/20 uppercase tracking-widest">TEKDEN GAMING PANEL</div>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: isOnline ? "#00ff41" : "#ef4444", boxShadow: isOnline ? "0 0 6px #00ff41" : "none" }} />
            <span className="text-[8px] text-white/30">{isOnline ? "Çevrimiçi" : "Çevrimdışı"}</span>
          </div>
        </div>

        <nav className="flex-1 py-2 overflow-y-auto">
          {NAV_GROUPS.map(group => (
            <div key={group.group} className="mb-3">
              <div className="px-4 py-1 text-[7px] text-white/15 uppercase tracking-[0.3em]">{group.group}</div>
              {group.items.map(item => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button key={item.id} onClick={() => setTab(item.id)}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-left transition-all relative"
                    style={{ background: active ? "rgba(0,255,65,0.06)" : "transparent", borderLeft: active ? "2px solid #00ff41" : "2px solid transparent" }}>
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                    <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: active ? "#00ff41" : "rgba(255,255,255,0.35)" }}>{item.label}</span>
                    {item.id === "orders" && (stats?.orders?.pending ?? 0) > 0 && <span className="ml-auto text-[8px] px-1 py-0.5 bg-amber-400/20 text-amber-400 border border-amber-400/30">{stats.orders.pending}</span>}
                    {item.id === "stock" && (stats?.products?.lowStockCount ?? 0) > 0 && <span className="ml-auto text-[8px] px-1 py-0.5 bg-red-400/20 text-red-400 border border-red-400/30">{stats.products.lowStockCount}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/6 space-y-1.5">
          {stats && (
            <>
              <div className="flex justify-between text-[9px]"><span className="text-white/25">Ürünler</span><span className="text-primary">{stats.products.total}</span></div>
              <div className="flex justify-between text-[9px]"><span className="text-white/25">Gelir</span><span className="text-emerald-400">{fmtK(stats.orders?.totalRevenue ?? 0)} ₺</span></div>
            </>
          )}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-2 py-1.5 mt-1 text-[9px] text-red-400/60 hover:text-red-400 hover:bg-red-400/5 transition-all" style={{ clipPath: clip(4) }}>
            <LogOut className="h-3 w-3" /> Çıkış Yap
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.12 }} className="p-6 min-h-screen">

            {/* ═══ DASHBOARD ═══ */}
            {tab === "dashboard" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// KONTROL MERKEZİ</div><h1 className="font-black text-2xl tracking-wider mt-0.5">DASHBOARD</h1></div>
                  <button onClick={loadStats} className="flex items-center gap-1.5 text-[9px] text-white/30 hover:text-primary transition-colors"><RefreshCw className="h-3 w-3" /> Yenile</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <StatCard icon={Package} label="Toplam Ürün" value={stats?.products?.total ?? "—"} sub={`${stats?.products?.brandCount ?? 0} marka`} trend="up" trendVal="+3 bu hafta" />
                  <StatCard icon={DollarSign} label="Stok Değeri" value={stats ? fmtK(stats.products.stockValue) + " ₺" : "—"} sub={`Ort. ${fmt(Math.round(stats?.products?.avgPrice ?? 0))} ₺`} color="#f59e0b" trend="up" trendVal="+12.4%" />
                  <StatCard icon={ShoppingBag} label="Toplam Gelir" value={stats ? fmtK(stats.orders?.totalRevenue ?? 0) + " ₺" : "—"} sub={`${stats?.orders?.total ?? 0} sipariş`} color="#3b82f6" trend="up" trendVal="+8.7%" />
                  <StatCard icon={ShoppingCart} label="Aktif Sepet" value={stats?.cart?.totalSessions ?? "—"} sub={`${stats?.cart?.totalCartItems ?? 0} ürün`} color="#a78bfa" />
                  <StatCard icon={AlertTriangle} label="Düşük Stok" value={stats?.products?.lowStockCount ?? "—"} sub={`${stats?.products?.outOfStockCount ?? 0} tükendi`} color="#ef4444" />
                  <StatCard icon={Zap} label="Öne Çıkan" value={stats?.products?.featuredCount ?? "—"} sub="Vitrin ürünü" color="#f59e0b" />
                  <StatCard icon={Activity} label="Yeni Ürün" value={stats?.products?.newArrivalCount ?? "—"} sub="Yeni gelenler" />
                  <StatCard icon={Users} label="Ort. Rating" value={stats ? (Math.round(stats.products.avgRating * 10) / 10).toFixed(1) + " ★" : "—"} sub={`${stats?.categories?.total ?? 0} kategori`} color="#ec4899" />
                </div>
                {stats?.orders && (
                  <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest mb-3">/// SİPARİŞ DURUMU</div>
                    <div className="grid grid-cols-5 gap-3">
                      {Object.entries(ORDER_STATUS_MAP).map(([key, { label, color, icon: Icon }]) => (
                        <div key={key} className="text-center p-3 border border-white/6" style={{ clipPath: clip(8) }}>
                          <Icon className="h-4 w-4 mx-auto mb-1" style={{ color }} />
                          <div className="font-black text-xl" style={{ color }}>{(stats.orders as any)[key] ?? 0}</div>
                          <div className="text-[8px] text-white/30 uppercase">{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest mb-3">/// EN POPÜLER ÜRÜNLER</div>
                    {(stats?.topProducts ?? []).map((p: any, i: number) => (
                      <div key={p.id} className="flex items-center gap-2 py-1.5 border-b border-white/4 last:border-0">
                        <div className="text-[9px] text-white/20 w-4">{i + 1}</div>
                        <img src={p.imageUrl} className="h-7 w-7 object-contain opacity-80" />
                        <div className="flex-1 min-w-0"><div className="text-[10px] text-white/70 truncate">{p.name}</div><div className="text-[8px] text-white/25">{p.brand}</div></div>
                        <div className="text-[9px] text-primary">{fmt(p.price)} ₺</div>
                      </div>
                    ))}
                  </div>
                  <div className="border border-red-500/20 p-4" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-red-400/60 uppercase tracking-widest mb-3">/// KRİTİK STOK UYARISI</div>
                    {(stats?.lowStockProducts ?? []).length === 0 && <div className="text-[10px] text-white/20 text-center py-4">Kritik stok yok</div>}
                    {(stats?.lowStockProducts ?? []).map((p: any) => (
                      <div key={p.id} className="flex items-center gap-2 py-1.5 border-b border-white/4 last:border-0">
                        <div className={`text-[10px] font-black px-1.5 py-0.5 ${p.stock === 0 ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"}`} style={{ clipPath: clip(3) }}>{p.stock === 0 ? "TÜKENDİ" : `${p.stock} adet`}</div>
                        <div className="flex-1 min-w-0"><div className="text-[10px] text-white/70 truncate">{p.name}</div><div className="text-[8px] text-white/25">{p.brand}</div></div>
                        <button onClick={() => setTab("stock")} className="text-[8px] text-primary/50 hover:text-primary">Güncelle →</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
                  <div className="text-[8px] text-white/30 uppercase tracking-widest mb-3">/// KATEGORİ DAĞILIMI</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {(stats?.categoryBreakdown ?? []).map((c: any, i: number) => (
                      <div key={c.id} className="p-3 border border-white/6" style={{ clipPath: clip(6) }}>
                        <div className="text-[10px] text-white/60 font-black truncate">{c.name}</div>
                        <div className="font-black text-lg text-white mt-1">{c.productCount}</div>
                        <div className="text-[8px] text-white/25">ürün · ort. {fmt(Math.round(c.avgPrice))} ₺</div>
                        <div className="mt-2 h-0.5 bg-white/5"><div className="h-full transition-all duration-700" style={{ width: `${Math.min(100, (c.productCount / (stats?.products?.total ?? 1)) * 100)}%`, background: PIE_COLORS[i % PIE_COLORS.length] }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ ANALİTİK ═══ */}
            {tab === "analytics" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// VERİ ANALİZİ</div><h1 className="font-black text-2xl tracking-wider">ANALİTİK</h1></div>
                  <div className="flex gap-2">
                    {(["daily", "weekly"] as const).map(r => (
                      <button key={r} onClick={() => setAnalyticsRange(r)} className="px-3 py-1 text-[9px] font-black uppercase tracking-widest transition-all" style={{ clipPath: clip(4), background: analyticsRange === r ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${analyticsRange === r ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)"}`, color: analyticsRange === r ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
                        {r === "daily" ? "Günlük" : "Haftalık"}
                      </button>
                    ))}
                    <button onClick={loadAnalytics} className="text-[9px] text-white/30 hover:text-primary transition-colors"><RefreshCw className="h-3 w-3" /></button>
                  </div>
                </div>
                {analyticsLoading ? <div className="text-center py-16 text-white/20">Yükleniyor...</div> : analytics && (
                  <>
                    <div className="grid grid-cols-4 gap-3">
                      <StatCard icon={DollarSign} label="30 Günlük Gelir" value={`${fmtK(analytics.summary.totalRevenue30d)} ₺`} sub="son 30 gün" trend="up" trendVal={`+${analytics.summary.revenueGrowth}%`} />
                      <StatCard icon={ShoppingBag} label="Toplam Sipariş" value={analytics.summary.totalOrders30d} sub="son 30 gün" color="#3b82f6" />
                      <StatCard icon={DollarSign} label="Ort. Sipariş" value={`${fmt(analytics.summary.avgOrderValue)} ₺`} color="#f59e0b" />
                      <StatCard icon={Activity} label="Dönüşüm Oranı" value={`%${analytics.summary.conversionRate}`} color="#a78bfa" />
                    </div>
                    <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                      <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// GELİR GRAFİĞİ</div>
                      <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={analyticsRange === "daily" ? analytics.dailyRevenue : analytics.weeklyRevenue}>
                          <defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00ff41" stopOpacity={0.3} /><stop offset="95%" stopColor="#00ff41" stopOpacity={0} /></linearGradient></defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                          <XAxis dataKey={analyticsRange === "daily" ? "label" : "week"} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v => fmtK(v)} />
                          <Tooltip content={<ChartTooltip />} />
                          <Area type="monotone" dataKey="revenue" name="Gelir (₺)" stroke="#00ff41" strokeWidth={2} fill="url(#revGrad)" dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                        <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// SİPARİŞ SAYISI</div>
                        <ResponsiveContainer width="100%" height={180}>
                          <BarChart data={analyticsRange === "daily" ? analytics.dailyRevenue.slice(-14) : analytics.weeklyRevenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey={analyticsRange === "daily" ? "label" : "week"} tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9 }} axisLine={false} tickLine={false} />
                            <Tooltip content={<ChartTooltip />} />
                            <Bar dataKey="orders" name="Sipariş" fill="rgba(59,130,246,0.7)" radius={[2, 2, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                        <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// KATEGORİ STOK DEĞERİ</div>
                        <ResponsiveContainer width="100%" height={150}>
                          <PieChart><Pie data={analytics.categoryRevenue.slice(0, 6)} dataKey="stockValue" nameKey="name" cx="50%" cy="50%" outerRadius={65} paddingAngle={2}>
                            {analytics.categoryRevenue.slice(0, 6).map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                          </Pie><Tooltip content={<ChartTooltip />} /></PieChart>
                        </ResponsiveContainer>
                        <div className="grid grid-cols-2 gap-1 mt-2">{analytics.categoryRevenue.slice(0, 6).map((c: any, i: number) => (<div key={c.name} className="flex items-center gap-1.5 text-[8px]"><div className="w-2 h-2 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} /><span className="text-white/40 truncate">{c.name}</span></div>))}</div>
                      </div>
                    </div>
                    <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                      <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// MARKA PERFORMANSI</div>
                      <table className="w-full text-[10px]">
                        <thead><tr className="border-b border-white/6">{["Marka", "Ürün", "Ort. Fiyat", "Stok", "Rating", "Stok Değeri"].map(h => <th key={h} className="text-left py-2 pr-4 text-white/25 font-black uppercase tracking-widest text-[8px]">{h}</th>)}</tr></thead>
                        <tbody>{analytics.brandStats.map((b: any, i: number) => (
                          <tr key={b.brand} className="border-b border-white/4 hover:bg-white/2">
                            <td className="py-2 pr-4"><div className="flex items-center gap-2"><div className="w-1.5 h-4 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} /><span className="font-black text-white/80">{b.brand}</span></div></td>
                            <td className="py-2 pr-4 text-white/50">{b.productCount}</td>
                            <td className="py-2 pr-4 text-white/50">{fmt(b.avgPrice)} ₺</td>
                            <td className="py-2 pr-4 text-white/50">{b.totalStock}</td>
                            <td className="py-2 pr-4 text-amber-400">★ {b.avgRating}</td>
                            <td className="py-2 pr-4 text-primary font-black">{fmtK(b.estimatedRevenue)} ₺</td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ═══ SİPARİŞLER ═══ */}
            {tab === "orders" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// SATIŞ YÖNETİMİ</div><h1 className="font-black text-2xl tracking-wider">SİPARİŞLER</h1></div>
                  <div className="flex items-center gap-2">
                    <Btn variant="ghost" size="sm" onClick={() => handleExport("orders")}><FileDown className="h-3 w-3 inline mr-1" />CSV</Btn>
                    <div className="text-[9px] text-white/30">{orders.length} sipariş</div>
                  </div>
                </div>
                <div className="flex gap-3 flex-wrap">
                  <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" />
                    <input value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="Sipariş ID, müşteri..." className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white/4 border border-white/8 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/30 transition-colors" style={{ clipPath: clip(6) }} />
                  </div>
                  <div className="flex gap-1.5">
                    {["all", "pending", "processing", "shipped", "delivered", "cancelled"].map(s => {
                      const map = ORDER_STATUS_MAP[s as keyof typeof ORDER_STATUS_MAP];
                      return <button key={s} onClick={() => setOrderStatusFilter(s)} className="px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest transition-all" style={{ clipPath: clip(4), background: orderStatusFilter === s ? `${map?.color ?? "#00ff41"}18` : "rgba(255,255,255,0.04)", border: `1px solid ${orderStatusFilter === s ? (map?.color ?? "#00ff41") + "40" : "rgba(255,255,255,0.08)"}`, color: orderStatusFilter === s ? (map?.color ?? "#00ff41") : "rgba(255,255,255,0.3)" }}>{s === "all" ? "Tümü" : map?.label}</button>;
                    })}
                  </div>
                </div>
                <div className="border border-white/6" style={{ clipPath: clip(10) }}>
                  <table className="w-full text-[10px] font-mono">
                    <thead><tr className="border-b border-white/6 bg-white/2">{["Sipariş ID", "Müşteri", "Şehir", "Ürün", "Tutar", "Ödeme", "Durum", "İşlem"].map(h => <th key={h} className="text-left px-4 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}</tr></thead>
                    <tbody>
                      {orders.map(o => { const st = ORDER_STATUS_MAP[o.status]; return (
                        <tr key={o.id} className="border-b border-white/4 hover:bg-white/2 transition-colors group">
                          <td className="px-4 py-3 font-black text-primary/80 cursor-pointer hover:text-primary" onClick={() => openOrderDetail(o.id)}>{o.id}</td>
                          <td className="px-4 py-3 cursor-pointer" onClick={() => openOrderDetail(o.id)}><div className="text-white/70 font-black group-hover:text-white transition-colors">{o.customerName}</div><div className="text-white/25 text-[8px]">{o.customerEmail}</div></td>
                          <td className="px-4 py-3 text-white/40">{o.city}</td>
                          <td className="px-4 py-3 text-white/40">{o.items} ürün</td>
                          <td className="px-4 py-3 font-black text-white/80">{fmt(o.total)} ₺</td>
                          <td className="px-4 py-3 text-white/40">{o.paymentMethod}</td>
                          <td className="px-4 py-3">{st && <span className="flex items-center gap-1 w-fit px-1.5 py-0.5 text-[8px] font-black uppercase" style={{ clipPath: clip(4), background: `${st.color}15`, border: `1px solid ${st.color}35`, color: st.color }}><st.icon className="h-2.5 w-2.5" />{st.label}</span>}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <button onClick={() => openOrderDetail(o.id)} className="p-1 text-white/20 hover:text-primary transition-colors" title="Detay"><ChevronRight className="h-3.5 w-3.5" /></button>
                              <select value={o.status} onChange={e => handleOrderStatus(o.id, e.target.value)} className="text-[9px] bg-white/4 border border-white/10 text-white/50 outline-none px-2 py-1 focus:border-primary/30" style={{ clipPath: clip(4) }}>{Object.entries(ORDER_STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
                            </div>
                          </td>
                        </tr>
                      ); })}
                    </tbody>
                  </table>
                  {orders.length === 0 && <div className="text-center py-12 text-white/20 text-sm">Sipariş bulunamadı</div>}
                </div>
              </div>
            )}

            {/* ═══ ÜRÜNLER ═══ */}
            {tab === "products" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ÜRÜN YÖNETİMİ</div><h1 className="font-black text-2xl tracking-wider">ÜRÜNLER</h1></div>
                  <div className="flex gap-2 items-center flex-wrap">
                    {selectedIds.size > 0 && <Btn variant="danger" onClick={() => setConfirmBulk(true)}><Trash2 className="h-3 w-3 inline mr-1" />{selectedIds.size} Sil</Btn>}
                    <Btn variant="warning" onClick={() => setBulkPriceModal(true)}><Layers className="h-3 w-3 inline mr-1" />Toplu Fiyat</Btn>
                    <Btn variant="ghost" onClick={() => handleExport("products")}><FileDown className="h-3 w-3 inline mr-1" />CSV</Btn>
                    <Btn onClick={() => setProductModal(null)}><Plus className="h-3 w-3 inline mr-1" />Ürün Ekle</Btn>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <div className="relative flex-1 min-w-40"><Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ürün ara..." className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white/4 border border-white/8 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/30 transition-colors" style={{ clipPath: clip(6) }} /></div>
                  <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="text-xs font-mono bg-white/4 border border-white/8 text-white/50 outline-none px-3 py-2 focus:border-primary/30 transition-colors" style={{ clipPath: clip(6) }}><option value="">Tüm Kategoriler</option>{(categories?.categories ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                  <select value={brandFilter} onChange={e => setBrandFilter(e.target.value)} className="text-xs font-mono bg-white/4 border border-white/8 text-white/50 outline-none px-3 py-2 focus:border-primary/30 transition-colors" style={{ clipPath: clip(6) }}><option value="">Tüm Markalar</option>{brands.map(b => <option key={b} value={b}>{b}</option>)}</select>
                  <div className="text-[9px] text-white/25 self-center font-mono">{adminProducts.length} ürün</div>
                </div>
                <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
                  <table className="w-full text-[10px] font-mono">
                    <thead><tr className="border-b border-white/6 bg-white/2">
                      <th className="px-3 py-3 text-left"><button onClick={toggleAll} className="text-white/30 hover:text-white">{selectedIds.size === adminProducts.length && adminProducts.length > 0 ? <CheckSquare className="h-3.5 w-3.5 text-primary" /> : <Square className="h-3.5 w-3.5" />}</button></th>
                      {["Ürün", "Kategori", "Marka", "Fiyat", "Stok", "Durum", "İşlem"].map(h => <th key={h} className="text-left px-3 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}
                    </tr></thead>
                    <tbody>
                      {productsLoading ? <tr><td colSpan={8} className="text-center py-12 text-white/20">Yükleniyor...</td></tr> :
                      adminProducts.map(p => (
                        <tr key={p.id} className="border-b border-white/4 hover:bg-white/2 transition-colors group">
                          <td className="px-3 py-2.5"><button onClick={() => toggleSelect(p.id)} className="text-white/30 hover:text-white">{selectedIds.has(p.id) ? <CheckSquare className="h-3.5 w-3.5 text-primary" /> : <Square className="h-3.5 w-3.5" />}</button></td>
                          <td className="px-3 py-2.5"><div className="flex items-center gap-2"><img src={p.imageUrl} className="h-8 w-8 object-contain opacity-70 shrink-0" /><div><div className="text-white/75 font-black leading-tight max-w-[160px] truncate">{p.name}</div><div className="text-[8px] text-white/25">ID:{p.id}</div></div></div></td>
                          <td className="px-3 py-2.5 text-white/35">{p.categoryName ?? "—"}</td>
                          <td className="px-3 py-2.5 text-white/35">{p.brand}</td>
                          <td className="px-3 py-2.5">
                            {priceEdits[p.id] !== undefined ? (
                              <div className="flex items-center gap-1"><input type="number" value={priceEdits[p.id]} onChange={e => setPriceEdits(ev => ({ ...ev, [p.id]: e.target.value }))} onKeyDown={e => { if (e.key === "Enter") handlePriceSave(p.id); if (e.key === "Escape") setPriceEdits(ev => { const n = { ...ev }; delete n[p.id]; return n; }) }} className="w-20 px-1.5 py-0.5 text-[10px] bg-[#0a0a0a] border border-primary/40 text-primary outline-none" style={{ clipPath: clip(3) }} autoFocus /><button onClick={() => handlePriceSave(p.id)}><Check className="h-3 w-3 text-primary" /></button><button onClick={() => setPriceEdits(ev => { const n = { ...ev }; delete n[p.id]; return n; })}><X className="h-3 w-3 text-white/30" /></button></div>
                            ) : <button onClick={() => setPriceEdits(ev => ({ ...ev, [p.id]: String(p.price) }))} className="text-primary font-black hover:underline">{fmt(p.price)} ₺</button>}
                          </td>
                          <td className="px-3 py-2.5 font-black" style={{ color: p.stock === 0 ? "#ef4444" : p.stock <= 5 ? "#f59e0b" : "rgba(255,255,255,0.6)" }}>{p.stock}</td>
                          <td className="px-3 py-2.5"><div className="flex gap-1 flex-wrap">{p.featured && <Badge color="#f59e0b">Öne Çıkan</Badge>}{p.newArrival && <Badge>Yeni</Badge>}{p.isReadySystem && <Badge color="#3b82f6">Hazır PC</Badge>}</div></td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleToggleFeatured(p)} className={`p-1 transition-colors ${p.featured ? "text-amber-400" : "text-white/20 hover:text-amber-400"}`}><Star className="h-3 w-3" /></button>
                              <button onClick={() => handleToggleNewArrival(p)} className={`p-1 transition-colors ${p.newArrival ? "text-primary" : "text-white/20 hover:text-primary"}`}><Zap className="h-3 w-3" /></button>
                              <button onClick={() => setProductModal(p)} className="p-1 text-white/20 hover:text-blue-400 transition-colors"><Edit className="h-3 w-3" /></button>
                              <button onClick={() => setConfirmDelete({ type: "product", id: p.id, name: p.name })} className="p-1 text-white/20 hover:text-red-400 transition-colors"><Trash2 className="h-3 w-3" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ KATEGORİLER ═══ */}
            {tab === "categories" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// KATEGORİ YÖNETİMİ</div><h1 className="font-black text-2xl tracking-wider">KATEGORİLER</h1></div>
                  <Btn onClick={() => setCatModal(null)}><Plus className="h-3 w-3 inline mr-1" />Yeni Kategori</Btn>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {(categories?.categories ?? []).map((c: any) => {
                    const bd = stats?.categoryBreakdown?.find((b: any) => b.id === c.id);
                    return (
                      <div key={c.id} className="border border-white/6 p-4 group hover:border-white/12 transition-colors" style={{ clipPath: clip(10) }}>
                        <div className="flex items-start justify-between mb-2">
                          <div><div className="font-black text-white/80 text-sm">{c.name}</div><div className="text-[8px] text-white/25 font-mono">/{c.slug}</div></div>
                          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setCatModal(c)} className="p-1 text-white/20 hover:text-blue-400"><Edit className="h-3 w-3" /></button>
                            <button onClick={() => setConfirmDelete({ type: "category", id: c.id, name: c.name })} className="p-1 text-white/20 hover:text-red-400"><Trash2 className="h-3 w-3" /></button>
                          </div>
                        </div>
                        {bd && <div className="grid grid-cols-2 gap-2 mt-3">
                          <div className="text-center p-2 bg-white/3" style={{ clipPath: clip(4) }}><div className="font-black text-primary text-sm">{bd.productCount}</div><div className="text-[7px] text-white/25 uppercase">Ürün</div></div>
                          <div className="text-center p-2 bg-white/3" style={{ clipPath: clip(4) }}><div className="font-black text-white/60 text-sm">{fmt(Math.round(bd.avgPrice))} ₺</div><div className="text-[7px] text-white/25 uppercase">Ort. Fiyat</div></div>
                        </div>}
                        {c.description && <div className="text-[9px] text-white/25 mt-2 line-clamp-2">{c.description}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ═══ KUPONLAR ═══ */}
            {tab === "coupons" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// İNDİRİM YÖNETİMİ</div><h1 className="font-black text-2xl tracking-wider">KUPONLAR</h1></div>
                  <Btn onClick={() => setCouponModal(true)}><Plus className="h-3 w-3 inline mr-1" />Yeni Kupon</Btn>
                </div>
                <div className="space-y-3">
                  {coupons.map(c => (
                    <div key={c.code} className="border p-4 flex items-center gap-4 transition-colors" style={{ clipPath: clip(10), borderColor: c.active ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.06)", background: c.active ? "rgba(0,255,65,0.02)" : "transparent" }}>
                      <div className="p-3 border border-white/8" style={{ clipPath: clip(6), background: c.active ? "rgba(0,255,65,0.08)" : "rgba(255,255,255,0.03)" }}><Ticket className="h-5 w-5" style={{ color: c.active ? "#00ff41" : "rgba(255,255,255,0.2)" }} /></div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-black text-white text-sm tracking-widest">{c.code}</span>
                          {!c.active && <Badge color="#ef4444">Pasif</Badge>}
                          <Badge color={c.type === "percent" ? "#a78bfa" : "#f59e0b"}>{c.type === "percent" ? <Percent className="h-2.5 w-2.5 inline mr-0.5" /> : <Hash className="h-2.5 w-2.5 inline mr-0.5" />}{c.type === "percent" ? `%${c.discount}` : `${fmt(c.discount)} ₺`}</Badge>
                        </div>
                        <div className="text-[10px] text-white/40 font-mono">{c.description}</div>
                      </div>
                      <div className="text-center px-4">
                        <div className="font-black text-lg text-white/70">{c.usageCount}</div>
                        <div className="text-[8px] text-white/25 font-mono">/ {c.maxUsage} kullanım</div>
                        <div className="mt-1 h-1 bg-white/6 rounded-full w-20"><div className="h-full rounded-full" style={{ width: `${Math.min(100, (c.usageCount / c.maxUsage) * 100)}%`, background: (c.usageCount / c.maxUsage) > 0.8 ? "#ef4444" : "#00ff41" }} /></div>
                      </div>
                      <div className="text-[8px] text-white/25 font-mono">{c.createdAt}</div>
                      <div className="flex gap-2">
                        <Btn variant={c.active ? "warning" : "primary"} size="sm" onClick={() => handleToggleCoupon(c.code)}>{c.active ? <ToggleLeft className="h-3 w-3" /> : <ToggleRight className="h-3 w-3" />}</Btn>
                        <Btn variant="danger" size="sm" onClick={() => handleDeleteCoupon(c.code)}><Trash2 className="h-3 w-3" /></Btn>
                      </div>
                    </div>
                  ))}
                  {coupons.length === 0 && <div className="text-center py-16 text-white/20 border border-white/6" style={{ clipPath: clip(10) }}>Henüz kupon eklenmedi</div>}
                </div>
              </div>
            )}

            {/* ═══ STOK ═══ */}
            {tab === "stock" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ENVANTER</div><h1 className="font-black text-2xl tracking-wider">STOK YÖNETİMİ</h1></div>
                  <button onClick={loadProducts} className="flex items-center gap-1.5 text-[9px] text-white/30 hover:text-primary transition-colors font-mono"><RefreshCw className="h-3 w-3" /> Yenile</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <StatCard icon={Boxes} label="Toplam Stok" value={fmt(stats?.products?.totalStock ?? 0)} sub="Tüm ürünler" />
                  <StatCard icon={AlertTriangle} label="Düşük Stok" value={stats?.products?.lowStockCount ?? 0} sub="5 veya altı" color="#f59e0b" />
                  <StatCard icon={Ban} label="Tükenen" value={stats?.products?.outOfStockCount ?? 0} sub="Stok = 0" color="#ef4444" />
                </div>
                <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
                  <table className="w-full text-[10px] font-mono">
                    <thead><tr className="border-b border-white/6 bg-white/2">{["Ürün", "Marka", "Kategori", "Mevcut Stok", "Yeni Stok", ""].map(h => <th key={h} className="text-left px-4 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}</tr></thead>
                    <tbody>
                      {adminProducts.sort((a, b) => a.stock - b.stock).map(p => (
                        <tr key={p.id} className={`border-b border-white/4 transition-colors ${p.stock === 0 ? "bg-red-500/3" : p.stock <= 5 ? "bg-amber-500/3" : "hover:bg-white/2"}`}>
                          <td className="px-4 py-2.5"><div className="flex items-center gap-2"><img src={p.imageUrl} className="h-7 w-7 object-contain opacity-60" /><span className="text-white/70 font-black truncate max-w-[180px]">{p.name}</span></div></td>
                          <td className="px-4 py-2.5 text-white/35">{p.brand}</td>
                          <td className="px-4 py-2.5 text-white/35">{p.categoryName ?? "—"}</td>
                          <td className="px-4 py-2.5"><span className={`font-black text-sm ${p.stock === 0 ? "text-red-400" : p.stock <= 5 ? "text-amber-400" : "text-white/60"}`}>{p.stock}{p.stock === 0 && <span className="ml-1.5 text-[8px] bg-red-500/20 text-red-400 px-1 py-0.5">TÜKENDİ</span>}{p.stock > 0 && p.stock <= 5 && <span className="ml-1.5 text-[8px] bg-amber-500/20 text-amber-400 px-1 py-0.5">KRİTİK</span>}</span></td>
                          <td className="px-4 py-2.5"><input type="number" min="0" value={stockEdits[p.id] ?? ""} onChange={e => setStockEdits(ev => ({ ...ev, [p.id]: e.target.value }))} onKeyDown={e => { if (e.key === "Enter") handleStockSave(p.id); }} placeholder={String(p.stock)} className="w-20 px-2 py-1 text-[10px] bg-[#0a0a0a] border border-white/10 text-white/70 outline-none focus:border-primary/50 transition-colors placeholder:text-white/15" style={{ clipPath: clip(4) }} /></td>
                          <td className="px-4 py-2.5">{stockEdits[p.id] !== undefined && <div className="flex gap-1.5"><Btn size="sm" onClick={() => handleStockSave(p.id)}><Check className="h-3 w-3" /></Btn><Btn size="sm" variant="ghost" onClick={() => setStockEdits(ev => { const n = { ...ev }; delete n[p.id]; return n; })}><X className="h-3 w-3" /></Btn></div>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ═══ MÜŞTERİLER ═══ */}
            {tab === "customers" && <CustomersTab toast={toast} />}

            {/* ═══ PC TEKLİF ═══ */}
            {tab === "quotes" && <QuoteBuilderTab toast={toast} />}

            {/* ═══ KARGO ═══ */}
            {tab === "cargo" && <CargoTab toast={toast} />}

            {/* ═══ GÜVENLİK ═══ */}
            {tab === "security" && (
              <div className="space-y-5">
                <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ERİŞİM KONTROLÜ</div><h1 className="font-black text-2xl tracking-wider">GÜVENLİK</h1></div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="border border-primary/20 p-5 col-span-2" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// GİRİŞ GEÇMİŞİ</div>
                    <div className="space-y-2">
                      {loginLogs.map((log, i) => (
                        <div key={i} className="flex items-center gap-4 py-2 border-b border-white/4 last:border-0 text-[10px] font-mono">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${log.status === "success" ? "bg-emerald-400" : "bg-red-400"}`} style={{ boxShadow: log.status === "success" ? "0 0 6px #34d399" : "0 0 6px #f87171" }} />
                          <div className="w-28 text-white/30">{log.time}</div>
                          <div className="w-32 text-white/25">{log.ip}</div>
                          <div className="flex-1 text-white/50">{log.device}</div>
                          <div className={`font-black text-[8px] uppercase ${log.status === "success" ? "text-emerald-400" : "text-red-400"}`}>{log.status === "success" ? "Başarılı" : "Başarısız"}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                      <div className="text-[8px] text-white/30 uppercase tracking-widest mb-4">/// OTURUM BİLGİSİ</div>
                      <div className="space-y-2 text-[10px] font-mono">
                        {[["Kullanıcı", "Tekden Admin"], ["Rol", "Süper Admin"], ["Son Giriş", "Bugün 14:32"], ["IP Adresi", "212.154.xxx.xx"], ["Oturum", "Aktif"]].map(([k, v]) => (
                          <div key={k} className="flex justify-between py-1 border-b border-white/4"><span className="text-white/30">{k}</span><span className="text-white/70 font-black">{v}</span></div>
                        ))}
                      </div>
                    </div>
                    <div className="border border-white/6 p-5" style={{ clipPath: clip(10) }}>
                      <div className="text-[8px] text-white/30 uppercase tracking-widest mb-3">/// GÜVENLİK AYARLARI</div>
                      <div className="space-y-3">
                        {[["İki Faktörlü Doğrulama", false], ["Oturum Zaman Aşımı", true], ["IP Beyaz Liste", false], ["Giriş Bildirimi", true]].map(([label, enabled]) => (
                          <div key={String(label)} className="flex items-center justify-between text-[10px] font-mono">
                            <span className="text-white/50">{String(label)}</span>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 uppercase`} style={{ background: enabled ? "rgba(0,255,65,0.12)" : "rgba(239,68,68,0.1)", border: `1px solid ${enabled ? "rgba(0,255,65,0.3)" : "rgba(239,68,68,0.2)"}`, color: enabled ? "#00ff41" : "#ef4444", clipPath: clip(3) }}>{enabled ? "Aktif" : "Pasif"}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="border border-amber-500/20 p-4" style={{ clipPath: clip(10) }}>
                      <div className="text-[8px] text-amber-400/60 uppercase tracking-widest mb-2">/// ŞİFRE DEĞİŞTİR</div>
                      <div className="text-[9px] text-white/30 font-mono mb-3">Şifreyi değiştirmek için ADMIN_PASSWORD ortam değişkenini güncelleyin.</div>
                      <Btn variant="warning" className="w-full" onClick={() => window.open("https://docs.replit.com/programming-ide/workspace-features/storing-sensitive-information", "_blank")}><Key className="h-3 w-3 inline mr-1" />Ortam Değişkenlerini Yönet</Btn>
                    </div>
                  </div>
                </div>
                <div className="border border-red-500/15 p-5" style={{ clipPath: clip(10) }}>
                  <div className="text-[8px] text-red-400/50 uppercase tracking-widest mb-3">/// TEHLİKELİ BÖLGE</div>
                  <div className="flex items-center justify-between">
                    <div><div className="text-sm font-black text-white/70">Oturumu Kapat</div><div className="text-[9px] text-white/25 font-mono">Tüm admin oturumlarını sonlandır</div></div>
                    <Btn variant="danger" onClick={handleLogout}><LogOut className="h-3 w-3 inline mr-1" />Çıkış Yap</Btn>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ SİSTEM ═══ */}
            {tab === "system" && (
              <div className="space-y-5">
                <div><div className="text-[8px] text-primary/50 uppercase tracking-[0.3em]">/// ALTYAPI</div><h1 className="font-black text-2xl tracking-wider">SİSTEM</h1></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-white/6 p-5 space-y-3" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest">/// API DURUMU</div>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full animate-pulse" style={{ background: isOnline ? "#00ff41" : "#ef4444", boxShadow: isOnline ? "0 0 8px #00ff41" : "none" }} />
                      <span className="font-black text-lg" style={{ color: isOnline ? "#00ff41" : "#ef4444" }}>{isOnline ? "ÇALIŞIYOR" : "ÇEVRIMDIŞI"}</span>
                    </div>
                    {health && <div className="space-y-1.5 text-[10px] font-mono">{Object.entries(health).map(([k, v]) => (<div key={k} className="flex gap-2"><span className="text-white/25 w-20 shrink-0">{k}</span><span className="text-white/60">{String(v)}</span></div>))}</div>}
                  </div>
                  <div className="border border-white/6 p-5 space-y-3" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest">/// VERİTABANI</div>
                    {stats && <div className="space-y-2 text-[10px] font-mono">{[["Ürünler", stats.products.total], ["Stok", fmt(stats.products.totalStock)], ["Kategoriler", stats.categories.total], ["Markalar", stats.products.brandCount], ["Sepetler", stats.cart.totalSessions], ["Siparişler", stats.orders.total]].map(([l, v]) => (<div key={String(l)} className="flex justify-between py-1 border-b border-white/4"><span className="text-white/30">{l}</span><span className="text-white/70 font-black">{v}</span></div>))}</div>}
                  </div>
                  <div className="border border-white/6 p-5 col-span-2" style={{ clipPath: clip(10) }}>
                    <div className="text-[8px] text-white/30 uppercase tracking-widest mb-3">/// API ROUTE HARİTASI</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[["GET", "/api/products", "Ürün listesi"], ["GET", "/api/categories", "Kategoriler"], ["GET", "/api/admin/stats", "Admin istatistik"], ["GET", "/api/admin/analytics", "Analitik"], ["GET", "/api/admin/orders", "Siparişler"], ["PATCH", "/api/admin/orders/:id/status", "Sipariş durum"], ["GET", "/api/admin/customers", "Müşteriler"], ["POST", "/api/admin/customers", "Müşteri oluştur"], ["GET", "/api/admin/quotes", "Teklifler"], ["POST", "/api/admin/quotes", "Teklif oluştur"], ["GET", "/api/admin/cargo/shipments", "Gönderiler"], ["GET", "/api/admin/cargo/rates", "Kargo fiyatları"], ["POST", "/api/admin/auth/login", "Admin giriş"], ["GET", "/api/admin/coupons", "Kuponlar"], ["PUT", "/api/admin/products/:id/price", "Fiyat güncelle"]].map(([method, path, desc]) => (
                        <div key={path} className="p-2 bg-white/3 border border-white/6 text-[9px] font-mono" style={{ clipPath: clip(6) }}>
                          <span className="font-black" style={{ color: method === "GET" ? "#00ff41" : method === "POST" ? "#3b82f6" : method === "PUT" || method === "PATCH" ? "#f59e0b" : "#ef4444" }}>{method}</span>
                          <span className="text-white/30 ml-1 text-[8px]">{path}</span>
                          <div className="text-white/20 text-[8px] mt-0.5">{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {productModal !== undefined && <ProductModal product={productModal === null ? null : productModal} categories={categories?.categories ?? []} onClose={() => setProductModal(undefined)} onSaved={invalidateAll} />}
        {catModal !== undefined && <CategoryModal category={catModal === null ? null : catModal} onClose={() => setCatModal(undefined)} onSaved={() => { refetchCategories(); loadStats(); }} />}
        {couponModal && <CouponModal onClose={() => setCouponModal(false)} onSaved={loadCoupons} />}
        {confirmDelete && <ConfirmDialog message={`"${confirmDelete.name}" ${confirmDelete.type === "product" ? "ürününü" : "kategorisini"} silmek istediğinizden emin misiniz?`} onCancel={() => setConfirmDelete(null)} onConfirm={async () => { if (confirmDelete.type === "product") await handleDeleteProduct(confirmDelete.id); else await handleDeleteCategory(confirmDelete.id); setConfirmDelete(null); }} />}
        {confirmBulk && <ConfirmDialog message={`${selectedIds.size} ürünü silmek istediğinizden emin misiniz?`} onCancel={() => setConfirmBulk(false)} onConfirm={async () => { setConfirmBulk(false); await handleBulkDelete(); }} />}

        {/* Order Detail Modal */}
        {orderDetail !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setOrderDetail(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto border border-primary/30 bg-[#080808]" style={{ clipPath: clip(16) }}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
                <div className="flex items-center gap-3"><Receipt className="h-4 w-4 text-primary" /><h3 className="font-mono font-black text-base">{orderDetail?.id ?? "Yükleniyor..."}</h3>{orderDetail?.invoiceNumber && <span className="text-[9px] text-white/25 font-mono">{orderDetail.invoiceNumber}</span>}</div>
                <button onClick={() => setOrderDetail(null)} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              {orderDetailLoading ? (
                <div className="flex items-center justify-center py-24"><div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
              ) : orderDetail?.id ? (
                <div className="p-6 space-y-5">
                  {/* Status + stats */}
                  <div className="grid grid-cols-4 gap-3 text-[10px] font-mono">
                    {[
                      { label: "Müşteri", value: orderDetail.customerName, color: "#fff" },
                      { label: "Durum", value: ORDER_STATUS_MAP[orderDetail.status]?.label, color: ORDER_STATUS_MAP[orderDetail.status]?.color },
                      { label: "Toplam", value: `${fmt(orderDetail.total)} ₺`, color: "#00ff41" },
                      { label: "Ödeme", value: orderDetail.paymentMethod, color: "#fff" },
                    ].map(s => (
                      <div key={s.label} className="p-3 border border-white/6" style={{ clipPath: clip(6) }}>
                        <div className="text-[8px] text-white/25 uppercase tracking-widest mb-1">{s.label}</div>
                        <div className="font-black text-sm" style={{ color: s.color }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                  {/* Address */}
                  <div className="p-4 border border-white/6" style={{ clipPath: clip(8) }}>
                    <div className="text-[8px] text-white/25 uppercase tracking-widest mb-3">/// TESLİMAT</div>
                    <div className="flex gap-6 text-[10px] font-mono">
                      <div className="flex items-start gap-2"><MapPin className="h-3.5 w-3.5 text-white/25 mt-0.5 shrink-0" /><div><div className="text-white/60">{orderDetail.address}</div><div className="text-white/40">{orderDetail.district} / {orderDetail.city}</div></div></div>
                      {orderDetail.phone && <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-white/25 shrink-0" /><span className="text-white/60">{orderDetail.phone}</span></div>}
                    </div>
                    {orderDetail.notes && <div className="mt-2 text-[9px] text-amber-400/70 border-l-2 border-amber-400/20 pl-2 font-mono">{orderDetail.notes}</div>}
                  </div>
                  {/* Items */}
                  <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(8) }}>
                    <div className="text-[8px] text-white/25 uppercase tracking-widest px-4 py-2.5 border-b border-white/6">/// SİPARİŞ İÇERİĞİ ({orderDetail.itemList?.length ?? 0} ürün)</div>
                    <table className="w-full text-[10px] font-mono">
                      <thead><tr className="border-b border-white/6 bg-white/2">{["Ürün", "Marka", "Fiyat", "Adet", "Ara Toplam"].map(h => <th key={h} className="text-left px-4 py-2 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}</tr></thead>
                      <tbody>
                        {(orderDetail.itemList ?? []).map((item: any, i: number) => (
                          <tr key={i} className="border-b border-white/4">
                            <td className="px-4 py-2.5 font-black text-white/70">{item.name}</td>
                            <td className="px-4 py-2.5 text-white/35">{item.brand}</td>
                            <td className="px-4 py-2.5 text-primary font-black">{fmt(item.price)} ₺</td>
                            <td className="px-4 py-2.5 text-white/40">{item.qty}</td>
                            <td className="px-4 py-2.5 font-black text-white/70">{fmt(item.subtotal)} ₺</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="px-4 py-3 border-t border-white/6 flex flex-col items-end gap-1 text-[10px] font-mono">
                      <div className="flex gap-4"><span className="text-white/25">Ara Toplam</span><span className="text-white/60">{fmt(Math.round(orderDetail.subtotal ?? 0))} ₺</span></div>
                      <div className="flex gap-4"><span className="text-white/25">KDV (%20)</span><span className="text-white/60">{fmt(Math.round(orderDetail.tax ?? 0))} ₺</span></div>
                      <div className="flex gap-4 text-sm"><span className="text-white/40 font-black">TOPLAM</span><span className="text-primary font-black">{fmt(orderDetail.total)} ₺</span></div>
                    </div>
                  </div>
                  {/* Timeline */}
                  <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
                    <div className="text-[8px] text-white/25 uppercase tracking-widest mb-4">/// DURUM GEÇMİŞİ</div>
                    <div className="space-y-2">
                      {(orderDetail.timeline ?? []).map((ev: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 text-[10px] font-mono">
                          <div className="w-4 h-4 flex items-center justify-center border shrink-0" style={{ background: ev.done ? "rgba(0,255,65,0.15)" : "rgba(255,255,255,0.03)", borderColor: ev.done ? "#00ff41" : "rgba(255,255,255,0.1)" }}>
                            {ev.done ? <Check className="h-2.5 w-2.5 text-primary" /> : <div className="w-1.5 h-1.5 bg-white/10" />}
                          </div>
                          <span className="w-40 text-white/25">{ev.time}</span>
                          <span style={{ color: ev.done ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.2)" }}>{ev.event}</span>
                        </div>
                      ))}
                    </div>
                    {orderDetail.trackingNumber && (
                      <div className="mt-4 flex items-center gap-2 p-3 border border-white/6 bg-white/2 text-[10px] font-mono" style={{ clipPath: clip(6) }}>
                        <Truck className="h-3.5 w-3.5 text-white/30" />
                        <span className="text-white/30">Kargo Takip:</span><span className="text-white/70 font-black">{orderDetail.trackingNumber}</span><span className="text-white/25">(MNG)</span>
                      </div>
                    )}
                  </div>
                  {/* Actions */}
                  <div className="flex gap-2 flex-wrap">
                    <Btn onClick={() => setInvoiceOrder(orderDetail)}><Receipt className="h-3 w-3 inline mr-1" />Fatura Oluştur</Btn>
                    <Btn variant="outline" onClick={() => window.open(`${BASE}/order-tracking?q=${orderDetail.id}`, "_blank")}><ExternalLink className="h-3 w-3 inline mr-1" />Müşteri Takip</Btn>
                    <Btn variant="ghost" onClick={() => setOrderDetail(null)}>Kapat</Btn>
                  </div>
                </div>
              ) : <div className="py-16 text-center text-[10px] text-white/20">Sipariş yüklenemedi.</div>}
            </motion.div>
          </div>
        )}

        {/* Invoice Modal */}
        {invoiceOrder && <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />}

        {/* Bulk Price Modal */}
        {bulkPriceModal && (
          <BulkPriceModalComp
            categories={categories?.categories ?? []}
            brands={brands}
            onClose={() => setBulkPriceModal(false)}
            onApply={handleBulkPriceApply}
            toast={toast}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Root: Auth Guard ───────────────────────────────────────────────────────────
export function Admin() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) { setAuthenticated(false); return; }
    fetch(`${BASE}/api/admin/auth/me`, { headers: { "X-Admin-Token": token } })
      .then(r => setAuthenticated(r.ok))
      .catch(() => setAuthenticated(false));
  }, []);

  if (authenticated === null) {
    return (
      <div className="min-h-screen bg-[#040404] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  }

  return <AdminPanel />;
}
