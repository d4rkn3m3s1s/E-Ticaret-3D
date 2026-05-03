import { useState, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Plus, Edit, Trash2, Search, X, Save, Building2, User,
  Phone, Mail, MapPin, CreditCard, Wallet, FileText,
  ArrowUpRight, ArrowDownRight, Check, AlertTriangle, Loader2,
} from "lucide-react";
import { getAdminToken } from "../AdminLogin";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
const fmt = (n: number) => n.toLocaleString("tr-TR");
const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

function GInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <input className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props} />
    </div>
  );
}
function GTextarea({ label, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <textarea className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors resize-none" style={{ clipPath: clip(5) }} rows={3} {...props} />
    </div>
  );
}
function GSelect({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div>
      {label && <div className="text-[8px] font-mono font-black text-white/35 uppercase tracking-widest mb-1">{label}</div>}
      <select className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 outline-none focus:border-primary/50 transition-colors" style={{ clipPath: clip(5) }} {...props}>{children}</select>
    </div>
  );
}
function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button", size = "md" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "outline" | "warning";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit"; size?: "sm" | "md";
}) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }, outline: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" } };
  return <button type={type} onClick={onClick} disabled={disabled} className={`${size === "sm" ? "px-2 py-1" : "px-3 py-1.5"} text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

type Customer = {
  id: number; code: string; name: string; company?: string; type: string;
  email?: string; phone?: string; address?: string; city?: string; district?: string;
  taxId?: string; taxOffice?: string; notes?: string; creditLimit: number; balance: number;
  createdAt: string;
};

const emptyForm = () => ({
  name: "", company: "", type: "bireysel", email: "", phone: "",
  address: "", city: "", district: "", taxId: "", taxOffice: "", notes: "", creditLimit: "0",
});

function CustomerModal({ customer, onClose, onSaved, toast }: {
  customer: Customer | null; onClose: () => void; onSaved: () => void;
  toast: (t: any) => void;
}) {
  const [form, setForm] = useState(customer ? {
    name: customer.name, company: customer.company ?? "", type: customer.type,
    email: customer.email ?? "", phone: customer.phone ?? "", address: customer.address ?? "",
    city: customer.city ?? "", district: customer.district ?? "", taxId: customer.taxId ?? "",
    taxOffice: customer.taxOffice ?? "", notes: customer.notes ?? "", creditLimit: String(customer.creditLimit),
  } : emptyForm());
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const method = customer ? "PUT" : "POST";
      const url = customer ? `${BASE}/api/admin/customers/${customer.id}` : `${BASE}/api/admin/customers`;
      const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, creditLimit: Number(form.creditLimit) }) });
      if (!r.ok) { const d = await r.json(); throw new Error(d.error); }
      toast({ title: customer ? "✓ Müşteri güncellendi" : "✓ Müşteri oluşturuldu" });
      onSaved(); onClose();
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-primary/30 bg-[#080808]"
        style={{ clipPath: clip(16) }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
          <div className="flex items-center gap-3">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="font-mono font-black text-base">{customer ? "MÜŞTERİ DÜZENLE" : "YENİ MÜŞTERİ"}</h3>
          </div>
          <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <GSelect label="Tür" value={form.type} onChange={e => set("type", e.target.value)}>
              <option value="bireysel">Bireysel</option>
              <option value="kurumsal">Kurumsal</option>
            </GSelect>
            <GInput label="Ad Soyad *" value={form.name} required onChange={e => set("name", e.target.value)} />
            <GInput label="Firma" value={form.company} onChange={e => set("company", e.target.value)} />
            <GInput label="E-posta" type="email" value={form.email} onChange={e => set("email", e.target.value)} />
            <GInput label="Telefon" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="0532 xxx xx xx" />
            <GInput label="Şehir" value={form.city} onChange={e => set("city", e.target.value)} />
            <GInput label="İlçe" value={form.district} onChange={e => set("district", e.target.value)} />
            <div className="col-span-2">
              <GInput label="Adres" value={form.address} onChange={e => set("address", e.target.value)} />
            </div>
            <GInput label="Vergi No" value={form.taxId} onChange={e => set("taxId", e.target.value)} />
            <GInput label="Vergi Dairesi" value={form.taxOffice} onChange={e => set("taxOffice", e.target.value)} />
            <GInput label="Kredi Limiti (₺)" type="number" value={form.creditLimit} onChange={e => set("creditLimit", e.target.value)} />
          </div>
          <GTextarea label="Notlar" value={form.notes} onChange={e => set("notes", e.target.value)} />
          <div className="flex gap-3 pt-2">
            <Btn type="submit" disabled={loading}><Save className="h-3 w-3 inline mr-1" />{loading ? "..." : customer ? "Güncelle" : "Oluştur"}</Btn>
            <Btn variant="ghost" onClick={onClose}>İptal</Btn>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function BalanceModal({ customer, onClose, onSaved, toast }: {
  customer: Customer; onClose: () => void; onSaved: () => void; toast: (t: any) => void;
}) {
  const [amount, setAmount] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (type: "debit" | "credit") => {
    const val = parseFloat(amount);
    if (!val) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/api/admin/customers/${customer.id}/balance`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: type === "credit" ? val : -val, description: desc }),
      });
      toast({ title: `✓ Bakiye güncellendi` });
      onSaved(); onClose();
    } catch { toast({ title: "Hata", variant: "destructive" }); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-sm border border-primary/30 bg-[#080808] p-6" style={{ clipPath: clip(14) }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-mono font-black">BAKİYE İŞLEMİ — {customer.name}</h3>
          <button onClick={onClose}><X className="h-4 w-4 text-white/30 hover:text-white" /></button>
        </div>
        <div className="mb-3 p-3 border border-white/8 text-center" style={{ clipPath: clip(6) }}>
          <div className="text-[8px] text-white/25 uppercase tracking-widest">Mevcut Bakiye</div>
          <div className={`font-mono font-black text-xl ${customer.balance >= 0 ? "text-emerald-400" : "text-red-400"}`}>{fmt(customer.balance)} ₺</div>
        </div>
        <div className="space-y-3 mb-4">
          <GInput label="Tutar (₺)" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="1000" />
          <GInput label="Açıklama" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ödeme alındı..." />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Btn onClick={() => submit("credit")} disabled={loading}>
            <ArrowDownRight className="h-3 w-3 inline mr-1" />Tahsilat
          </Btn>
          <Btn variant="warning" onClick={() => submit("debit")} disabled={loading}>
            <ArrowUpRight className="h-3 w-3 inline mr-1" />Borçlandır
          </Btn>
        </div>
      </motion.div>
    </div>
  );
}

type OrderRow = { id: string; createdAt: string; total: number; itemCount: number; status: string };

const ORDER_STATUS_COLORS: Record<string, string> = {
  delivered: "#00ff41", shipped: "#a78bfa", processing: "#3b82f6", pending: "#f59e0b", cancelled: "#ef4444",
};
const ORDER_STATUS_LABELS: Record<string, string> = {
  delivered: "Teslim", shipped: "Kargoda", processing: "Hazırlanıyor", pending: "Bekliyor", cancelled: "İptal",
};

function CustomerProfileModal({ customer, onClose, onEdit, onBalance }: {
  customer: Customer; onClose: () => void; onEdit: () => void; onBalance: () => void;
}) {
  const creditUsed = customer.creditLimit > 0 ? Math.max(0, -customer.balance) : 0;
  const creditPct = customer.creditLimit > 0 ? Math.min(100, (creditUsed / customer.creditLimit) * 100) : 0;
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!customer.email) return;
    setOrdersLoading(true);
    const token = getAdminToken() ?? "";
    fetch(`${BASE}/api/admin/orders?search=${encodeURIComponent(customer.email)}`, { headers: { "X-Admin-Token": token } })
      .then(r => r.json())
      .then(data => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [customer.email]);

  const totalSpent = useMemo(() => orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + o.total, 0), [orders]);
  const ordersCount = orders.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto border border-primary/25 bg-[#080808]"
        style={{ clipPath: clip(16) }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 sticky top-0 bg-[#080808] z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-none flex items-center justify-center text-sm font-black"
              style={{ background: customer.type === "kurumsal" ? "rgba(59,130,246,0.15)" : "rgba(167,139,250,0.15)", color: customer.type === "kurumsal" ? "#3b82f6" : "#a78bfa", clipPath: clip(6) }}>
              {customer.type === "kurumsal" ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </div>
            <div>
              <h3 className="font-mono font-black text-base text-white">{customer.name}</h3>
              {customer.company && <div className="text-[9px] text-white/35 font-mono">{customer.company}</div>}
            </div>
            <span className="text-[8px] font-mono font-black text-primary/60 border border-primary/20 px-1.5 py-0.5" style={{ clipPath: clip(3) }}>{customer.code}</span>
          </div>
          <div className="flex items-center gap-2">
            <Btn size="sm" onClick={onBalance}><Wallet className="h-3 w-3 inline mr-1" />Bakiye</Btn>
            <Btn size="sm" variant="ghost" onClick={onEdit}><Edit className="h-3 w-3 inline mr-1" />Düzenle</Btn>
            <button onClick={onClose} className="text-white/30 hover:text-white"><X className="h-5 w-5" /></button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* KPI row */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Toplam Sipariş", value: ordersCount, color: "#00ff41", icon: FileText },
              { label: "Toplam Harcama", value: `${fmt(totalSpent)} ₺`, color: "#f59e0b", icon: CreditCard },
              { label: "Bakiye", value: `${fmt(customer.balance)} ₺`, color: customer.balance >= 0 ? "#10b981" : "#ef4444", icon: Wallet },
              { label: "Kredi Limiti", value: `${fmt(customer.creditLimit)} ₺`, color: "#a78bfa", icon: CreditCard },
            ].map(k => (
              <div key={k.label} className="p-3 border border-white/6 bg-[#0d0d0d]" style={{ clipPath: clip(8) }}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <k.icon className="h-3 w-3" style={{ color: k.color }} />
                  <span className="text-[7px] font-mono text-white/25 uppercase tracking-widest">{k.label}</span>
                </div>
                <div className="font-mono font-black text-sm" style={{ color: k.color }}>{k.value}</div>
              </div>
            ))}
          </div>

          {/* Credit usage bar */}
          {customer.creditLimit > 0 && (
            <div className="p-4 border border-white/6 bg-[#0d0d0d]" style={{ clipPath: clip(8) }}>
              <div className="flex justify-between text-[8px] font-mono text-white/30 uppercase tracking-widest mb-2">
                <span>Kredi Kullanımı</span>
                <span>{creditPct.toFixed(0)}% kullanıldı</span>
              </div>
              <div className="h-2 bg-white/6 overflow-hidden" style={{ clipPath: clip(3) }}>
                <motion.div className="h-full transition-all"
                  initial={{ width: 0 }} animate={{ width: `${creditPct}%` }} transition={{ duration: 0.8 }}
                  style={{ background: creditPct > 80 ? "#ef4444" : creditPct > 60 ? "#f59e0b" : "#00ff41" }} />
              </div>
              <div className="flex justify-between text-[8px] font-mono mt-1">
                <span className="text-white/20">{fmt(creditUsed)} ₺ kullanıldı</span>
                <span className="text-white/20">{fmt(customer.creditLimit - creditUsed)} ₺ kalan</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Contact info */}
            <div className="border border-white/6 p-4 space-y-2" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest mb-3">/// İLETİŞİM</div>
              {[
                { icon: Mail, label: customer.email || "—" },
                { icon: Phone, label: customer.phone || "—" },
                { icon: MapPin, label: [customer.address, customer.district, customer.city].filter(Boolean).join(", ") || "—" },
                { icon: FileText, label: customer.taxId ? `VKN: ${customer.taxId}` : "—" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-start gap-2 text-[10px] font-mono">
                  <Icon className="h-3 w-3 text-white/20 mt-0.5 shrink-0" />
                  <span className="text-white/55 break-all">{label}</span>
                </div>
              ))}
              {customer.notes && (
                <div className="mt-2 pt-2 border-t border-white/6 text-[9px] font-mono text-amber-400/60">{customer.notes}</div>
              )}
            </div>

            {/* Account info */}
            <div className="border border-white/6 p-4" style={{ clipPath: clip(8) }}>
              <div className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest mb-3">/// HESAP</div>
              <div className="space-y-2 text-[10px] font-mono">
                {[
                  ["Müşteri Kodu", customer.code],
                  ["Tür", customer.type === "kurumsal" ? "Kurumsal" : "Bireysel"],
                  ["Kayıt Tarihi", new Date(customer.createdAt).toLocaleDateString("tr-TR")],
                  ["Vergi Dairesi", customer.taxOffice || "—"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1 border-b border-white/5">
                    <span className="text-white/30">{k}</span>
                    <span className="text-white/65 font-black">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order history */}
          <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] text-white/25 uppercase tracking-widest px-4 py-2.5 border-b border-white/6 flex items-center justify-between">
              <span>/// SİPARİŞ GEÇMİŞİ</span>
              <span className="text-primary/60">{ordersCount} sipariş</span>
            </div>
            <table className="w-full text-[10px] font-mono">
              <thead><tr className="border-b border-white/6 bg-white/2">{["Sipariş No", "Tarih", "Tutar", "Ürün", "Durum"].map(h => <th key={h} className="text-left px-4 py-2 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>)}</tr></thead>
              <tbody>
                {ordersLoading ? (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-white/25">
                    <Loader2 className="h-4 w-4 animate-spin inline mr-2" />Yükleniyor...
                  </td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-white/20 font-mono text-[10px]">Sipariş bulunamadı</td></tr>
                ) : orders.map(o => (
                  <tr key={o.id} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-2.5 text-primary/70 font-black">{o.id}</td>
                    <td className="px-4 py-2.5 text-white/35">{new Date(o.createdAt).toLocaleDateString("tr-TR")}</td>
                    <td className="px-4 py-2.5 font-black text-white/70">{fmt(o.total)} ₺</td>
                    <td className="px-4 py-2.5 text-white/35">{o.itemCount} ürün</td>
                    <td className="px-4 py-2.5">
                      <span className="px-1.5 py-0.5 text-[8px] font-black uppercase"
                        style={{ background: `${ORDER_STATUS_COLORS[o.status]}15`, border: `1px solid ${ORDER_STATUS_COLORS[o.status]}30`, color: ORDER_STATUS_COLORS[o.status], clipPath: clip(3) }}>
                        {ORDER_STATUS_LABELS[o.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function CustomersTab({ toast }: { toast: (t: any) => void }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [modal, setModal] = useState<Customer | null | "new">(undefined as any);
  const [balanceModal, setBalanceModal] = useState<Customer | null>(null);
  const [detail, setDetail] = useState<Customer | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Customer | null>(null);
  const [profileModal, setProfileModal] = useState<Customer | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter !== "all") params.set("type", typeFilter);
    try {
      const r = await fetch(`${BASE}/api/admin/customers?${params}`);
      setCustomers(await r.json());
    } finally { setLoading(false); }
  }, [search, typeFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (c: Customer) => {
    await fetch(`${BASE}/api/admin/customers/${c.id}`, { method: "DELETE" });
    toast({ title: "✓ Müşteri silindi" });
    setConfirmDelete(null);
    load();
  };

  const totalBalance = customers.reduce((s, c) => s + c.balance, 0);
  const corporate = customers.filter(c => c.type === "kurumsal").length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// CARİ YÖNETİMİ</div>
          <h1 className="font-mono font-black text-2xl tracking-wider">MÜŞTERİLER</h1>
        </div>
        <Btn onClick={() => setModal(null)}><Plus className="h-3 w-3 inline mr-1" />Yeni Müşteri</Btn>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { icon: Users, label: "Toplam Müşteri", value: customers.length, color: "#00ff41" },
          { icon: Building2, label: "Kurumsal", value: corporate, color: "#3b82f6" },
          { icon: User, label: "Bireysel", value: customers.length - corporate, color: "#a78bfa" },
          { icon: Wallet, label: "Toplam Bakiye", value: `${fmt(Math.round(totalBalance))} ₺`, color: totalBalance >= 0 ? "#10b981" : "#ef4444" },
        ].map(k => (
          <div key={k.label} className="p-4 border border-white/6 bg-[#0d0d0d]" style={{ clipPath: clip(8) }}>
            <div className="flex items-center gap-2 mb-2">
              <k.icon className="h-3.5 w-3.5" style={{ color: k.color }} />
              <span className="text-[8px] font-mono text-white/25 uppercase tracking-widest">{k.label}</span>
            </div>
            <div className="font-mono font-black text-xl" style={{ color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Müşteri ara..."
            className="w-full pl-8 pr-3 py-2 text-xs font-mono bg-white/4 border border-white/8 text-white/70 placeholder:text-white/20 outline-none focus:border-primary/30 transition-colors"
            style={{ clipPath: clip(6) }} />
        </div>
        {["all", "bireysel", "kurumsal"].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className="px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest transition-all"
            style={{ clipPath: clip(4), background: typeFilter === t ? "rgba(0,255,65,0.12)" : "rgba(255,255,255,0.04)", border: `1px solid ${typeFilter === t ? "rgba(0,255,65,0.35)" : "rgba(255,255,255,0.08)"}`, color: typeFilter === t ? "#00ff41" : "rgba(255,255,255,0.3)" }}>
            {t === "all" ? "Tümü" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
        <table className="w-full text-[10px] font-mono">
          <thead>
            <tr className="border-b border-white/6 bg-white/2">
              {["Kod", "Ad / Firma", "Tür", "İletişim", "Şehir", "Bakiye", "Kredi Limiti", "İşlem"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-10 text-white/20">Yükleniyor...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-10 text-white/20">Müşteri bulunamadı</td></tr>
            ) : customers.map(c => (
              <tr key={c.id} className="border-b border-white/4 hover:bg-white/2 transition-colors group">
                <td className="px-4 py-2.5 text-primary/70 font-black">{c.code}</td>
                <td className="px-4 py-2.5">
                  <button onClick={() => setProfileModal(c)} className="text-left group/name">
                    <div className="text-white/80 font-black group-hover/name:text-primary transition-colors">{c.name}</div>
                    {c.company && <div className="text-white/30">{c.company}</div>}
                  </button>
                </td>
                <td className="px-4 py-2.5">
                  <span className="px-1.5 py-0.5 text-[8px] font-black uppercase"
                    style={{ background: c.type === "kurumsal" ? "rgba(59,130,246,0.12)" : "rgba(167,139,250,0.12)", border: `1px solid ${c.type === "kurumsal" ? "rgba(59,130,246,0.3)" : "rgba(167,139,250,0.3)"}`, color: c.type === "kurumsal" ? "#3b82f6" : "#a78bfa", clipPath: clip(3) }}>
                    {c.type === "kurumsal" ? <Building2 className="h-2.5 w-2.5 inline mr-0.5" /> : <User className="h-2.5 w-2.5 inline mr-0.5" />}{c.type}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-white/35">
                  {c.phone && <div className="flex items-center gap-1"><Phone className="h-2.5 w-2.5" />{c.phone}</div>}
                  {c.email && <div className="flex items-center gap-1 text-[8px]"><Mail className="h-2.5 w-2.5" />{c.email}</div>}
                </td>
                <td className="px-4 py-2.5 text-white/35">{c.city ?? "—"}</td>
                <td className="px-4 py-2.5 font-black" style={{ color: c.balance >= 0 ? "#10b981" : "#ef4444" }}>{fmt(c.balance)} ₺</td>
                <td className="px-4 py-2.5 text-white/35">{fmt(c.creditLimit)} ₺</td>
                <td className="px-4 py-2.5">
                  <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setBalanceModal(c)} className="p-1 text-white/20 hover:text-emerald-400 transition-colors" title="Bakiye İşlemi"><Wallet className="h-3 w-3" /></button>
                    <button onClick={() => setModal(c)} className="p-1 text-white/20 hover:text-blue-400 transition-colors" title="Düzenle"><Edit className="h-3 w-3" /></button>
                    <button onClick={() => setConfirmDelete(c)} className="p-1 text-white/20 hover:text-red-400 transition-colors" title="Sil"><Trash2 className="h-3 w-3" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {profileModal && (
          <CustomerProfileModal
            customer={profileModal}
            onClose={() => setProfileModal(null)}
            onEdit={() => { setModal(profileModal); setProfileModal(null); }}
            onBalance={() => { setBalanceModal(profileModal); setProfileModal(null); }}
          />
        )}
        {modal !== undefined && (
          <CustomerModal customer={modal === null ? null : modal as Customer} onClose={() => setModal(undefined as any)} onSaved={load} toast={toast} />
        )}
        {balanceModal && (
          <BalanceModal customer={balanceModal} onClose={() => setBalanceModal(null)} onSaved={load} toast={toast} />
        )}
        {confirmDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80" onClick={() => setConfirmDelete(null)} />
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="relative w-full max-w-sm border border-red-500/40 bg-[#080808] p-6 space-y-4" style={{ clipPath: clip(12) }}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
                <p className="text-sm text-white/70 font-mono">"{confirmDelete.name}" müşterisini silmek istediğinizden emin misiniz?</p>
              </div>
              <div className="flex gap-3">
                <Btn variant="danger" onClick={() => handleDelete(confirmDelete)}>Sil</Btn>
                <Btn variant="ghost" onClick={() => setConfirmDelete(null)}>İptal</Btn>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
