import { useGymSettings } from "@context/GymSettingsContext";
import { NAV_LINKS } from "@data/index";
import { WolfLogo } from "./shared";

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-[17px] w-[17px]">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}
function FacebookGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-[17px] w-[17px]">
      <path d="M14 9h2.5V6H14c-1.66 0-3 1.34-3 3v2H9v3h2v7h3v-7h2.2l.5-3H14V9z"
        stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
function YoutubeGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-[17px] w-[17px]">
      <rect x="3" y="6" width="18" height="12" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10.5 9.5v5l4.5-2.5-4.5-2.5z" fill="currentColor" />
    </svg>
  );
}

export default function Footer() {
  const { settings } = useGymSettings();
  const { profile, social } = settings;
  const year = new Date().getFullYear();

  const socialLinks = [
    { label: "Instagram", href: social.instagram, Icon: InstagramGlyph },
    { label: "Facebook",  href: social.facebook,  Icon: FacebookGlyph  },
    { label: "YouTube",   href: social.youtube,   Icon: YoutubeGlyph   },
  ].filter(s => s.href);

  return (
    <footer className="border-t border-line bg-ink-soft">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            {profile.gymLogoUrl ? (
              <img src={profile.gymLogoUrl} alt={profile.gymName} className="h-10 w-auto object-contain" />
            ) : (
              <WolfLogo withWordmark />
            )}
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/50">
              Premium strength training, coaching, and community in the heart of Seoni, Madhya Pradesh.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-white/55 transition-colors hover:text-accent">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white">Contact</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/55">
              <li>{profile.primaryPhone}</li>
              {profile.secondaryPhone && <li>{profile.secondaryPhone}</li>}
              <li>{profile.email}</li>
              <li className="max-w-[220px]">{profile.address}</li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white">Follow</h4>
            <div className="mt-4 flex gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-white/60 transition-all duration-300 hover:border-accent/40 hover:text-accent">
                  <Icon />
                </a>
              ))}
            </div>
            {social.website && (
              <a href={social.website} target="_blank" rel="noopener noreferrer"
                className="mt-3 inline-block text-xs text-white/40 hover:text-accent transition-colors">
                {social.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-6 text-center text-xs text-white/35">
          © {year} {profile.gymName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
