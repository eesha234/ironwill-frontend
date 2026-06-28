import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroBg from "@assets/images/hero-bg.jpg";
import { WolfLogo } from "@components/home/shared";
import { ROUTES } from "@routes/paths";

interface AuthShellProps {
  children: ReactNode;
  /** Big display headline on the brand panel, e.g. "Join the Pack." */
  title: string;
  /** Supporting line under the headline. */
  subtitle: string;
}

/**
 * Shared premium dark-luxury split layout for /auth/login and /auth/register.
 * Left brand panel (hidden on small screens) + right form panel.
 * Pure layout/chrome — page-specific form content is passed as children.
 */
export default function AuthShell({ children, title, subtitle }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen w-full bg-ink">
      {/* ── Left brand panel ─────────────────────────────────────────── */}
      <div className="relative hidden w-[44%] shrink-0 overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <img
          src={heroBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/40" />
        <div className="absolute inset-0 bg-radial-fade" />

        <div className="relative z-10 flex items-center px-12 py-10">
          <Link to={ROUTES.HOME} aria-label="IronWill Fitness Club home">
            <WolfLogo withWordmark className="h-11 w-auto" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 px-12 pb-16"
        >
          <h1 className="font-display font-display-tight text-5xl leading-[1.05] text-white">
            {title}
          </h1>
          <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-white/55">
            {subtitle}
          </p>

          <div className="mt-10 flex items-center gap-6 border-t border-line pt-6">
            <div>
              <p className="font-display text-2xl text-accent">500+</p>
              <p className="font-body text-[11px] uppercase tracking-widest text-white/40">
                Members
              </p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="font-display text-2xl text-accent">12+</p>
              <p className="font-body text-[11px] uppercase tracking-widest text-white/40">
                Expert Trainers
              </p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="font-display text-2xl text-accent">24/7</p>
              <p className="font-body text-[11px] uppercase tracking-widest text-white/40">
                Access
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Right form panel ─────────────────────────────────────────── */}
      <div className="smoke-texture relative flex w-full flex-1 items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="pointer-events-none absolute inset-0 bg-radial-fade opacity-60" />

        {/* Mobile-only logo */}
        <Link
          to={ROUTES.HOME}
          className="absolute left-6 top-6 z-10 lg:hidden"
          aria-label="IronWill Fitness Club home"
        >
          <WolfLogo className="h-9 w-auto" />
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
