"use client";

import { useEffect, type RefObject } from "react";

interface ScrollProgressControllerOptions {
  trackRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  onProgress: (progress: number) => void;
}

/**
 * Native-scroll progress only.
 *
 * Scroll is the source of truth; there is no damping, easing, snapping or
 * timer. A single rAF coalesces rapid wheel/touch events. The function exits
 * its work as soon as the last event has been painted, so no idle loop runs.
 */
export function useScrollProgressController({
  trackRef,
  enabled,
  onProgress,
}: ScrollProgressControllerOptions) {
  useEffect(() => {
    if (!enabled) return;
    const track = trackRef.current;
    if (!track) return;

    let frameRequest = 0;
    let disposed = false;

    const read = () => {
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), travel);
      onProgress(scrolled / travel);
    };

    const schedule = () => {
      if (disposed || frameRequest) return;
      frameRequest = window.requestAnimationFrame(() => {
        frameRequest = 0;
        if (!disposed) read();
      });
    };

    read();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : null;
    resizeObserver?.observe(track);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      disposed = true;
      if (frameRequest) window.cancelAnimationFrame(frameRequest);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [enabled, onProgress, trackRef]);
}
