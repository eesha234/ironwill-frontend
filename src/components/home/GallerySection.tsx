import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY_ITEMS } from "@data/index";
import { useCarousel } from "@hooks/index";
import { SectionHeading } from "./shared";

const ITEMS = GALLERY_ITEMS;
const COUNT = ITEMS.length;

/**
 * Horizontal poster carousel. Implements a seamless infinite loop by
 * cloning the first/last slides at each end of the track: the track
 * always shows a real slide, and on reaching a clone we snap the
 * transform back to the matching real slide with transitions
 * disabled for that single frame, so the loop never visibly jumps.
 *
 * Posters are shown with `object-contain` inside a fixed-height stage
 * so no poster is ever cropped, regardless of its aspect ratio.
 */
export default function GallerySection() {
  const { activeIndex, next, prev, goTo, pause, resume } = useCarousel({
    itemCount: COUNT,
    autoPlayMs: 4000,
  });

  // position 0 = clone of last, 1..COUNT = real slides, COUNT+1 = clone of first
  const [position, setPosition] = useState(1);
  const [withTransition, setWithTransition] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  // Keep position in sync with the logical activeIndex from the hook.
  useEffect(() => {
    setWithTransition(true);
    setPosition(activeIndex + 1);
  }, [activeIndex]);

  const handleTransitionEnd = () => {
    if (position === 0) {
      setWithTransition(false);
      setPosition(COUNT);
    } else if (position === COUNT + 1) {
      setWithTransition(false);
      setPosition(1);
    }
  };

  const extended = [ITEMS[COUNT - 1], ...ITEMS, ITEMS[0]];

  return (
    <section id="gallery" className="bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          eyebrow="Motivation Gallery"
          title="The floor, on the days it counts."
        />
      </div>

      <div
        className="relative mx-auto mt-14 max-w-5xl px-6 lg:px-10"
        onMouseEnter={pause}
        onMouseLeave={resume}
      >
        <div className="overflow-hidden rounded-3xl border border-line bg-white/[0.02]">
          <div
            ref={trackRef}
            onTransitionEnd={handleTransitionEnd}
            className={`flex ${
              withTransition ? "transition-transform duration-700 ease-premium" : ""
            }`}
            style={{ transform: `translateX(-${position * 100}%)` }}
          >
            {extended.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="flex h-[360px] w-full flex-shrink-0 items-center justify-center bg-ink-raised sm:h-[440px] md:h-[520px]"
              >
                <img
                  src={item.image}
                  alt={item.caption}
                  className="h-full w-full object-contain"
                  loading="lazy"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Caption */}
        <p className="mx-auto mt-6 max-w-xl text-center text-sm italic text-white/55 sm:text-base">
          &ldquo;{ITEMS[activeIndex].caption}&rdquo;
        </p>

        {/* Prev / Next */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous poster"
          className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-line bg-ink/70 p-2.5 text-white backdrop-blur-md transition-all duration-300 hover:border-accent/40 hover:text-accent sm:-left-4"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next poster"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-line bg-ink/70 p-2.5 text-white backdrop-blur-md transition-all duration-300 hover:border-accent/40 hover:text-accent sm:-right-4"
        >
          <ChevronRight size={20} />
        </button>

        {/* Dots */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {ITEMS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to poster ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex ? "w-7 bg-accent" : "w-2.5 bg-white/20 hover:bg-white/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
