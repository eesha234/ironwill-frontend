import { Target, Compass } from "lucide-react";
import { ABOUT_COUNTERS } from "@data/index";
import { AnimatedCounter, RevealOnScroll, SectionHeading } from "./shared";

/**
 * Two-column About section: gym image on the left, brand story +
 * vision/mission + animated counters on the right.
 */
export default function AboutSection() {
  return (
    <section id="about" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          eyebrow="About IronWill"
          title="Built for people who train with intent."
          align="center"
        />

        <div className="mt-16 grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <RevealOnScroll>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-premium">
              <img
                src="https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=1200&auto=format&fit=crop"
                alt="IronWill gym training floor"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={120}>
            <p className="text-base leading-relaxed text-white/65 sm:text-lg">
              IronWill Fitness Club was built on a simple idea: discipline,
              not motivation, is what changes a body. For over a decade
              we&apos;ve given Seoni a training floor that matches that
              standard — premium equipment, real coaching, and a culture
              that doesn&apos;t cut corners.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex gap-4 rounded-2xl border border-line bg-white/[0.02] p-5">
                <Compass className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Our Vision
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">
                    To be the benchmark for premium fitness in Central India.
                  </p>
                </div>
              </div>
              <div className="flex gap-4 rounded-2xl border border-line bg-white/[0.02] p-5">
                <Target className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Our Mission
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">
                    Give every member a clear, coached path to their goal.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-8">
              {ABOUT_COUNTERS.map((counter) => (
                <AnimatedCounter
                  key={counter.label}
                  value={counter.value}
                  suffix={counter.suffix}
                  label={counter.label}
                />
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
