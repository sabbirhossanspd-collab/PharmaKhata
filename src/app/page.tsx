import { VisitTracker } from "@/components/analytics/VisitTracker";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { LandingReviewsAndFooter } from "@/components/landing/LandingReviewsAndFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <VisitTracker />
      <LandingNavbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <PricingSection />
        <LandingReviewsAndFooter />
      </main>
    </div>
  );
}
