import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { AIAssistant } from "@/components/AIAssistant";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CompareBar } from "@/components/CompareBar";
import { SocialProofNotifications } from "@/components/SocialProofNotifications";
import { ScrollProgress } from "@/components/ScrollProgress";
import { NewsletterPopup } from "@/components/NewsletterPopup";
import { LiveChatWidget } from "@/components/LiveChatWidget";
import { CouponBar } from "@/components/CouponBar";
import { TechNewsBar } from "@/components/TechNewsBar";
import { SpinWheelTrigger } from "@/components/SpinWheel";
import { FloatingDealBanner } from "@/components/FloatingDealBanner";
import { ColorSchemeSwitch } from "@/components/ColorSchemeSwitch";
import { MiniCart } from "@/components/MiniCart";
import { HotDealTimer } from "@/components/HotDealTimer";
import { FloatingBackToTop } from "@/components/FloatingBackToTop";
import { RecentlyViewedBar } from "@/components/RecentlyViewedBar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { ScanlineOverlay } from "@/components/ScanlineOverlay";
import { FloatingCartButton } from "@/components/FloatingCartButton";
import { MinimapScroller } from "@/components/MinimapScroller";
import { FloatingContactButton } from "@/components/FloatingContactButton";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";
import { SeasonalEventBanner } from "@/components/SeasonalEventBanner";
import { WishlistNotification } from "@/components/WishlistNotification";
import { AchievementPopup } from "@/components/AchievementPopup";
import { CyberKeyboardShortcuts } from "@/components/CyberKeyboardShortcuts";
import { CyberCookieBanner } from "@/components/CyberCookieBanner";
import { CyberScrollToTop } from "@/components/CyberScrollToTop";
import { CyberFlashMessage } from "@/components/CyberFlashMessage";
import { CyberLiveChat } from "@/components/CyberLiveChat";
import { CyberNewsletterPopup } from "@/components/CyberNewsletterPopup";
import { CyberScrollProgress } from "@/components/CyberScrollProgress";
import { CyberChatBubble } from "@/components/CyberChatBubble";
import { CyberComparisonDrawer } from "@/components/CyberComparisonDrawer";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <SeasonalEventBanner />
      <TechNewsBar />
      <CouponBar />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 w-full">
        {children}
      </main>
      <RecentlyViewedBar />
      <Footer />
      <CompareBar />
      <AIAssistant />
      <SocialProofNotifications />
      <ScrollProgress />
      <NewsletterPopup />
      <LiveChatWidget />
      <SpinWheelTrigger />
      <FloatingDealBanner />
      <ColorSchemeSwitch />
      <MiniCart />
      <HotDealTimer />
      <FloatingBackToTop />
      <MobileBottomNav />
      <ScanlineOverlay />
      <FloatingCartButton />
      <MinimapScroller />
      <FloatingContactButton />
      <ScrollProgressBar />
      <WishlistNotification />
      <AchievementPopup />
      <CyberKeyboardShortcuts />
      <CyberCookieBanner />
      <CyberScrollToTop />
      <CyberFlashMessage />
      <CyberLiveChat />
      <CyberNewsletterPopup />
      <CyberScrollProgress showPercent />
      <CyberChatBubble />
      <CyberComparisonDrawer />
    </div>
  );
}
