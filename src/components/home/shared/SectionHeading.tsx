interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

/**
 * Consistent section header used across the home page: a small teal
 * eyebrow label, a large display title, and an optional supporting line.
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-2xl ${alignment}`}>
      <span className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-accent">
        {eyebrow}
      </span>
      <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-white/60 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
