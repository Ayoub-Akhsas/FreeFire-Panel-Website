import { Hero } from "@/components/hero/Hero";
import { HeroViewport } from "@/components/hero/HeroViewport";
import { StatsCounterSection } from "@/components/home/StatsCounterSection";
import { FeaturesInfoSection } from "@/components/home/FeaturesInfoSection";
import { PanelPreviewSection } from "@/components/home/PanelPreviewSection";
import { TrendingProducts } from "@/components/home/TrendingProducts";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { ReviewsMarquee } from "@/components/home/ReviewsMarquee";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="relative isolate overflow-x-hidden text-white">
      <UnifiedPageBackground />
      <HeroViewport backgroundImageSrc="/hero-bg.jpg">
        <Hero
          title="Dominate Every Match with"
          highlightText="Premium Free Fire Tools"
          subtitle="Experience unmatched performance, undetected systems, and real-time updates built for serious players."
          trustText="100% UNDETECTED"
          primaryCta={{
            label: "Get Access",
            href: "https://discord.gg/3CNuaDKK8q",
            target: "_blank",
            rel: "noopener noreferrer",
          }}
          secondaryCta={{
            label: "View Features",
            href: "#features",
          }}
        />

        <div className="w-full shrink-0 bg-transparent">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <StatsCounterSection embedded />
          </div>
        </div>
      </HeroViewport>

      <TrendingProducts />
      <PanelPreviewSection />
      <FeaturesInfoSection />
      <WhyChooseSection />
      <ReviewsMarquee />
    </main>
  );
}
