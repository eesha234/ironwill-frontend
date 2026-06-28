import { motion } from "framer-motion";
import { Award, Sparkles, TrendingUp } from "lucide-react";
import { COACH } from "@data/index";
import { PrimaryButton, RevealOnScroll } from "./shared";

/**
 * Coach showcase: large premium portrait paired with bio, credentials,
 * and a CTA to book a session. Portrait gets a slow ambient float plus
 * a gentle hover lift/scale via Framer Motion.
 */
export default function CoachSection() {
  return (
    <section id="coach" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <RevealOnScroll>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.02 }}
              className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-premium sm:aspect-[3/4]"
            >
              <img
                src={COACH.image}
                alt={COACH.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
              <div className="absolute bottom-6 left-6 right-6 glass rounded-2xl px-5 py-4">
                <p className="font-display text-lg font-bold text-white">{COACH.name}</p>
                <p className="text-sm text-white/55">{COACH.title}</p>
              </div>
            </motion.div>
          </RevealOnScroll>

          <RevealOnScroll delay={120}>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">
              Meet Your Coach
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              Coaching that respects the process.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/60 sm:text-lg">
              {COACH.bio}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-white/[0.02] p-4">
                <Award className="h-5 w-5 text-accent" />
                <p className="mt-2 font-display text-lg font-bold text-white">
                  {COACH.experience}
                </p>
                <p className="text-xs text-white/50">Experience</p>
              </div>
              <div className="rounded-2xl border border-line bg-white/[0.02] p-4">
                <Sparkles className="h-5 w-5 text-accent" />
                <p className="mt-2 text-sm font-semibold text-white">
                  {COACH.specialization}
                </p>
                <p className="text-xs text-white/50">Specialization</p>
              </div>
              <div className="rounded-2xl border border-line bg-white/[0.02] p-4">
                <TrendingUp className="h-5 w-5 text-accent" />
                <p className="mt-2 font-display text-lg font-bold text-white">
                  {COACH.transformations}+
                </p>
                <p className="text-xs text-white/50">Transformations</p>
              </div>
            </div>

            <PrimaryButton className="mt-8">Book a Session with {COACH.name.split(" ")[0]}</PrimaryButton>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
