import ScrollTransition from "@/components/ScrollTransition";
import CultureSection from "@/components/CultureSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import { defaultHomepageData } from "@/data/defaultHomepageData";

// ISR: Fetches from backend /api/homepage with 60-second revalidation
async function getHomepageData() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://musclegreedbackend.weprixe.in/api";
  try {
    const res = await fetch(`${apiUrl}/homepage`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn("Homepage ISR fetch warning (using defaults):", err.message);
  }
  return defaultHomepageData;
}

export default async function Home() {
  const homepageData = await getHomepageData();

  const hero = homepageData.hero || defaultHomepageData.hero;
  const services = homepageData.services || defaultHomepageData.services;
  const culture = homepageData.culture || defaultHomepageData.culture;
  const testimonials = homepageData.testimonials || defaultHomepageData.testimonials;
  const mission = homepageData.mission || defaultHomepageData.mission;
  const goals = homepageData.goals || defaultHomepageData.goals;
  const about = homepageData.about || defaultHomepageData.about;
  const stats = homepageData.stats || defaultHomepageData.stats;

  return (
    <main className="relative w-full bg-[#050508] text-white overflow-x-clip">
      {/* 1. Cinematic Pinned Hero to Services Takeover with Exit Transitions */}
      <ScrollTransition hero={hero} services={services} />

      {/* 2. Content overlay container: Normal natural scroll on mobile (mt-0), rising overlay takeover on desktop (md:-mt-[100dvh]) */}
      <div className="relative z-40 w-full bg-[#050507] mt-0 md:-mt-[100dvh] shadow-[0_-30px_60px_rgba(0,0,0,0.95)]">
        {/* Section 3: Culture with animated gradients, marquee & horizontal cards */}
        <CultureSection culture={culture} />

        {/* Section 4: Testimonials Carousel with fanned 3D perspective */}
        <TestimonialsSection testimonials={testimonials} />

        {/* Section 5: About Us Section (Our Goals & Our Mission & Stats) */}
        <AboutSection about={about} mission={mission} goals={goals} stats={stats} />

        {/* Section 6: Comprehensive Footer */}
        <Footer />
      </div>
    </main>
  );
}
