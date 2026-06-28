import { useCallback, useEffect, useRef, useState } from "react";

interface UseCarouselOptions {
  itemCount: number;
  autoPlayMs?: number;
}

/**
 * Drives an infinite-loop carousel: tracks the active index, exposes
 * next/prev/goTo, and autoplays on an interval that pauses on hover
 * or while the tab is hidden. Looping wraps both directions.
 */
export function useCarousel({ itemCount, autoPlayMs = 3500 }: UseCarouselOptions) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = useCallback(() => {
    setActiveIndex((i) => (i + 1) % itemCount);
  }, [itemCount]);

  const prev = useCallback(() => {
    setActiveIndex((i) => (i - 1 + itemCount) % itemCount);
  }, [itemCount]);

  const goTo = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    timerRef.current = setInterval(next, autoPlayMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, next, autoPlayMs]);

  useEffect(() => {
    const onVisibility = () => setIsPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return {
    activeIndex,
    next,
    prev,
    goTo,
    pause: () => setIsPaused(true),
    resume: () => setIsPaused(false),
  };
}
