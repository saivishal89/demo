import { Hero } from "@/components/landing/Hero";
import { Features, FinalCta, HowItWorks, SafetyNotice } from "@/components/landing/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <SafetyNotice />
      <FinalCta />
    </>
  );
}
