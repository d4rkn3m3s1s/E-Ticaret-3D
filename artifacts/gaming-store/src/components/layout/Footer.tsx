import { Link } from "wouter";
import { Monitor, Cpu, Mouse, Twitter, Youtube, Twitch, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-primary/20 p-1.5 rounded-lg border border-primary/50">
                <Monitor className="h-5 w-5 text-primary" />
              </div>
              <span className="font-mono font-bold text-xl tracking-wider text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.5)]">
                YILDIZ<span className="text-foreground">GAMING</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Türkiye'nin en gelişmiş oyuncu donanımları mağazası. En iyi sistemler, en güçlü parçalar.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitch className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-mono text-lg font-semibold mb-4 text-foreground">Alışveriş</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-primary transition-colors">Tüm Ürünler</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Kategoriler</Link></li>
              <li><Link href="/products?isReadySystem=true" className="hover:text-primary transition-colors">Hazır Sistemler</Link></li>
              <li><Link href="/products?newArrival=true" className="hover:text-primary transition-colors">Yeni Gelenler</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-mono text-lg font-semibold mb-4 text-foreground">Kurumsal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Hakkımızda</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">İletişim</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Kariyer</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Mağazalarımız</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-mono text-lg font-semibold mb-4 text-foreground">Destek</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Sıkça Sorulan Sorular</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Kargo ve Teslimat</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">İade ve Değişim</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Garanti Şartları</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} YıldızGaming. Tüm hakları saklıdır.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary transition-colors">Gizlilik Politikası</a>
            <a href="#" className="hover:text-primary transition-colors">Çerez Politikası</a>
            <a href="#" className="hover:text-primary transition-colors">Kullanım Koşulları</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
