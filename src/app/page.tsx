import { Hero } from "@/components/hero/Hero";
import { FeaturesInfoSection } from "@/components/home/FeaturesInfoSection";
import { LauncherMenuSection } from "@/components/home/LauncherMenuSection";
import { TrendingProducts } from "@/components/home/TrendingProducts";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { ReviewsMarquee } from "@/components/home/ReviewsMarquee";
import { UnifiedPageBackground } from "@/components/home/UnifiedPageBackground";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden text-white">
      <UnifiedPageBackground />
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
        backgroundImageSrc="/hero-bg.jpg"
      />
      <TrendingProducts />
      <LauncherMenuSection />
      <FeaturesInfoSection />
      <WhyChooseSection />
      <ReviewsMarquee />
    </main>
  );
}
