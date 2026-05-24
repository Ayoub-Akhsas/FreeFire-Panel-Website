import { preload } from "react-dom";
import dynamic from "next/dynamic";
import { Hero } from "@/components/hero/Hero";
import { HeroViewport } from "@/components/hero/HeroViewport";
import { StatsCounterSection } from "@/components/home/StatsCounterSection";
import { LandingPageAmbient } from "@/components/home/LandingPageAmbient";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HERO_LCP_POSTER_SRC } from "@/lib/performance";

const TrendingProducts = dynamic(() =>
  import("@/components/home/TrendingProducts").then((mod) => mod.TrendingProducts),
);

const PanelPreviewSection = dynamic(() =>
  import("@/components/home/PanelPreviewSection").then((mod) => mod.PanelPreviewSection),
);

const FeaturesInfoSection = dynamic(() =>
  import("@/components/home/FeaturesInfoSection").then((mod) => mod.FeaturesInfoSection),
);

const WhyChooseSection = dynamic(() =>
  import("@/components/home/WhyChooseSection").then((mod) => mod.WhyChooseSection),
);

const ReviewsMarquee = dynamic(() =>
  import("@/components/home/ReviewsMarquee").then((mod) => mod.ReviewsMarquee),
);

export default function Home() {
  preload(HERO_LCP_POSTER_SRC, {
    as: "image",
    fetchPriority: "high",
  });

  return (
    <main className="relative isolate overflow-x-hidden bg-[#050505] text-white">
      <UnifiedPageBackground />

      <LandingPageAmbient>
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
            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
              <StatsCounterSection embedded />
            </div>
          </div>
        </HeroViewport>

        <TrendingProducts />
        <PanelPreviewSection />
        <FeaturesInfoSection />
        <WhyChooseSection />
        <ReviewsMarquee />
        <SiteFooter />
      </LandingPageAmbient>
    </main>
  );
}
