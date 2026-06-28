import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useScrolled } from "@hooks/index";
import { NAV_LINKS } from "@data/index";
import { WolfLogo, PrimaryButton } from "./shared";
import { ROUTES } from "@routes/paths";

/**
 * Sticky transparent navbar that gains a glassmorphism surface on scroll.
 * Logo left | nav links center | Login + Get Started right.
 */
export default function Navbar() {
  const scrolled = useScrolled(24);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = () => setMobileOpen(false);

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-premium ${
        scrolled
          ? "border-b border-line bg-ink/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-24">
        {/* Logo */}
        <a href="#home" className="text-white" aria-label="IronWill Fitness Club home">
          <WolfLogo withWordmark className="h-10 w-auto" />
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="relative">
              <a
                href={link.href}
                className="group relative font-body text-sm font-medium text-white/70 transition-colors duration-300 hover:text-accent"
              >
                {link.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-accent transition-all duration-300 ease-premium group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to={ROUTES.LOGIN}
            className="px-4 py-2 font-body text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Login
          </Link>
          <Link to={ROUTES.REGISTER}>
            <PrimaryButton>Get Started</PrimaryButton>
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="text-white lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile panel */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-b border-line bg-ink/95 backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={handleNavClick}
                    className="block rounded-lg px-2 py-3 font-body text-base font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="mt-2 flex flex-col gap-2">
                <Link
                  to={ROUTES.LOGIN}
                  onClick={handleNavClick}
                  className="block rounded-lg border border-white/20 px-2 py-3 text-center font-body text-base font-medium text-white/70 transition-colors hover:bg-white/5"
                >
                  Login
                </Link>
                <Link to={ROUTES.REGISTER} onClick={handleNavClick}>
                  <PrimaryButton className="w-full">
                    Get Started
                  </PrimaryButton>
                </Link>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
