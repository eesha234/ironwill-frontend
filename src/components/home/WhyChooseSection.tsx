import {
  BadgeCheck,
  Dumbbell,
  UserRound,
  Salad,
  Clock,
  Users,
  type LucideIcon,
} from "lucide-react";
import { WHY_CHOOSE_FEATURES } from "@data/index";
import { GlassCard, RevealOnScroll, SectionHeading } from "./shared";

const ICONS: Record<string, LucideIcon> = {
  BadgeCheck,
  Dumbbell,
  UserRound,
  Salad,
  Clock,
  Users,
};

/**
 * Six-card feature grid explaining why members choose IronWill.
 */
export default function WhyChooseSection() {
  return (
    <section className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          eyebrow="Why Choose IronWill"
          title="Every detail, built to a premium standard."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_FEATURES.map((feature, i) => {
            const Icon = ICONS[feature.icon];
            return (
              <RevealOnScroll key={feature.title} delay={i * 80}>
                <GlassCard hover className="h-full p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">
                    {feature.description}
                  </p>
                </GlassCard>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
