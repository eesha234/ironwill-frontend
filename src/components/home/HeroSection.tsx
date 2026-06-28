import { useState, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { Phone, MapPin } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "./shared";
import heroBg from "@assets/images/hero-bg.jpg";

const headingWord = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Full-viewport hero. Left: location badge, heading, subtitle, CTAs.
 * Right: large motivational poster with cyan glow, soft float and a
 * gentle mouse-parallax tilt. Background carries a cyan radial glow,
 * vignette, smoke texture and floating particles.
 */
export default function HeroSection() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px * 14, y: py * 14 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-ink py-24 lg:py-[100px]"
    >
      {/* Cyan radial glow + smoke texture + vignette */}
      <div className="pointer-events-none absolute inset-0 bg-radial-fade" />
      <div className="pointer-events-none absolute inset-0 smoke-texture" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.65)_100%)]" />

      {/* Floating particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 18 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-accent/40"
            style={{
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              left: `${(i * 53) % 100}%`,
              top: `${(i * 37) % 100}%`,
            }}
            animate={{ y: [0, -22, 0], opacity: [0.15, 0.6, 0.15] }}
            transition={{
              duration: 5 + (i % 4),
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.3,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-2 lg:gap-10 lg:px-24">
        {/* Left: copy */}
        <div className="order-2 lg:order-1">
          {/* Location badge */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wide text-accent shadow-[0_0_20px_-4px_rgba(0,212,255,0.5)] backdrop-blur-sm"
          >
            <MapPin size={12} />
            Seoni, Madhya Pradesh
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.12, delayChildren: 0.15 }}
            className="font-display text-[2.75rem] font-black leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl"
          >
            <motion.span
              variants={headingWord}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              UNLEASH YOUR
            </motion.span>
            <motion.span
              variants={headingWord}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="block text-accent"
            >
              INNER
            </motion.span>
            <motion.span
              variants={headingWord}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="block text-accent"
            >
              BEAST
            </motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-[550px] text-lg leading-relaxed text-muted"
          >
            Seoni's premium strength &amp; conditioning club. Real coaching,
            real equipment, real results — built for people who train with purpose.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a href="tel:+919999999999">
              <PrimaryButton>
                <Phone size={16} />
                Call Now
              </PrimaryButton>
            </a>
            <a
              href="https://wa.me/919999999999"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SecondaryButton>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp Us
              </SecondaryButton>
            </a>
          </motion.div>
        </div>

        {/* Right: poster with glow, float + mouse parallax */}
        <div
          className="relative order-1 lg:order-2"
          onMouseMove={handleMouseMove}
          onMouseLeave={resetTilt}
        >
          {/* Glow behind image */}
          <div className="absolute inset-0 -z-10 scale-90 rounded-[24px] bg-accent/25 blur-[80px]" />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -14, 0],
            }}
            transition={{
              opacity: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            }}
            style={{
              transform: `rotateX(${-tilt.y * 0.4}deg) rotateY(${tilt.x * 0.4}deg)`,
            }}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[24px] shadow-premium ring-1 ring-white/10 transition-transform duration-300 ease-out sm:aspect-[3/4] lg:aspect-[4/5]"
          >
            <img
              src={heroBg}
              alt="IronWill Fitness Club — train with purpose"
              className="h-full w-full object-cover object-center"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            {/* Glass reflection sheen */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.06] via-transparent to-transparent" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
