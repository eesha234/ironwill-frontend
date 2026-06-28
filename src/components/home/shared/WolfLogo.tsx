import logoImg from "@assets/logo/ironwill-logo.jpg";

interface WolfLogoProps {
  className?: string;
  withWordmark?: boolean;
}

/**
 * IronWill logo using the actual uploaded brand image.
 */
export default function WolfLogo({
  className = "h-10 w-auto",
  withWordmark = false,
}: WolfLogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={logoImg}
        alt="IronWill Fitness Club Logo"
        className={className}
        style={{ objectFit: "contain" }}
      />
      {withWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-lg font-bold tracking-wide text-white">
            IRON<span className="text-accent">WILL</span>
          </span>
          <span className="font-body text-[10px] tracking-widest text-white/50 uppercase">
            Fitness Club
          </span>
        </div>
      )}
    </div>
  );
}
