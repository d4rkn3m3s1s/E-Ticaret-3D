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

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <CouponBar />
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <CompareBar />
      <AIAssistant />
      <SocialProofNotifications />
      <ScrollProgress />
      <NewsletterPopup />
      <LiveChatWidget />
    </div>
  );
}
