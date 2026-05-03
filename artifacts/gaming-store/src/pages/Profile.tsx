import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Package, Heart, Settings, Star, TrendingUp, Award, Shield, Bell, Edit3, Check } from "lucide-react";
import { GamingProfileCard } from "@/components/GamingProfileCard";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { OrderTimelineStepper } from "@/components/OrderTimelineStepper";
import { ProgressRing } from "@/components/ProgressRing";
import { GamerTagBadge } from "@/components/GamertTagBadge";
import { PageHero } from "@/components/PageHero";
import { RatingStars } from "@/components/RatingStars";
import { CyberDivider } from "@/components/CyberDivider";
import { ShoppingMilestone } from "@/components/ShoppingMilestone";
import { HeatmapCalendar } from "@/components/HeatmapCalendar";
import { CyberTerminal } from "@/components/CyberTerminal";
import { CyberWallet } from "@/components/CyberWallet";
import { CyberBadgeCollection } from "@/components/CyberBadgeCollection";
import { CyberInventoryGrid } from "@/components/CyberInventoryGrid";
import { CyberReferralPanel } from "@/components/CyberReferralPanel";
import { CyberLoyaltyProgress } from "@/components/CyberLoyaltyProgress";
import { CyberPointsShop } from "@/components/CyberPointsShop";
import { CyberGamingStats } from "@/components/CyberGamingStats";
import { CyberWishlistPanel } from "@/components/CyberWishlistPanel";
import { CyberPriceDropAlert } from "@/components/CyberPriceDropAlert";
import { CyberMilestoneTracker } from "@/components/CyberMilestoneTracker";
import { CyberCouponVault } from "@/components/CyberCouponVault";
import { CyberRecentlyViewed } from "@/components/CyberRecentlyViewed";
import { CyberYouMightLike } from "@/components/CyberYouMightLike";

const clip = (s = 8) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const TABS = [
  { id: "overview", label: "Genel Bakış", icon: User },
  { id: "orders", label: "Siparişlerim", icon: Package },
  { id: "wishlist", label: "Favorilerim", icon: Heart },
  { id: "achievements", label: "Başarımlar", icon: Award },
  { id: "settings", label: "Ayarlar", icon: Settings },
];

const MOCK_ORDERS = [
  { id: "TG-20240812", status: "delivered" as const, total: 54999, items: 2, date: "12 Ağu 2024", products: ["RTX 4090", "DDR5 64GB"] },
  { id: "TG-20240731", status: "shipped" as const, total: 18499, items: 1, date: "31 Tem 2024", products: ["ASUS ROG Swift OLED"] },
  { id: "TG-20240715", status: "processing" as const, total: 9999, items: 3, date: "15 Tem 2024", products: ["Samsung 4TB SSD", "2 diğer ürün"] },
  { id: "TG-20240628", status: "cancelled" as const, total: 12499, items: 1, date: "28 Haz 2024", products: ["Corsair H170i Elite"] },
];

const MOCK_ACHIEVEMENTS = [
  { icon: Package, label: "İlk Alım", sub: "İlk siparişini verdin!", color: "#fbbf24", unlocked: true, date: "Mar 2024" },
  { icon: TrendingUp, label: "Sadık Alıcı", sub: "5+ sipariş verdin", color: "#00ff41", unlocked: true, date: "Haz 2024" },
  { icon: Star, label: "İnceleme Yazarı", sub: "3+ ürün yorumladın", color: "#00c8ff", unlocked: true, date: "Tem 2024" },
  { icon: Award, label: "Platinum Üye", sub: "50K₺+ harcama", color: "#a78bfa", unlocked: true, date: "Ağu 2024" },
  { icon: Shield, label: "Güvenilir Alıcı", sub: "0 iptal, 0 sorun", color: "#34d399", unlocked: false, date: null },
  { icon: Bell, label: "Fırsat Avcısı", sub: "5+ flash satış aldın", color: "#f97316", unlocked: false, date: null },
];

export function Profile() {
  const [activeTab, setActiveTab] = useState("overview");
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState("Gamer#1337");

  return (
    <div className="min-h-screen">
      <PageHero
        badge="HESABIM"
        title="Profil"
        subtitle="Sipariş geçmişin, başarımların ve hesap ayarların"
        color="#a78bfa"
        icon={<User className="h-2.5 w-2.5" />}
        stats={[
          { label: "Sipariş", value: "24" },
          { label: "Harcama", value: "₺186K" },
          { label: "Başarım", value: "4/6" },
        ]}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            <GamingProfileCard username={name} />
            {/* Gamer Tag Badge */}
            <div className="flex justify-center">
              <GamerTagBadge tier="gold" xp={720} xpMax={1000} size="md" />
            </div>
            {/* Tabs */}
            <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 border-b border-white/4 last:border-0 transition-all text-left"
                  style={{ background: activeTab === tab.id ? "rgba(167,139,250,0.06)" : "transparent" }}>
                  <tab.icon className="h-3.5 w-3.5 shrink-0" style={{ color: activeTab === tab.id ? "#a78bfa" : "rgba(255,255,255,0.2)" }} />
                  <span className="text-[9px] font-mono font-black uppercase tracking-wider"
                    style={{ color: activeTab === tab.id ? "#a78bfa" : "rgba(255,255,255,0.3)" }}>
                    {tab.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                  {/* Stats with ProgressRings */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: "Toplam Sipariş", value: "24", color: "#00ff41", ring: 24, max: 50 },
                      { label: "Toplam Harcama", value: "₺186K", color: "#a78bfa", ring: 186, max: 300 },
                      { label: "Ortalama Puan", value: "4.8★", color: "#fbbf24", ring: 4.8, max: 5 },
                      { label: "Kazanılan İndirim", value: "₺12.4K", color: "#00c8ff", ring: 12.4, max: 30 },
                    ].map(s => (
                      <div key={s.label} className="border border-white/6 bg-[#080808] p-4 flex flex-col items-center gap-2" style={{ clipPath: clip(10) }}>
                        <ProgressRing value={s.ring} max={s.max} size={56} strokeWidth={4} color={s.color} label={s.value} />
                        <div className="text-[7px] font-mono text-white/20 uppercase tracking-widest text-center">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  {/* Coupon Vault */}
                  <CyberCouponVault />

                  {/* Recently Viewed */}
                  <CyberRecentlyViewed />

                  {/* You Might Like */}
                  <CyberYouMightLike />

                  {/* Wallet */}
                  <CyberWallet />

                  {/* Recent orders preview */}
                  <div>
                    <CyberDivider label="SON SİPARİŞLER" color="#a78bfa" />
                    <div className="space-y-2 mt-3">
                      {MOCK_ORDERS.slice(0, 3).map(o => (
                        <div key={o.id} className="flex items-center gap-3 p-3 border border-white/5 bg-[#080808]" style={{ clipPath: clip(8) }}>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[9px] font-mono font-black text-white/40">{o.id}</span>
                              <span className="text-[7px] font-mono text-white/15">{o.date}</span>
                            </div>
                            <div className="text-[8px] font-mono text-white/25">{o.products.join(", ")}</div>
                          </div>
                          <OrderStatusBadge status={o.status} size="sm" />
                          <div className="font-mono font-black text-sm text-white/50 shrink-0">₺{o.total.toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "orders" && (
                <motion.div key="orders" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                  <CyberDivider label="TÜM SİPARİŞLERİM" color="#00ff41" />
                  {MOCK_ORDERS.map(o => (
                    <div key={o.id} className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(10) }}>
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/4 bg-white/1">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono font-black text-white/40">{o.id}</span>
                            <span className="text-[7px] font-mono text-white/15">{o.date}</span>
                          </div>
                        </div>
                        <OrderStatusBadge status={o.status} />
                        <div className="font-mono font-black text-base text-primary">₺{o.total.toLocaleString()}</div>
                      </div>
                      <div className="px-4 py-3 space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {o.products.map((p, i) => (
                            <span key={i} className="text-[8px] font-mono text-white/25 px-2 py-1 bg-white/4 border border-white/6"
                              style={{ clipPath: clip(4) }}>{p}</span>
                          ))}
                        </div>
                        {o.status !== "cancelled" && (
                          <OrderTimelineStepper status={o.status} />
                        )}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === "achievements" && (
                <motion.div key="achievements" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <CyberDivider label="BAŞARIMLARIM" color="#fbbf24" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                    {MOCK_ACHIEVEMENTS.map(a => (
                      <motion.div key={a.label}
                        whileHover={{ scale: a.unlocked ? 1.01 : 1 }}
                        className="flex items-center gap-4 p-4 border bg-[#080808]"
                        style={{ clipPath: clip(10), borderColor: a.unlocked ? `${a.color}25` : "rgba(255,255,255,0.05)", opacity: a.unlocked ? 1 : 0.4 }}>
                        <div className="w-12 h-12 flex items-center justify-center border shrink-0"
                          style={{ clipPath: clip(7), borderColor: a.unlocked ? `${a.color}40` : "rgba(255,255,255,0.1)", background: a.unlocked ? `${a.color}10` : "transparent" }}>
                          <a.icon className="h-5 w-5" style={{ color: a.unlocked ? a.color : "rgba(255,255,255,0.2)" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-mono font-black text-sm text-white/60">{a.label}</div>
                          <div className="text-[8px] font-mono text-white/20 mt-0.5">{a.sub}</div>
                          {a.date && <div className="text-[7px] font-mono text-white/10 mt-1">{a.date}'de kazanıldı</div>}
                        </div>
                        {a.unlocked && <Check className="h-4 w-4 shrink-0" style={{ color: a.color }} />}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === "settings" && (
                <motion.div key="settings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                  <CyberDivider label="HESAP AYARLARI" color="#a78bfa" />
                  <div className="border border-white/6 bg-[#080808] overflow-hidden" style={{ clipPath: clip(12) }}>
                    <div className="px-4 py-3 border-b border-white/5 bg-white/1">
                      <span className="text-[8px] font-mono font-black text-white/25 uppercase tracking-widest">KİŞİSEL BİLGİLER</span>
                    </div>
                    <div className="p-4 space-y-4">
                      {/* Username */}
                      <div>
                        <label className="text-[7px] font-mono text-white/15 uppercase tracking-widest block mb-1.5">Kullanıcı Adı</label>
                        <div className="flex gap-2">
                          {editingName ? (
                            <>
                              <input type="text" value={name} onChange={e => setName(e.target.value)}
                                className="flex-1 bg-white/4 border border-primary/30 px-3 py-2 text-[10px] font-mono text-white outline-none"
                                style={{ clipPath: clip(5) }} />
                              <button onClick={() => setEditingName(false)}
                                className="px-3 py-2 font-mono font-black text-[8px] uppercase text-black bg-primary"
                                style={{ clipPath: clip(5) }}>
                                <Check className="h-3 w-3" />
                              </button>
                            </>
                          ) : (
                            <>
                              <div className="flex-1 bg-white/2 border border-white/8 px-3 py-2 text-[10px] font-mono text-white/50"
                                style={{ clipPath: clip(5) }}>{name}</div>
                              <button onClick={() => setEditingName(true)}
                                className="px-3 py-2 border border-white/10 hover:border-white/20 transition-all"
                                style={{ clipPath: clip(5) }}>
                                <Edit3 className="h-3 w-3 text-white/25" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {/* Notifications */}
                      <div>
                        <label className="text-[7px] font-mono text-white/15 uppercase tracking-widest block mb-2">Bildirim Tercihleri</label>
                        {[
                          { label: "Sipariş güncellemeleri", checked: true },
                          { label: "Flash satış bildirimleri", checked: true },
                          { label: "Fiyat düşüşü bildirimleri", checked: false },
                          { label: "Bülten e-postası", checked: false },
                        ].map(n => (
                          <div key={n.label} className="flex items-center justify-between py-2 border-b border-white/4 last:border-0">
                            <span className="text-[9px] font-mono text-white/30">{n.label}</span>
                            <div className="w-8 h-4 relative cursor-pointer"
                              style={{ background: n.checked ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)", borderRadius: 0, clipPath: clip(3) }}>
                              <div className="absolute top-0.5 h-3 w-3 transition-all"
                                style={{ left: n.checked ? "calc(100% - 14px)" : 2, background: n.checked ? "#00ff41" : "rgba(255,255,255,0.2)", clipPath: clip(2) }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {(activeTab === "wishlist") && (
                <motion.div key="wishlist" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <CyberDivider label="FAVORİLERİM" color="#ec4899" />
                  <div className="mt-4 text-center py-12 text-[9px] font-mono text-white/15">
                    Favori ürünlerin için <a href="/wishlist" className="text-primary/60 underline">Favoriler sayfasını</a> ziyaret et.
                  </div>
                </motion.div>
              )}

              {activeTab === "overview" && (
                <div className="mt-6 space-y-6">
                  <CyberLoyaltyProgress currentSpend={23500} />
                  <ShoppingMilestone currentSpend={2350} />
                  <CyberBadgeCollection />
                  <CyberInventoryGrid />
                  <CyberReferralPanel />
                  <CyberPointsShop />
                  <CyberGamingStats />
                  <CyberWishlistPanel />
                  <CyberPriceDropAlert />
                  <CyberMilestoneTracker />
                  <HeatmapCalendar title="Alışveriş Aktivitem" color="#00ff41" />
                  <CyberTerminal title="KULLANICI_LOG" lines={[
                    "Profil yüklendi: CYBER_PLAYER_42",
                    "Sipariş geçmişi: 4 sipariş bulundu",
                    "Wishlist: 7 ürün kaydedildi",
                    "Puan bakiyesi: 2,450 XP",
                    "Rozet: ALTIN seviyeye ulaşıldı!",
                    "Son giriş: 2 saat önce",
                    "Güvenlik durumu: [OK]",
                  ]} />
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
