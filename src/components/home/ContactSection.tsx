import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useGymSettings } from "@context/GymSettingsContext";
import { GlassCard, PrimaryButton, RevealOnScroll, SectionHeading } from "./shared";

export default function ContactSection() {
  const { settings } = useGymSettings();
  const { profile } = settings;

  const whatsappLink = profile.whatsappNumber
    ? `https://wa.me/${profile.whatsappNumber.replace(/\D/g, "")}`
    : "#";

  return (
    <section id="contact" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          eyebrow="Contact Us"
          title="Come walk the floor before you decide."
        />

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <RevealOnScroll>
            <div className="flex h-full flex-col gap-4">
              <GlassCard className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/45">Phone</p>
                  <p className="font-semibold text-white">{profile.primaryPhone}</p>
                  {profile.secondaryPhone && (
                    <p className="text-sm text-white/50 mt-0.5">{profile.secondaryPhone}</p>
                  )}
                </div>
              </GlassCard>

              <GlassCard className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/45">Email</p>
                  <p className="font-semibold text-white">{profile.email}</p>
                </div>
              </GlassCard>

              <GlassCard className="flex items-center gap-4 p-5">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/45">Address</p>
                  <p className="font-semibold text-white">{profile.address}</p>
                </div>
              </GlassCard>

              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="mt-2">
                <PrimaryButton className="w-full">
                  <MessageCircle size={16} />
                  Chat on WhatsApp
                </PrimaryButton>
              </a>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={120}>
            <GlassCard className="flex h-full min-h-[320px] items-center justify-center overflow-hidden p-0">
              {profile.googleMapsUrl ? (
                <iframe
                  src={profile.googleMapsUrl}
                  className="w-full h-full min-h-[320px] rounded-2xl"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Gym Location"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-ink-raised text-white/40">
                  <MapPin size={32} className="text-accent" />
                  <p className="text-sm">{profile.address}</p>
                  <p className="text-xs">Google Map embed — add URL in Settings</p>
                </div>
              )}
            </GlassCard>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
