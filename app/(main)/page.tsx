import { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import ServiceCards from "@/components/home/ServiceCards";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturesSection from "@/components/home/FeaturesSection";

export const metadata: Metadata = {
  title: "CoverPage — Generate Academic Cover Pages",
  description:
    "Generate professional cover pages for assignments, lab reports, and final lab reports.",
};

export default function HomePage() {
  return (
    <div className="mx-auto max-w-screen-xl px-4 py-12 md:px-8">
      <HeroSection />
      <div className="mt-16">
        <ServiceCards />
      </div>
      <div className="mt-16">
        <HowItWorks />
      </div>
      <div className="mt-16">
        <FeaturesSection />
      </div>
    </div>
  );
}
