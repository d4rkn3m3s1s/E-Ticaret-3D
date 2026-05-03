import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { Home } from "@/pages/Home";
import { Products } from "@/pages/Products";
import { ProductDetail } from "@/pages/ProductDetail";
import { Categories } from "@/pages/Categories";
import { Cart } from "@/pages/Cart";
import { Admin } from "@/pages/Admin";
import { Wishlist } from "@/pages/Wishlist";
import { Build } from "@/pages/Build";
import { Compare } from "@/pages/Compare";
import { Checkout } from "@/pages/Checkout";
import { OrderSuccess } from "@/pages/OrderSuccess";
import { Deals } from "@/pages/Deals";
import { OrderTracking } from "@/pages/OrderTracking";
import { Brands } from "@/pages/Brands";
import { BrandPage } from "@/pages/BrandPage";
import { Blog } from "@/pages/Blog";
import { BlogPost } from "@/pages/BlogPost";
import { Returns } from "@/pages/Returns";
import { Search } from "@/pages/Search";
import { FlashSalesPage } from "@/pages/FlashSalesPage";
import { About } from "@/pages/About";
import { FAQ } from "@/pages/FAQ";
import { Referral } from "@/pages/Referral";
import { Loyalty } from "@/pages/Loyalty";
import { GamingSetup } from "@/pages/GamingSetup";
import { GamingNews } from "@/pages/GamingNews";
import { Leaderboard } from "@/pages/Leaderboard";
import { Profile } from "@/pages/Profile";
import { Tournaments } from "@/pages/Tournaments";
import { Stats } from "@/pages/Stats";
import { Community } from "@/pages/Community";
import NotFound from "@/pages/not-found";

import { AppLayout } from "@/components/layout/AppLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, staleTime: 5 * 60 * 1000, retry: 1 },
  },
});

function StoreRouter() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/products" component={Products} />
        <Route path="/products/:id" component={ProductDetail} />
        <Route path="/categories" component={Categories} />
        <Route path="/cart" component={Cart} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/build" component={Build} />
        <Route path="/compare" component={Compare} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/order-success" component={OrderSuccess} />
        <Route path="/deals" component={Deals} />
        <Route path="/order-tracking" component={OrderTracking} />
        <Route path="/brands" component={Brands} />
        <Route path="/brands/:slug" component={BrandPage} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:slug" component={BlogPost} />
        <Route path="/returns" component={Returns} />
        <Route path="/search" component={Search} />
        <Route path="/flash-sales" component={FlashSalesPage} />
        <Route path="/about" component={About} />
        <Route path="/faq" component={FAQ} />
        <Route path="/referral" component={Referral} />
        <Route path="/loyalty" component={Loyalty} />
        <Route path="/gaming-setup" component={GamingSetup} />
        <Route path="/news" component={GamingNews} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/profile" component={Profile} />
        <Route path="/tournaments" component={Tournaments} />
        <Route path="/stats" component={Stats} />
        <Route path="/community" component={Community} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/admin" component={Admin} />
      <Route component={StoreRouter} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
