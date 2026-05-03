import { useState } from "react";
import { motion } from "framer-motion";
import { Users, MessageSquare, Trophy, Flame, Heart, Star, Share2, ThumbsUp } from "lucide-react";
import { UserLevelBadge } from "@/components/UserLevelBadge";
import { AvatarRankCard } from "@/components/AvatarRankCard";
import { GlowBorderCard } from "@/components/GlowBorderCard";
import { SocialSharePanel } from "@/components/SocialSharePanel";
import { GamingPodcast } from "@/components/GamingPodcast";
import { RealTimeOrderMap } from "@/components/RealTimeOrderMap";
import { MobileGameCard } from "@/components/MobileGameCard";
import { CyberProductTimeline } from "@/components/CyberProductTimeline";
import { CyberTagCloud } from "@/components/CyberTagCloud";
import { CyberSocialFeed } from "@/components/CyberSocialFeed";
import { CyberMapHeatmap } from "@/components/CyberMapHeatmap";
import { CyberLeaderboard } from "@/components/CyberLeaderboard";
import { CyberNotificationFeed } from "@/components/CyberNotificationFeed";
import { CyberBuildsShowcase } from "@/components/CyberBuildsShowcase";

const clip = (s = 10) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

const POSTS = [
  {
    id: 1, author: "CyberGamer_TR", level: 42, content: "RTX 4090 ile oyun deneyimim inanılmaz! 4K 144fps'de hiçbir titreme yok. Tekden'den aldım, süper paketleme!",
    likes: 234, comments: 18, time: "2s önce", tag: "İNCELEME", tagColor: "#00ff41",
  },
  {
    id: 2, author: "ProSetup_Ahmet", level: 28, content: "Yeni gaming kurulumumu tamamladım. Ryzen 9 7950X + RTX 4080 + 64GB DDR5. Toplamda ₺87,000 ama hiç pişman değilim! 🔥",
    likes: 891, comments: 67, time: "5s önce", tag: "SETUP", tagColor: "#00d4ff",
  },
  {
    id: 3, author: "EsportsQueen_Elif", level: 67, content: "VALORANT turnuvasında ilk 10'a girdim! Razer klavye ve mouse birlikte çok iyi. Gecikme yok, tepki süresi mükemmel.",
    likes: 1204, comments: 93, time: "1s önce", tag: "E-SPOR", tagColor: "#a78bfa",
  },
  {
    id: 4, author: "TechReviewer_Can", level: 55, content: "Samsung 990 Pro 2TB SSD incelemesi yaptım. Okuma 7,450MB/s. Tekden'den gelen ürün mühürlüydü ve hızlıca teslim edildi.",
    likes: 445, comments: 32, time: "3s önce", tag: "TEKNOLOJİ", tagColor: "#ff6b00",
  },
];

const TOP_MEMBERS = [
  { rank: 1, name: "xXProGamer_İstanbul", points: 12450, level: 87, badge: "🥇" },
  { rank: 2, name: "TechWizard_Ankara", points: 10230, level: 74, badge: "🥈" },
  { rank: 3, name: "CyberQueen_TR", points: 9810, level: 71, badge: "🥉" },
  { rank: 4, name: "RTX_Master", points: 8654, level: 63, badge: "#4" },
  { rank: 5, name: "GameLord_Izmir", points: 7982, level: 59, badge: "#5" },
];

export function Community() {
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<"tüm" | "inceleme" | "setup" | "e-spor">("tüm");

  const toggleLike = (id: number) => {
    setLikedPosts(s => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const filteredPosts = POSTS.filter(p =>
    filter === "tüm" || p.tag.toLowerCase() === filter
  );

  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="text-[9px] font-mono text-primary/50 uppercase tracking-[0.4em] mb-2">/// TEKDEN TOPLULUĞU</div>
        <h1 className="font-mono font-black text-4xl md:text-5xl tracking-wider text-white mb-2">
          <Users className="inline-block mr-3 mb-1 text-primary" size={36} />
          TOPLULUK
        </h1>
        <p className="text-white/30 text-sm">Gaming tutkunlarıyla buluş, deneyimlerini paylaş</p>
      </motion.div>

      {/* Stats bar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-4 gap-3 mb-8">
        {[
          { label: "Üye", value: "48,291", icon: Users, color: "#00ff41" },
          { label: "Gönderi", value: "127,450", icon: MessageSquare, color: "#00d4ff" },
          { label: "Şampiyon", value: "2,341", icon: Trophy, color: "#f59e0b" },
          { label: "Aktif Şu An", value: "891", icon: Flame, color: "#ff6b00" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="border border-white/8 bg-[#060606] p-3 text-center" style={{ clipPath: clip(8) }}>
            <Icon className="h-4 w-4 mx-auto mb-1" style={{ color }} />
            <div className="text-xl font-black font-mono" style={{ color, fontFamily: "'Barlow Condensed',sans-serif" }}>{value}</div>
            <div className="text-[7px] font-mono text-white/25 uppercase">{label}</div>
          </div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter */}
          <div className="flex gap-2 flex-wrap mb-2">
            {(["tüm", "inceleme", "setup", "e-spor"] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-4 py-1.5 text-[9px] font-black uppercase tracking-wider border transition-all"
                style={{
                  clipPath: clip(5),
                  background: filter === f ? "rgba(0,255,65,0.1)" : "transparent",
                  borderColor: filter === f ? "rgba(0,255,65,0.4)" : "rgba(255,255,255,0.08)",
                  color: filter === f ? "#00ff41" : "rgba(255,255,255,0.3)",
                }}>
                {f}
              </button>
            ))}
          </div>

          {filteredPosts.map((post, i) => (
            <motion.div key={post.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}>
              <GlowBorderCard color={post.tagColor} className="bg-[#060606]">
                <div className="p-4 space-y-3">
                  {/* Author */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 flex items-center justify-center bg-primary/10 border border-primary/20 text-sm"
                        style={{ clipPath: clip(4) }}>
                        {post.author[0]}
                      </div>
                      <div>
                        <div className="text-[10px] font-black text-white/70" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{post.author}</div>
                        <div className="text-[7px] font-mono text-white/25">Seviye {post.level} · {post.time}</div>
                      </div>
                    </div>
                    <span className="text-[7px] font-black px-2 py-0.5 border uppercase"
                      style={{ color: post.tagColor, borderColor: `${post.tagColor}30`, background: `${post.tagColor}10` }}>
                      {post.tag}
                    </span>
                  </div>

                  {/* Content */}
                  <p className="text-[10px] font-mono text-white/50 leading-relaxed">{post.content}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-1 border-t border-white/5">
                    <button onClick={() => toggleLike(post.id)}
                      className="flex items-center gap-1.5 text-[8px] font-mono transition-colors"
                      style={{ color: likedPosts.has(post.id) ? "#ff00aa" : "rgba(255,255,255,0.25)" }}>
                      <Heart className={`h-3 w-3 ${likedPosts.has(post.id) ? "fill-current" : ""}`} />
                      {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                    </button>
                    <button className="flex items-center gap-1.5 text-[8px] font-mono text-white/25 hover:text-white/50 transition-colors">
                      <MessageSquare className="h-3 w-3" /> {post.comments}
                    </button>
                    <div className="ml-auto">
                      <SocialSharePanel compact title={post.content.slice(0, 80)} />
                    </div>
                  </div>
                </div>
              </GlowBorderCard>
            </motion.div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Top members */}
          <div className="border border-white/8 bg-[#060606]" style={{ clipPath: clip(10) }}>
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-white/60" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>
                Top Üyeler
              </span>
            </div>
            <div className="p-3 space-y-2">
              {TOP_MEMBERS.map((m, i) => (
                <motion.div key={m.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-2.5 p-2 border border-white/5 hover:border-white/10 transition-all"
                  style={{ clipPath: clip(5) }}>
                  <div className="text-sm font-black shrink-0">{m.badge}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[9px] font-bold text-white/65 truncate" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{m.name}</div>
                    <div className="text-[7px] font-mono text-white/25">Lv.{m.level} · {m.points.toLocaleString("tr-TR")} puan</div>
                  </div>
                  <UserLevelBadge level={m.level} xp={m.points % 1000} nextLevelXp={1000} compact />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Join CTA */}
          <div className="border border-primary/20 bg-primary/5 p-5 text-center" style={{ clipPath: clip(10) }}>
            <Star className="h-6 w-6 text-primary mx-auto mb-2" />
            <div className="text-sm font-black text-primary mb-1" style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Topluluğa Katıl!</div>
            <div className="text-[8px] font-mono text-white/30 mb-3">Her paylaşımda puan kazan, ödüller kazan</div>
            <button className="w-full py-2 text-[9px] font-black uppercase tracking-wide text-black bg-primary hover:bg-primary/90 transition-all"
              style={{ clipPath: clip(5), fontFamily: "'Barlow Condensed',sans-serif" }}>
              Hesap Oluştur →
            </button>
          </div>

          {/* Timeline */}
          <CyberProductTimeline />

          {/* Real time order map */}
          <RealTimeOrderMap />

          {/* Podcast */}
          <GamingPodcast />

          {/* Mobile games */}
          <MobileGameCard />

          {/* Tag cloud */}
          <CyberTagCloud />

          {/* Social feed */}
          <CyberSocialFeed />

          {/* Map heatmap */}
          <CyberMapHeatmap />

          {/* Leaderboard */}
          <CyberLeaderboard />

          {/* Notification Feed */}
          <CyberNotificationFeed />

          {/* Builds Showcase */}
          <CyberBuildsShowcase />
        </div>
      </div>
    </div>
  );
}
