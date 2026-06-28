import {
  Navbar,
  HeroSection,
  AboutSection,
  WhyChooseSection,
  GallerySection,
  PlansSection,
  CoachSection,
  TimingsSection,
  ContactSection,
  Footer,
} from "@components/home";

/**
 * IronWill public Home page.
 * Composes the section components in brief order; all section-level
 * implementation detail lives in @components/home/*.
 */
export default function HomePage() {
  return (
    <div className="min-h-screen bg-ink font-body text-white">
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <WhyChooseSection />
        <GallerySection />
        <PlansSection />
        <CoachSection />
        <TimingsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
