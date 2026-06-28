import { Moon, Sun } from "lucide-react";
import { useGymSettings, timingRange } from "@context/GymSettingsContext";
import { GlassCard, RevealOnScroll, SectionHeading } from "./shared";

export default function TimingsSection() {
  const { settings } = useGymSettings();
  const { timings } = settings;

  const morningTime = timingRange(timings.morningStart, timings.morningEnd);
  const eveningTime = timingRange(timings.eveningStart, timings.eveningEnd);

  return (
    <section className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <SectionHeading eyebrow="Gym Timings" title="Train on your schedule." />

        <RevealOnScroll className="mt-14">
          <GlassCard className="p-8 sm:p-10">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-white/[0.02] p-5">
                <Sun className="h-6 w-6 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/45">Morning</p>
                  <p className="font-display text-lg font-bold text-white">{morningTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-white/[0.02] p-5">
                <Moon className="h-6 w-6 text-accent" />
                <div>
                  <p className="text-xs uppercase tracking-wide text-white/45">Evening</p>
                  <p className="font-display text-lg font-bold text-white">{eveningTime}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 divide-y divide-line border-t border-line">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-semibold text-white/85">Monday – Friday</span>
                <span className="text-sm text-white/55">{morningTime}, {eveningTime}</span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-semibold text-white/85">Saturday</span>
                <span className="text-sm text-white/55">{morningTime}, {eveningTime}</span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-semibold text-white/85">{timings.weeklyOff || "Sunday"}</span>
                <span className="text-sm text-white/55">Weekly Off</span>
              </div>
              {timings.holidayNotes && (
                <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <span className="font-semibold text-white/85">Holiday Notes</span>
                  <span className="text-sm text-white/55 sm:text-right max-w-xs">{timings.holidayNotes}</span>
                </div>
              )}
            </div>
          </GlassCard>
        </RevealOnScroll>
      </div>
    </section>
  );
}
