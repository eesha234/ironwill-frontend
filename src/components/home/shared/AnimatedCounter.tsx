import { useCountUp } from "@hooks/index";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  label: string;
  className?: string;
}

/**
 * Displays a number that counts up from 0 once scrolled into view,
 * paired with its label underneath (used for stats/about counters).
 */
export default function AnimatedCounter({
  value,
  suffix = "",
  label,
  className = "",
}: AnimatedCounterProps) {
  const { ref, value: current } = useCountUp(value);

  return (
    <div ref={ref as never} className={className}>
      <div className="font-display text-3xl font-extrabold text-white sm:text-4xl">
        {current}
        <span className="text-accent">{suffix}</span>
      </div>
      <div className="mt-1 text-sm text-white/55">{label}</div>
    </div>
  );
}
