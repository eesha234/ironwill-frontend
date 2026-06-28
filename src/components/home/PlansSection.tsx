import { Check, Crown } from "lucide-react";
import { MEMBERSHIP_PLANS } from "@data/index";
import { GlassCard, PrimaryButton, RevealOnScroll, SectionHeading } from "./shared";

/**
 * Membership pricing grid. The "Beast Mode" plan is visually highlighted
 * (raised, glowing border, crown badge) to steer attention as the
 * flagship tier, per brief.
 */
export default function PlansSection() {
  return (
    <section id="plans" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          eyebrow="Membership Plans"
          title="Pick the plan that matches your commitment."
        />

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MEMBERSHIP_PLANS.map((plan, i) => (
            <RevealOnScroll key={plan.id} delay={i * 90}>
              <GlassCard
                hover
                className={`relative flex h-full flex-col p-7 ${
                  plan.highlight
                    ? "border-accent/40 shadow-glow-accent lg:-translate-y-3"
                    : ""
                }`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
                    <Crown size={12} /> Most Popular
                  </span>
                )}

                <h3 className="font-display text-xl font-bold text-white">
                  {plan.name}
                </h3>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold text-white">
                    ₹{plan.price.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-xs uppercase tracking-wide text-white/45">
                  {plan.duration}
                </span>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-white/65">
                      <Check size={16} className="mt-0.5 flex-shrink-0 text-accent" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <PrimaryButton
                  className={`mt-8 w-full ${
                    plan.highlight
                      ? ""
                      : "bg-white/5 text-white hover:bg-accent hover:text-ink"
                  }`}
                >
                  Join {plan.name}
                </PrimaryButton>
              </GlassCard>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
