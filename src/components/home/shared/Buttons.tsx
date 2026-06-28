import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd"> {
  children: ReactNode;
}

/**
 * Cyan CTA button — large rounded corners, glow shadow, hover lift + scale.
 * Used for primary actions like "Get Started" / "Call Now".
 */
export function PrimaryButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <motion.button
      whileHover={{ y: -3, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={`group inline-flex items-center justify-center gap-2 rounded-2xl bg-accent px-7 py-3.5 font-body text-sm font-semibold text-ink shadow-glow-accent transition-shadow duration-300 hover:shadow-[0_0_55px_-6px_rgba(0,212,255,0.65)] ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

/**
 * Green outline button — transparent by default, fills green with white
 * text on hover. Used for WhatsApp / secondary CTAs.
 */
export function SecondaryButton({ children, className = "", ...rest }: ButtonProps) {
  return (
    <motion.button
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={`group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-secondary bg-transparent px-7 py-3.5 font-body text-sm font-semibold text-secondary transition-colors duration-300 hover:bg-secondary hover:text-white ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
