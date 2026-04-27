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
        title="Undetected Private Panel"
        highlightPrefix="& "
        highlightTypewriter="Free Fire Cheat"
        subtitle="The #1 platform for building premium gaming panels with fast delivery, secure payments, and 24/7 support — trusted worldwide."
        trustText="100% UNDETECTED"
        primaryCta={{
          label: "Shop Now",
          href: "https://discord.gg/3CNuaDKK8q",
          target: "_blank",
          rel: "noopener noreferrer",
        }}
        secondaryCta={{
          label: "Join Community",
          href: "https://discord.gg/VhgMmv5KTj",
          target: "_blank",
          rel: "noopener noreferrer",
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
