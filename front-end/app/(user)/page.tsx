import Header from "@/components/common/Header";
import { Hero } from "@/components/pages/home/Hero";
import { Demo } from "@/components/pages/home/demo";
import { Features } from "@/components/pages/home/features";
import { HowItWorks } from "@/components/pages/home/how-it-works";
import { TestimonialsSlider } from "@/components/pages/home/testimonials-slider";
import { Pricing } from "@/components/pages/home/pricing";
import { Cta } from "@/components/pages/home/cta";
import { Footer } from "@/components/pages/home/footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <Hero />
      <Demo />
      <Features />
      <HowItWorks />
      <TestimonialsSlider />
      <Pricing />
      <Cta />
      <Footer />
    </main>
  );
}
