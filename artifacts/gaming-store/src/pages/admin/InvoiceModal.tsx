import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X, Printer, Download } from "lucide-react";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;
const fmt = (n: number) => n.toLocaleString("tr-TR");

interface InvoiceOrder {
  id: string;
  invoiceNumber?: string;
  customerName: string;
  customerEmail?: string;
  address?: string;
  district?: string;
  city?: string;
  phone?: string;
  taxId?: string;
  paymentMethod?: string;
  status?: string;
  itemList?: Array<{ name: string; brand: string; price: number; qty: number; subtotal: number }>;
  subtotal?: number;
  tax?: number;
  total: number;
  createdAt?: string;
  trackingNumber?: string;
}

interface Props {
  order: InvoiceOrder;
  onClose: () => void;
}

export function InvoiceModal({ order, onClose }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  const invoiceNo = order.invoiceNumber ?? `FTR-${order.id.replace("TGM-", "")}`;
  const invoiceDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" })
    : new Date().toLocaleDateString("tr-TR", { year: "numeric", month: "long", day: "numeric" });
  const subtotal = order.subtotal ?? Math.round(order.total / 1.2);
  const tax = order.tax ?? Math.round(order.total - subtotal);
  const items = order.itemList ?? [];

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const html = content.innerHTML;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8" />
        <title>Fatura ${invoiceNo}</title>
        <style>
          * { margin:0; padding:0; box-sizing:border-box; }
          body { font-family: 'Courier New', monospace; background:#fff; color:#111; padding:40px; font-size:12px; }
          .inv-header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #111; padding-bottom:20px; margin-bottom:24px; }
          .brand { font-size:24px; font-weight:900; letter-spacing:4px; }
          .brand span { color:#00c035; }
          .inv-meta { text-align:right; }
          .inv-no { font-size:18px; font-weight:900; }
          .section-title { font-size:9px; font-weight:900; text-transform:uppercase; letter-spacing:3px; color:#666; margin-bottom:8px; }
          .grid2 { display:grid; grid-template-columns:1fr 1fr; gap:24px; margin-bottom:24px; }
          table { width:100%; border-collapse:collapse; margin-bottom:16px; }
          thead tr { background:#111; color:#fff; }
          th { padding:8px 12px; font-size:9px; font-weight:900; text-transform:uppercase; letter-spacing:2px; text-align:left; }
          td { padding:8px 12px; border-bottom:1px solid #eee; }
          .totals { width:280px; margin-left:auto; }
          .totals tr td { padding:5px 12px; }
          .totals .grand { font-weight:900; font-size:14px; border-top:2px solid #111; }
          .footer { margin-top:40px; padding-top:16px; border-top:1px solid #ddd; font-size:10px; color:#888; text-align:center; }
          .badge { display:inline-block; padding:2px 8px; font-size:9px; font-weight:900; text-transform:uppercase; }
        </style>
      </head>
      <body>
        <div class="inv-header">
          <div>
            <div class="brand">TEKDEN<span>GAMING</span></div>
            <div style="margin-top:8px;font-size:11px;color:#555;line-height:1.6;">
              Atatürk Cad. No:42, Şişli / İstanbul<br/>
              Tel: 0212 555 00 42 | info@tekdengaming.com<br/>
              www.tekdengaming.com | VKN: 1234567890
            </div>
          </div>
          <div class="inv-meta">
            <div class="inv-no">FATURA</div>
            <div style="font-size:13px;font-weight:700;margin:4px 0;">${invoiceNo}</div>
            <div style="color:#555;">${invoiceDate}</div>
            ${order.trackingNumber ? `<div style="margin-top:8px;font-size:10px;color:#555;">Kargo: ${order.trackingNumber}</div>` : ""}
          </div>
        </div>

        <div class="grid2">
          <div>
            <div class="section-title">Fatura Adresi</div>
            <div style="font-weight:700;font-size:13px;">${order.customerName}</div>
            ${order.address ? `<div style="color:#555;margin-top:4px;line-height:1.6;">${order.address}<br/>${order.district ?? ""} / ${order.city ?? ""}</div>` : ""}
            ${order.phone ? `<div style="color:#555;margin-top:4px;">Tel: ${order.phone}</div>` : ""}
            ${order.customerEmail ? `<div style="color:#555;">E: ${order.customerEmail}</div>` : ""}
            ${order.taxId ? `<div style="color:#555;margin-top:4px;">VKN/TC: ${order.taxId}</div>` : ""}
          </div>
          <div>
            <div class="section-title">Sipariş Bilgisi</div>
            <table style="margin:0;">
              <tr><td style="border:none;color:#555;padding:3px 0;">Sipariş No:</td><td style="border:none;font-weight:700;padding:3px 0;">${order.id}</td></tr>
              <tr><td style="border:none;color:#555;padding:3px 0;">Ödeme:</td><td style="border:none;padding:3px 0;">${order.paymentMethod ?? "—"}</td></tr>
              <tr><td style="border:none;color:#555;padding:3px 0;">Tarih:</td><td style="border:none;padding:3px 0;">${invoiceDate}</td></tr>
            </table>
          </div>
        </div>

        <table>
          <thead><tr><th>#</th><th>Ürün Adı</th><th>Marka</th><th style="text-align:right;">Birim Fiyat</th><th style="text-align:center;">Adet</th><th style="text-align:right;">Ara Toplam</th></tr></thead>
          <tbody>
            ${items.length > 0 ? items.map((item, i) => `
              <tr>
                <td style="color:#888;">${i + 1}</td>
                <td style="font-weight:700;">${item.name}</td>
                <td style="color:#888;">${item.brand}</td>
                <td style="text-align:right;">${fmt(item.price)} ₺</td>
                <td style="text-align:center;">${item.qty}</td>
                <td style="text-align:right;font-weight:700;">${fmt(item.subtotal)} ₺</td>
              </tr>
            `).join("") : `<tr><td colspan="6" style="text-align:center;color:#888;padding:20px;">Ürün bilgisi yok</td></tr>`}
          </tbody>
        </table>

        <table class="totals">
          <tr><td style="color:#555;">Ara Toplam:</td><td style="text-align:right;">${fmt(subtotal)} ₺</td></tr>
          <tr><td style="color:#555;">KDV (%20):</td><td style="text-align:right;">${fmt(tax)} ₺</td></tr>
          <tr class="grand"><td>TOPLAM:</td><td style="text-align:right;color:#00c035;">${fmt(order.total)} ₺</td></tr>
        </table>

        <div class="footer">
          Bu belge TEKDEN GAMING tarafından elektronik ortamda düzenlenmiştir.<br/>
          Tekden Bilişim ve Elektronik Tic. Ltd. Şti. | Vergi Dairesi: Şişli | VKN: 1234567890<br/>
          İade ve garanti işlemleri için: iade@tekdengaming.com | 0212 555 00 43
        </div>
      </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 400);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-4xl max-h-[95vh] overflow-y-auto bg-white text-[#111]"
        style={{ clipPath: clip(14) }}
      >
        {/* Admin toolbar */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#111] text-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="text-[8px] font-mono text-white/40 uppercase tracking-widest">/// FATURA ÖNİZLEME</div>
            <span className="font-mono font-black text-sm text-primary">{invoiceNo}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-widest bg-primary/15 border border-primary/40 text-primary hover:bg-primary/25 transition-colors" style={{ clipPath: clip(5) }}>
              <Printer className="h-3 w-3" /> Yazdır / PDF
            </button>
            <button onClick={onClose} className="p-1 text-white/30 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
          </div>
        </div>

        {/* Invoice body */}
        <div ref={printRef} className="p-10 bg-white">
          {/* Header */}
          <div className="flex items-start justify-between border-b-4 border-[#111] pb-6 mb-8">
            <div>
              <div className="font-black text-3xl tracking-[6px] text-[#111]">TEKDEN<span className="text-[#00c035]">GAMING</span></div>
              <div className="mt-3 text-[11px] text-gray-500 leading-relaxed">
                Atatürk Cad. No:42, Şişli / İstanbul<br />
                Tel: 0212 555 00 42 | info@tekdengaming.com<br />
                www.tekdengaming.com | VKN: 1234567890
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black tracking-wider text-[#111]">FATURA</div>
              <div className="text-lg font-black mt-1 text-gray-700">{invoiceNo}</div>
              <div className="text-[12px] text-gray-500 mt-1">{invoiceDate}</div>
              {order.trackingNumber && (
                <div className="text-[10px] text-gray-400 mt-2">Kargo Takip: {order.trackingNumber}</div>
              )}
            </div>
          </div>

          {/* Billing + Order info */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <div className="text-[9px] font-black uppercase tracking-[3px] text-gray-400 mb-3">FATURA ADRESİ</div>
              <div className="font-black text-[15px] text-[#111]">{order.customerName}</div>
              {order.address && <div className="text-[12px] text-gray-500 mt-1.5 leading-relaxed">{order.address}<br />{order.district} / {order.city}</div>}
              {order.phone && <div className="text-[12px] text-gray-500 mt-1">Tel: {order.phone}</div>}
              {order.customerEmail && <div className="text-[12px] text-gray-500">{order.customerEmail}</div>}
              {order.taxId && <div className="text-[12px] text-gray-400 mt-1">VKN/TC: {order.taxId}</div>}
            </div>
            <div>
              <div className="text-[9px] font-black uppercase tracking-[3px] text-gray-400 mb-3">SİPARİŞ BİLGİSİ</div>
              <table className="text-[12px] w-full">
                <tbody>
                  {[
                    ["Sipariş No", order.id],
                    ["Ödeme Yöntemi", order.paymentMethod ?? "—"],
                    ["Fatura Tarihi", invoiceDate],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td className="py-1 text-gray-500 pr-4">{k}:</td>
                      <td className="py-1 font-bold text-[#111]">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Items table */}
          <table className="w-full mb-0 border-collapse">
            <thead>
              <tr className="bg-[#111] text-white">
                {["#", "Ürün Adı", "Marka", "Birim Fiyat", "Adet", "Ara Toplam"].map((h, i) => (
                  <th key={h} className={`py-2.5 px-3 text-[9px] font-black uppercase tracking-[2px] ${i > 2 ? "text-right" : "text-left"}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? items.map((item, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                  <td className="py-2.5 px-3 text-[11px] text-gray-400">{i + 1}</td>
                  <td className="py-2.5 px-3 text-[12px] font-bold text-[#111]">{item.name}</td>
                  <td className="py-2.5 px-3 text-[11px] text-gray-500">{item.brand}</td>
                  <td className="py-2.5 px-3 text-[12px] text-right text-[#111]">{fmt(item.price)} ₺</td>
                  <td className="py-2.5 px-3 text-[12px] text-center text-[#111]">{item.qty}</td>
                  <td className="py-2.5 px-3 text-[12px] text-right font-bold text-[#111]">{fmt(item.subtotal)} ₺</td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="py-6 text-center text-[12px] text-gray-400">Ürün bilgisi mevcut değil</td></tr>
              )}
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end mt-0 border-t border-gray-200">
            <div className="w-72 mt-4">
              {[
                { label: "Ara Toplam (KDV Hariç)", value: fmt(subtotal) + " ₺", light: true },
                { label: "KDV (%20)", value: fmt(tax) + " ₺", light: true },
              ].map(r => (
                <div key={r.label} className="flex justify-between py-1.5 text-[12px]">
                  <span className="text-gray-500">{r.label}</span>
                  <span className="text-[#111]">{r.value}</span>
                </div>
              ))}
              <div className="flex justify-between py-3 text-[16px] font-black border-t-2 border-[#111] mt-1">
                <span>GENEL TOPLAM</span>
                <span className="text-[#00c035]">{fmt(order.total)} ₺</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 pt-4 border-t border-gray-200 text-[10px] text-gray-400 text-center leading-relaxed">
            Bu belge TEKDEN GAMING tarafından elektronik ortamda düzenlenmiştir.<br />
            Tekden Bilişim ve Elektronik Tic. Ltd. Şti. | Vergi Dairesi: Şişli | VKN: 1234567890<br />
            İade ve garanti işlemleri için: iade@tekdengaming.com | Tel: 0212 555 00 43
          </div>
        </div>
      </motion.div>
    </div>
  );
}
