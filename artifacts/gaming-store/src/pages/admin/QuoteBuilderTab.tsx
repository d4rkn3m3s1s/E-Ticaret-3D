import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Search, Plus, Minus, Trash2, Printer, Save, X,
  Package, User, Building2, Tag, Calculator, Check, ChevronRight,
  AlertTriangle,
} from "lucide-react";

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
      <textarea className="w-full px-3 py-2 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/15 outline-none focus:border-primary/50 transition-colors resize-none" style={{ clipPath: clip(5) }} rows={2} {...props} />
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
function Btn({ children, variant = "primary", className = "", disabled, onClick, type = "button" }: {
  children: React.ReactNode; variant?: "primary" | "danger" | "ghost" | "warning" | "outline";
  className?: string; disabled?: boolean; onClick?: () => void; type?: "button" | "submit";
}) {
  const s = { primary: { background: "rgba(0,255,65,0.12)", border: "1px solid rgba(0,255,65,0.35)", color: "#00ff41" }, danger: { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#ef4444" }, warning: { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }, ghost: { background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }, outline: { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" } };
  return <button type={type} onClick={onClick} disabled={disabled} className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest transition-all hover:brightness-125 disabled:opacity-40 ${className}`} style={{ ...s[variant], clipPath: clip(5) }}>{children}</button>;
}

type QuoteItem = { productId: number; name: string; brand: string; price: number; qty: number };
type QuoteStatus = { label: string; color: string };
const STATUS_MAP: Record<string, QuoteStatus> = {
  draft: { label: "Taslak", color: "#6b7280" },
  sent: { label: "Gönderildi", color: "#3b82f6" },
  approved: { label: "Onaylandı", color: "#00ff41" },
  rejected: { label: "Reddedildi", color: "#ef4444" },
  invoiced: { label: "Faturalandı", color: "#f59e0b" },
};

export function QuoteBuilderTab({ toast }: { toast: (t: any) => void }) {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [view, setView] = useState<"list" | "builder">("list");
  const [statusFilter, setStatusFilter] = useState("all");

  // Builder state
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [productResults, setProductResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerTaxId, setCustomerTaxId] = useState("");
  const [customerTaxOffice, setCustomerTaxOffice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [taxRate, setTaxRate] = useState("20");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30);
    return d.toISOString().split("T")[0];
  });
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const loadQuotes = async () => {
    setQuotesLoading(true);
    try {
      const r = await fetch(`${BASE}/api/admin/quotes${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`);
      setQuotes(await r.json());
    } finally { setQuotesLoading(false); }
  };
  const loadCustomers = async () => {
    const r = await fetch(`${BASE}/api/admin/customers`);
    setCustomers(await r.json());
  };

  useEffect(() => { loadQuotes(); }, [statusFilter]);
  useEffect(() => { loadCustomers(); }, []);

  useEffect(() => {
    if (!productSearch || productSearch.length < 2) { setProductResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`${BASE}/api/admin/products?search=${encodeURIComponent(productSearch)}`);
        const data = await r.json();
        setProductResults(data.slice(0, 8));
      } finally { setSearching(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [productSearch]);

  const addItem = (p: any) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === p.id);
      if (existing) return prev.map(i => i.productId === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { productId: p.id, name: p.name, brand: p.brand, price: p.price, qty: 1 }];
    });
    setProductSearch(""); setProductResults([]);
  };
  const updateQty = (productId: number, delta: number) => {
    setItems(prev => prev.map(i => i.productId === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i).filter(i => i.qty > 0));
  };
  const removeItem = (productId: number) => setItems(prev => prev.filter(i => i.productId !== productId));

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discP = parseFloat(discountPercent) || 0;
  const discAmount = subtotal * discP / 100;
  const afterDiscount = subtotal - discAmount;
  const taxR = parseFloat(taxRate) || 20;
  const taxAmount = afterDiscount * taxR / 100;
  const total = afterDiscount + taxAmount;

  const selectCustomer = (c: any) => {
    setSelectedCustomer(c); setCustomerName(c.name); setCustomerEmail(c.email ?? "");
    setCustomerPhone(c.phone ?? ""); setCustomerAddress(c.address ?? "");
    setCustomerTaxId(c.taxId ?? ""); setCustomerTaxOffice(c.taxOffice ?? "");
    setCustomerSearch("");
  };
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    (c.company ?? "").toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.code.toLowerCase().includes(customerSearch.toLowerCase())
  ).slice(0, 6);

  const handleSave = async () => {
    if (!customerName) { toast({ title: "Müşteri adı zorunlu", variant: "destructive" }); return; }
    if (items.length === 0) { toast({ title: "En az bir ürün ekleyin", variant: "destructive" }); return; }
    setSaving(true);
    try {
      const r = await fetch(`${BASE}/api/admin/quotes`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer?.id, customerName, customerEmail, customerPhone,
          customerAddress, customerTaxId, customerTaxOffice,
          items: items.map(i => ({ ...i, subtotal: i.price * i.qty })),
          discountPercent: discP, taxRate: taxR, notes, validUntil,
        }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      toast({ title: "✓ Teklif oluşturuldu" });
      setItems([]); setCustomerName(""); setSelectedCustomer(null);
      setView("list"); loadQuotes();
    } catch (err: any) {
      toast({ title: "Hata", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const handlePrint = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Teklif - ${customerName}</title>
    <meta charset="utf-8"><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: Arial, sans-serif; font-size: 12px; color: #1a1a1a; padding: 20mm; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 3px solid #1a1a1a; padding-bottom: 20px; }
      .logo { font-size: 24px; font-weight: 900; letter-spacing: 2px; }
      .logo span { color: #16a34a; }
      .badge { font-size: 10px; background: #f0fdf4; border: 1px solid #86efac; color: #16a34a; padding: 2px 8px; border-radius: 2px; margin-top: 4px; display: inline-block; }
      .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px; }
      .info-box { border: 1px solid #e5e7eb; padding: 12px; }
      .info-box h3 { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: #6b7280; margin-bottom: 6px; }
      .info-box p { font-size: 11px; line-height: 1.6; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
      th { background: #1a1a1a; color: white; padding: 8px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
      td { padding: 8px 10px; border-bottom: 1px solid #f3f4f6; font-size: 11px; }
      tr:nth-child(even) td { background: #f9fafb; }
      .summary { float: right; width: 280px; border: 1px solid #e5e7eb; }
      .summary-row { display: flex; justify-content: space-between; padding: 6px 12px; font-size: 11px; border-bottom: 1px solid #f3f4f6; }
      .summary-row.total { background: #1a1a1a; color: white; font-weight: bold; font-size: 13px; }
      .footer { clear: both; margin-top: 30px; padding-top: 15px; border-top: 1px solid #e5e7eb; font-size: 9px; color: #9ca3af; text-align: center; }
      .validity { background: #fef3c7; border: 1px solid #fcd34d; padding: 8px 12px; font-size: 10px; color: #92400e; margin-bottom: 20px; }
      @media print { body { padding: 10mm; } }
    </style></head><body>
    <div class="header">
      <div>
        <div class="logo">TEKDEN <span>GAMİNG</span></div>
        <div>tekdengaming.com.tr | info@tekdengaming.com | 0212 XXX XX XX</div>
        <div>Bağcılar, İstanbul / Türkiye</div>
      </div>
      <div style="text-align:right">
        <div style="font-size:18px;font-weight:900">FİYAT TEKLİFİ</div>
        <div style="color:#6b7280;margin-top:4px">Tarih: ${new Date().toLocaleDateString("tr-TR")}</div>
        <div style="color:#6b7280">Geçerlilik: ${validUntil}</div>
        <div class="badge">Geçici Teklif</div>
      </div>
    </div>
    <div class="info-grid">
      <div class="info-box">
        <h3>Müşteri Bilgileri</h3>
        <p><strong>${customerName}</strong>${customerAddress ? `<br>${customerAddress}` : ""}${customerPhone ? `<br>Tel: ${customerPhone}` : ""}${customerEmail ? `<br>E: ${customerEmail}` : ""}${customerTaxId ? `<br>VKN: ${customerTaxId} / ${customerTaxOffice}` : ""}</p>
      </div>
      <div class="info-box">
        <h3>Teklif Detayları</h3>
        <p>KDV Oranı: %${taxRate}<br>İndirim: %${discountPercent}<br>Geçerlilik: ${validUntil}<br>${notes ? `Not: ${notes}` : ""}</p>
      </div>
    </div>
    ${validUntil ? `<div class="validity">⚠ Bu teklif ${validUntil} tarihine kadar geçerlidir. Stok ve fiyat değişikliği hakları saklıdır.</div>` : ""}
    <table>
      <thead><tr><th>#</th><th>Ürün</th><th>Marka</th><th style="text-align:right">Birim Fiyat</th><th style="text-align:center">Adet</th><th style="text-align:right">Toplam</th></tr></thead>
      <tbody>
        ${items.map((item, i) => `<tr><td>${i + 1}</td><td>${item.name}</td><td>${item.brand}</td><td style="text-align:right">${fmt(item.price)} ₺</td><td style="text-align:center">${item.qty}</td><td style="text-align:right">${fmt(item.price * item.qty)} ₺</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="summary">
      <div class="summary-row"><span>Ara Toplam</span><span>${fmt(Math.round(subtotal))} ₺</span></div>
      ${discP > 0 ? `<div class="summary-row"><span>İndirim (%${discP})</span><span>-${fmt(Math.round(discAmount))} ₺</span></div>` : ""}
      <div class="summary-row"><span>KDV (%${taxRate})</span><span>${fmt(Math.round(taxAmount))} ₺</span></div>
      <div class="summary-row total"><span>GENEL TOPLAM</span><span>${fmt(Math.round(total))} ₺</span></div>
    </div>
    <div style="clear:both"></div>
    <div class="footer">
      Bu belge bilgilendirme amaçlı fiyat teklifidir. Resmi fatura değildir.<br>
      TEKDEN GAMİNG — Tüm hakları saklıdır. ${new Date().getFullYear()}
    </div>
    </body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); }, 500);
  };

  const handleStatusChange = async (id: number, status: string) => {
    await fetch(`${BASE}/api/admin/quotes/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    loadQuotes();
  };
  const handleDelete = async (id: number) => {
    await fetch(`${BASE}/api/admin/quotes/${id}`, { method: "DELETE" });
    toast({ title: "✓ Teklif silindi" }); loadQuotes();
  };

  if (view === "builder") return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// PC FİYAT TEKLİF SİSTEMİ</div>
          <h1 className="font-mono font-black text-2xl tracking-wider">YENİ TEKLİF OLUŞTUR</h1>
        </div>
        <div className="flex gap-2">
          <Btn variant="ghost" onClick={() => setView("list")}><X className="h-3 w-3 inline mr-1" />İptal</Btn>
          {items.length > 0 && customerName && (
            <>
              <Btn variant="outline" onClick={handlePrint}><Printer className="h-3 w-3 inline mr-1" />Yazdır</Btn>
              <Btn onClick={handleSave} disabled={saving}><Save className="h-3 w-3 inline mr-1" />{saving ? "Kaydediliyor..." : "Kaydet"}</Btn>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Sol: Ürün ekle + liste */}
        <div className="col-span-2 space-y-4">
          {/* Ürün arama */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-3">/// ÜRÜN EKLE</div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-white/20" />
              <input value={productSearch} onChange={e => setProductSearch(e.target.value)}
                placeholder="Ürün adı veya marka ara..." autoComplete="off"
                className="w-full pl-9 pr-3 py-2.5 text-xs font-mono bg-[#0a0a0a] border border-white/10 text-white/80 placeholder:text-white/20 outline-none focus:border-primary/50 transition-colors"
                style={{ clipPath: clip(6) }} />
              {searching && <div className="absolute right-3 top-2.5 text-[9px] text-white/20 font-mono">Aranıyor...</div>}
            </div>
            {productResults.length > 0 && (
              <div className="mt-2 space-y-1">
                {productResults.map(p => (
                  <button key={p.id} onClick={() => addItem(p)}
                    className="w-full flex items-center gap-3 p-2 border border-white/6 hover:border-primary/30 hover:bg-primary/5 transition-all text-left"
                    style={{ clipPath: clip(6) }}>
                    <img src={p.imageUrl} className="h-8 w-8 object-contain opacity-70" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-white/70 font-mono font-black truncate">{p.name}</div>
                      <div className="text-[8px] text-white/30 font-mono">{p.brand} · Stok: {p.stock}</div>
                    </div>
                    <div className="text-primary font-mono font-black text-[10px] shrink-0">{fmt(p.price)} ₺</div>
                    <Plus className="h-3.5 w-3.5 text-primary/50 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ürün listesi */}
          <div className="border border-white/6" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest p-4 pb-2 border-b border-white/6">/// SEÇILEN ÜRÜNLER ({items.length})</div>
            {items.length === 0 ? (
              <div className="text-center py-8 text-white/15 text-sm font-mono">Ürün eklemek için yukarıdan arayın</div>
            ) : (
              <table className="w-full text-[10px] font-mono">
                <thead>
                  <tr className="border-b border-white/6 bg-white/2">
                    {["Ürün", "Birim Fiyat", "Adet", "Toplam", ""].map(h => (
                      <th key={h} className="text-left px-4 py-2 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.productId} className="border-b border-white/4">
                      <td className="px-4 py-2.5">
                        <div className="text-white/75 font-black">{item.name}</div>
                        <div className="text-white/30">{item.brand}</div>
                      </td>
                      <td className="px-4 py-2.5 text-white/60">{fmt(item.price)} ₺</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => updateQty(item.productId, -1)} className="w-5 h-5 border border-white/10 flex items-center justify-center hover:border-primary/40 transition-colors" style={{ clipPath: clip(3) }}><Minus className="h-2.5 w-2.5 text-white/40" /></button>
                          <span className="w-8 text-center text-white/80 font-black">{item.qty}</span>
                          <button onClick={() => updateQty(item.productId, 1)} className="w-5 h-5 border border-white/10 flex items-center justify-center hover:border-primary/40 transition-colors" style={{ clipPath: clip(3) }}><Plus className="h-2.5 w-2.5 text-white/40" /></button>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-primary font-black">{fmt(item.price * item.qty)} ₺</td>
                      <td className="px-4 py-2.5"><button onClick={() => removeItem(item.productId)} className="text-white/20 hover:text-red-400 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Sağ: Müşteri + özet */}
        <div className="space-y-4">
          {/* Müşteri */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-3">/// MÜŞTERİ</div>
            {/* Mevcut müşteri arama */}
            <div className="mb-3">
              <input value={customerSearch} onChange={e => setCustomerSearch(e.target.value)}
                placeholder="Mevcut müşteri seç..." className="w-full px-3 py-1.5 text-[10px] font-mono bg-black/40 border border-white/8 text-white/60 placeholder:text-white/20 outline-none focus:border-primary/30 transition-colors" style={{ clipPath: clip(4) }} />
              {customerSearch && filteredCustomers.length > 0 && (
                <div className="mt-1 border border-white/6 bg-[#090909]" style={{ clipPath: clip(6) }}>
                  {filteredCustomers.map(c => (
                    <button key={c.id} onClick={() => selectCustomer(c)}
                      className="w-full text-left px-3 py-2 text-[10px] font-mono hover:bg-white/4 transition-colors border-b border-white/4 last:border-0">
                      <span className="text-primary/60 mr-2">{c.code}</span>
                      <span className="text-white/70">{c.name}</span>
                      {c.company && <span className="text-white/30 ml-1">/ {c.company}</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="text-[8px] text-white/20 font-mono mb-2 text-center">— veya manuel girin —</div>
            <div className="space-y-2">
              <GInput label="Ad Soyad *" value={customerName} onChange={e => setCustomerName(e.target.value)} />
              <GInput label="E-posta" type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} />
              <GInput label="Telefon" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
              <GInput label="Adres" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <GInput label="Vergi No" value={customerTaxId} onChange={e => setCustomerTaxId(e.target.value)} />
                <GInput label="Vergi Dairesi" value={customerTaxOffice} onChange={e => setCustomerTaxOffice(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Fiyat özeti */}
          <div className="border border-white/6 p-4" style={{ clipPath: clip(10) }}>
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest mb-3">/// FİYAT ÖZETİ</div>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <GInput label="İndirim (%)" type="number" min="0" max="100" value={discountPercent} onChange={e => setDiscountPercent(e.target.value)} />
                <GInput label="KDV (%)" type="number" value={taxRate} onChange={e => setTaxRate(e.target.value)} />
              </div>
              <GInput label="Geçerlilik Tarihi" type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
              <GTextarea label="Notlar" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Müşteriye özel not..." />
            </div>
            <div className="mt-4 space-y-2 text-[10px] font-mono">
              <div className="flex justify-between py-1.5 border-b border-white/6"><span className="text-white/40">Ara Toplam</span><span className="text-white/70">{fmt(Math.round(subtotal))} ₺</span></div>
              {discP > 0 && <div className="flex justify-between py-1.5 border-b border-white/6"><span className="text-white/40">İndirim (%{discP})</span><span className="text-red-400">-{fmt(Math.round(discAmount))} ₺</span></div>}
              <div className="flex justify-between py-1.5 border-b border-white/6"><span className="text-white/40">KDV (%{taxRate})</span><span className="text-white/70">+{fmt(Math.round(taxAmount))} ₺</span></div>
              <div className="flex justify-between py-2 border border-primary/20 px-3" style={{ clipPath: clip(5), background: "rgba(0,255,65,0.05)" }}>
                <span className="font-black text-white">GENEL TOPLAM</span>
                <span className="font-black text-primary text-sm">{fmt(Math.round(total))} ₺</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Quote list view
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[8px] font-mono text-primary/50 uppercase tracking-[0.3em]">/// FİYAT TEKLİF SİSTEMİ</div>
          <h1 className="font-mono font-black text-2xl tracking-wider">PC TEKLİFLERİ</h1>
        </div>
        <Btn onClick={() => setView("builder")}><Plus className="h-3 w-3 inline mr-1" />Yeni Teklif</Btn>
      </div>

      {/* Stats Strip */}
      {quotes.length > 0 && (() => {
        const approved = quotes.filter(q => q.status === "approved").length;
        const pending = quotes.filter(q => q.status === "draft" || q.status === "sent").length;
        const invoiced = quotes.filter(q => q.status === "invoiced").length;
        const totalVal = quotes.reduce((s, q) => s + (Number(q.total) || 0), 0);
        const approvedVal = quotes.filter(q => q.status === "approved").reduce((s, q) => s + (Number(q.total) || 0), 0);
        const stats = [
          { label: "Toplam Teklif", value: quotes.length, color: "#6b7280" },
          { label: "Onaylanan", value: approved, color: "#00ff41" },
          { label: "Bekleyen", value: pending, color: "#3b82f6" },
          { label: "Faturalandı", value: invoiced, color: "#f59e0b" },
          { label: "Toplam Değer", value: `${(totalVal / 1000).toFixed(0)}K ₺`, color: "#a78bfa", raw: true },
          { label: "Onaylı Değer", value: `${(approvedVal / 1000).toFixed(0)}K ₺`, color: "#00ff41", raw: true },
        ];
        return (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {stats.map(stat => (
              <div key={stat.label} className="border border-white/6 p-3 text-center" style={{ clipPath: "polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))", background: `${stat.color}08` }}>
                <div className="text-sm font-mono font-black" style={{ color: stat.color }}>{stat.raw ? stat.value : stat.value}</div>
                <div className="text-[7px] font-mono text-white/25 uppercase tracking-widest mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Status filters */}
      <div className="flex gap-2 flex-wrap">
        {["all", ...Object.keys(STATUS_MAP)].map(s => {
          const st = STATUS_MAP[s as keyof typeof STATUS_MAP];
          return (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 text-[9px] font-mono font-black uppercase tracking-widest transition-all"
              style={{ clipPath: clip(4), background: statusFilter === s ? `${st?.color ?? "#00ff41"}18` : "rgba(255,255,255,0.04)", border: `1px solid ${statusFilter === s ? (st?.color ?? "#00ff41") + "40" : "rgba(255,255,255,0.08)"}`, color: statusFilter === s ? (st?.color ?? "#00ff41") : "rgba(255,255,255,0.3)" }}>
              {s === "all" ? "Tümü" : st?.label}
            </button>
          );
        })}
      </div>

      {/* Quotes table */}
      <div className="border border-white/6 overflow-hidden" style={{ clipPath: clip(10) }}>
        <table className="w-full text-[10px] font-mono">
          <thead>
            <tr className="border-b border-white/6 bg-white/2">
              {["Teklif No", "Müşteri", "Ürün", "Toplam", "Durum", "Geçerlilik", "İşlem"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-[8px] text-white/25 font-black uppercase tracking-widest">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quotesLoading ? (
              <tr><td colSpan={7} className="text-center py-10 text-white/20">Yükleniyor...</td></tr>
            ) : quotes.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-white/20">Henüz teklif yok — Yeni Teklif oluşturun</td></tr>
            ) : quotes.map(q => {
              const st = STATUS_MAP[q.status] ?? STATUS_MAP.draft;
              return (
                <tr key={q.id} className="border-b border-white/4 hover:bg-white/2 transition-colors group">
                  <td className="px-4 py-2.5 text-primary/80 font-black">{q.quoteNumber}</td>
                  <td className="px-4 py-2.5"><div className="text-white/70 font-black">{q.customerName}</div><div className="text-white/25 text-[8px]">{q.customerEmail}</div></td>
                  <td className="px-4 py-2.5 text-white/40">{q.itemCount ?? "?"} ürün</td>
                  <td className="px-4 py-2.5 font-black text-white/80">{fmt(Math.round(q.total))} ₺</td>
                  <td className="px-4 py-2.5">
                    <select value={q.status} onChange={e => handleStatusChange(q.id, e.target.value)}
                      className="text-[9px] bg-white/4 border border-white/10 text-white/50 outline-none px-2 py-0.5 focus:border-primary/30 transition-colors"
                      style={{ clipPath: clip(4), color: st.color }}>
                      {Object.entries(STATUS_MAP).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-white/40">{q.validUntil ?? "—"}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDelete(q.id)} className="p-1 text-white/20 hover:text-red-400 transition-colors"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
