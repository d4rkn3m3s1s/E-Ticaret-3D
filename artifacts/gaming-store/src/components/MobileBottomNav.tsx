import { Link, useLocation } from "wouter";
import { Home, Search, ShoppingCart, Heart, User } from "lucide-react";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { useWishlist } from "@/hooks/useWishlist";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

const TABS = [
  { icon: Home, label: "Ana Sayfa", href: "/" },
  { icon: Search, label: "Ara", href: "/products" },
  { icon: ShoppingCart, label: "Sepet", href: "/cart", badge: "cart" },
  { icon: Heart, label: "Favoriler", href: "/wishlist", badge: "wishlist" },
  { icon: User, label: "Profil", href: "/profile" },
];

export function MobileBottomNav() {
  const [location] = useLocation();
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });
  const { count: wishlistCount } = useWishlist();
  const cartCount = cart?.itemCount ?? 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-white/8 bg-[#080808]/95 backdrop-blur-xl">
      <div className="flex items-center justify-around px-2 py-2 safe-b">
        {TABS.map(({ icon: Icon, label, href, badge }) => {
          const isActive = location === href || (href !== "/" && location.startsWith(href));
          const badgeCount = badge === "cart" ? cartCount : badge === "wishlist" ? wishlistCount : 0;

          return (
            <Link key={href} href={`${BASE}${href}`}>
              <button className="flex flex-col items-center gap-0.5 px-3 py-1 relative transition-all">
                <div className="relative">
                  <Icon className="h-5 w-5 transition-colors" style={{ color: isActive ? "#00ff41" : "rgba(255,255,255,0.3)" }} />
                  {badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 flex items-center justify-center rounded-full bg-primary text-black text-[7px] font-black">
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </span>
                  )}
                </div>
                <span className="text-[7px] font-mono transition-colors" style={{ color: isActive ? "#00ff41" : "rgba(255,255,255,0.2)" }}>
                  {label}
                </span>
                {isActive && (
                  <span className="absolute -top-px left-1/2 -translate-x-1/2 w-6 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
