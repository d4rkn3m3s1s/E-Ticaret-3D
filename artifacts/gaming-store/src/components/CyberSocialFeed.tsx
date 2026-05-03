import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Share2, Repeat2, Bookmark } from "lucide-react";

interface Post {
  id: number;
  user: string;
  handle: string;
  avatar: string;
  time: string;
  text: string;
  likes: number;
  comments: number;
  shares: number;
  tags?: string[];
  media?: string;
}

const POSTS: Post[] = [
  {
    id: 1, user: "Ahmet Kaya", handle: "@ahmet_gamer", avatar: "🎮", time: "3dk",
    text: "Tekden'den aldığım RTX 4090 geldi! Unboxing videosunu paylaşacağım. Kutu kalitesi muhteşem 🔥",
    likes: 247, comments: 34, shares: 12,
    tags: ["#RTX4090", "#Gaming", "#Tekden"],
    media: "📦",
  },
  {
    id: 2, user: "Zeynep Arslan", handle: "@zeytech", avatar: "💻", time: "15dk",
    text: "Aynı gün kargo dediyseler saat 11'de sipariş verdim, 14:30'da elime geçti. Beklentileri nasıl da aştılar 👏",
    likes: 189, comments: 28, shares: 8,
    tags: ["#Kargo", "#HızlıTeslimat"],
  },
  {
    id: 3, user: "Emre Doğan", handle: "@emre_builds", avatar: "🔧", time: "1s",
    text: "Gaming setup'ım tamamlandı! Tüm parçalar Tekden'den — RTX 4080 Super + Ryzen 9 7900X + 32GB DDR5 👾",
    likes: 512, comments: 67, shares: 43,
    tags: ["#PCBuild", "#GamingSetup"],
    media: "🖥️",
  },
];

const clip = (s = 5) => `polygon(0 0,calc(100% - ${s}px) 0,100% ${s}px,100% 100%,${s}px 100%,0 calc(100% - ${s}px))`;

export function CyberSocialFeed() {
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState<Set<number>>(new Set());

  const toggleLike = (id: number) => setLiked(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleSave = (id: number) => setSaved(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <div className="border border-white/8 bg-[#060606] overflow-hidden" style={{ clipPath: clip(12) }}>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-black/40">
        <MessageCircle className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-black uppercase tracking-widest text-white/60"
          style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>Topluluk Akışı</span>
        <div className="ml-auto flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="text-[7px] font-mono text-white/20">Canlı</span>
        </div>
      </div>

      <div className="divide-y divide-white/4">
        {POSTS.map((post, i) => (
          <motion.div key={post.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-4 hover:bg-white/1 transition-colors">

            {/* Header */}
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-8 h-8 flex items-center justify-center border border-white/8 text-lg"
                style={{ clipPath: clip(5) }}>
                {post.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-black text-white/70"
                    style={{ fontFamily: "'Barlow Condensed',sans-serif" }}>{post.user}</span>
                  <span className="text-[7px] font-mono text-white/20">{post.handle}</span>
                </div>
                <span className="text-[6px] font-mono text-white/15">{post.time} önce</span>
              </div>
            </div>

            {/* Content */}
            <p className="text-[8px] font-mono text-white/50 leading-relaxed mb-2">{post.text}</p>

            {/* Media */}
            {post.media && (
              <div className="mb-2 p-4 border border-white/6 bg-white/2 text-center text-3xl"
                style={{ clipPath: clip(6) }}>
                {post.media}
              </div>
            )}

            {/* Tags */}
            {post.tags && (
              <div className="flex flex-wrap gap-1 mb-3">
                {post.tags.map(tag => (
                  <span key={tag} className="text-[7px] font-mono text-primary/60 hover:text-primary cursor-pointer transition-colors">{tag}</span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3">
              <button onClick={() => toggleLike(post.id)}
                className="flex items-center gap-1 text-[7px] font-mono transition-colors hover:text-red-400"
                style={{ color: liked.has(post.id) ? "#ef4444" : "rgba(255,255,255,0.2)" }}>
                <Heart className="h-3 w-3" style={{ fill: liked.has(post.id) ? "#ef4444" : "transparent" }} />
                {post.likes + (liked.has(post.id) ? 1 : 0)}
              </button>
              <button className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-white/50 transition-colors">
                <MessageCircle className="h-3 w-3" /> {post.comments}
              </button>
              <button className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-primary transition-colors">
                <Repeat2 className="h-3 w-3" /> {post.shares}
              </button>
              <button className="flex items-center gap-1 text-[7px] font-mono text-white/20 hover:text-white/50 transition-colors">
                <Share2 className="h-3 w-3" />
              </button>
              <button onClick={() => toggleSave(post.id)} className="ml-auto transition-colors"
                style={{ color: saved.has(post.id) ? "#00ff41" : "rgba(255,255,255,0.15)" }}>
                <Bookmark className="h-3 w-3" style={{ fill: saved.has(post.id) ? "#00ff41" : "transparent" }} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
