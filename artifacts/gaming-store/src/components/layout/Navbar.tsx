import { Link } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart-session";
import { ShoppingCart, Menu, Search, Monitor, Cpu, Mouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId });

  const itemCount = cart?.itemCount || 0;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <div className="bg-primary/20 p-1.5 rounded-lg border border-primary/50">
              <Monitor className="h-5 w-5 text-primary" />
            </div>
            <span className="hidden font-mono font-bold text-xl tracking-wider text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.5)] sm:inline-block">
              YILDIZ<span className="text-foreground">GAMING</span>
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/products"
              className="transition-colors hover:text-primary text-foreground/60"
            >
              Ürünler
            </Link>
            <Link
              href="/categories"
              className="transition-colors hover:text-primary text-foreground/60"
            >
              Kategoriler
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search placeholder */}
          </div>
          <nav className="flex items-center space-x-2">
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary hover:bg-primary/10">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <Badge variant="default" className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground">
                    {itemCount}
                  </Badge>
                )}
                <span className="sr-only">Sepet</span>
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
