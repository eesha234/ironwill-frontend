import type { HTMLAttributes, ReactNode } from "react";

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hover?: boolean;
}

/**
 * Shared glassmorphism surface: translucent fill, hairline border,
 * blur, and a soft premium shadow. `hover` adds a subtle lift + glow
 * for interactive cards (feature/plan cards), and is skipped for
 * passive surfaces (e.g. the hero stat chips).
 */
export default function GlassCard({
  children,
  hover = false,
  className = "",
  ...rest
}: GlassCardProps) {
  return (
    <div
      className={`glass rounded-2xl shadow-glass ${
        hover
          ? "transition-all duration-500 ease-premium hover:-translate-y-1.5 hover:border-accent/30 hover:shadow-glow-accent"
          : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
