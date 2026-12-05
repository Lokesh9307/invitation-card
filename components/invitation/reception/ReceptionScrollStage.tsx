"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  RECEPTION_FIRST_FRAME,
  RECEPTION_FRAME_SPAN,
  RECEPTION_LAST_FRAME,
  RECEPTION_MOBILE_SCROLL_RUNWAY_DVH,
  RECEPTION_SCROLL_RUNWAY_DVH,
  RECEPTION_SOURCE_HEIGHT,
  RECEPTION_SOURCE_WIDTH,
  getReceptionFrameMeta,
  progressToReceptionFrame,
  receptionFrameUrl,
  type ReceptionConfig,
} from "@/config/reception.config";
import {
  ReceptionCardOverlay,
  type ReceptionCardOverlayHandle,
} from "./ReceptionCardOverlay";
import type { DecodedReceptionFrame } from "./ReceptionFrameCache";
import { ReceptionFrameLoader } from "./ReceptionFrameLoader";

interface ReceptionScrollStageProps {
  config: ReceptionConfig;
}

const PARCHMENT_BG = "#efe3cf";

/**
 * Cinema-grade scroll scrubber inside a 9:16 portrait stage:
 *  - Native scroll stays 100% untouched (zero wheel/touch hijacking)
 *  - An exponential rAF chase loop smooths coarse wheel detents into fluid
 *    frame-by-frame motion across 60/120Hz displays and goes idle once settled
 *  - Sub-frame `overlayRevealProgress` interpolation drives card copy cleanly
 *    above the vehicle with zero React state updates per scroll tick
 *  - Directional closest-cached progressive painting avoids mid-scrub stalls
 */
export function ReceptionScrollStage({ config }: ReceptionScrollStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<ReceptionCardOverlayHandle | null>(null);
  const loaderRef = useRef<ReceptionFrameLoader | null>(null);

  const targetProgressRef = useRef(0);
  const visualProgressRef = useRef(0);
  const targetFrameRef = useRef(RECEPTION_FIRST_FRAME);
  const displayedFrameRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);
  const cueModeRef = useRef<"start" | "end" | "hidden">("start");

  const [cueMode, setCueMode] = useState<"start" | "end" | "hidden">("start");

  const paintFrame = useCallback((frame: number, image: DecodedReceptionFrame) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    if ("complete" in image && !image.complete) return;

    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = PARCHMENT_BG;
      ctx.fillRect(0, 0, RECEPTION_SOURCE_WIDTH, RECEPTION_SOURCE_HEIGHT);
      ctx.drawImage(
        image,
        0,
        0,
        RECEPTION_SOURCE_WIDTH,
        RECEPTION_SOURCE_HEIGHT,
      );
      canvas.dataset.frame = String(frame);
      displayedFrameRef.current = frame;
      loaderRef.current?.setPinned([targetFrameRef.current, frame]);
    } catch {
      // Preserve last valid rendered frame rather than clearing canvas blank.
    }
  }, []);

  const renderAtVisualProgress = useCallback(
    (rawVisualProgress: number, rawTargetProgress: number) => {
      const vp = Math.min(1, Math.max(0, rawVisualProgress));
      const tp = Math.min(1, Math.max(0, rawTargetProgress));

      const exactFramePos = RECEPTION_FIRST_FRAME + vp * RECEPTION_FRAME_SPAN;
      const fLow = Math.max(RECEPTION_FIRST_FRAME, Math.floor(exactFramePos));
      const fHigh = Math.min(RECEPTION_LAST_FRAME, Math.ceil(exactFramePos));
      const frac = exactFramePos - fLow;
      const mLow = getReceptionFrameMeta(fLow);
      const mHigh = getReceptionFrameMeta(fHigh);
      const smoothReveal =
        mLow.overlayRevealProgress +
        (mHigh.overlayRevealProgress - mLow.overlayRevealProgress) * frac;

      const visualFrame = progressToReceptionFrame(vp);
      const goalFrame = progressToReceptionFrame(tp);
      targetFrameRef.current = visualFrame;

      const loader = loaderRef.current;
      if (loader) {
        loader.setPinned([
          goalFrame,
          visualFrame,
          displayedFrameRef.current || visualFrame,
        ]);
        loader.requestWindow(goalFrame, directionRef.current);

        if (visualFrame !== displayedFrameRef.current) {
          const exact = loader.get(visualFrame);
          if (exact) {
            paintFrame(visualFrame, exact);
          } else {
            // Paint closest cached frame toward the active head so fast scrubs move smoothly
            const near = loader.getClosestCachedBetween(
              visualFrame,
              displayedFrameRef.current,
            );
            if (near) paintFrame(near.frame, near.image);
          }
        }
      }

      const paintedFrame = displayedFrameRef.current || visualFrame;
      const clampedReveal =
        directionRef.current > 0 && paintedFrame < visualFrame
          ? Math.min(
              smoothReveal,
              getReceptionFrameMeta(paintedFrame).overlayRevealProgress,
            )
          : smoothReveal;
      const effectiveFramePos =
        directionRef.current > 0 && paintedFrame < visualFrame
          ? paintedFrame
          : exactFramePos;

      overlayRef.current?.setReveal(clampedReveal, effectiveFramePos);

      const nextCue: "start" | "end" | "hidden" =
        vp < 0.008 ? "start" : vp >= 0.992 ? "end" : "hidden";
      if (cueModeRef.current !== nextCue) {
        cueModeRef.current = nextCue;
        setCueMode(nextCue);
      }

      const section = sectionRef.current;
      if (section) {
        section.dataset.frame = String(visualFrame);
        section.dataset.progress = vp.toFixed(5);
        section.dataset.reveal = clampedReveal.toFixed(4);
      }
    },
    [paintFrame],
  );

  // Initialize two-tier loader and paint opening frame 0001 on mount
  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");
    const loader = new ReceptionFrameLoader({
      mobile: mobileQuery.matches,
      onFrame: (frame, image) => {
        const desired = targetFrameRef.current;
        const displayed = displayedFrameRef.current;
        if (frame === desired) {
          paintFrame(frame, image);
          // Sync card reveal when async decode lands cleanly on desired head
          const vp = visualProgressRef.current;
          const exactPos = RECEPTION_FIRST_FRAME + vp * RECEPTION_FRAME_SPAN;
          const clamped = getReceptionFrameMeta(frame).overlayRevealProgress;
          overlayRef.current?.setReveal(
            Math.max(
              clamped,
              getReceptionFrameMeta(progressToReceptionFrame(vp))
                .overlayRevealProgress,
            ),
            Math.max(frame, exactPos),
          );
          if (sectionRef.current) {
            sectionRef.current.dataset.reveal = clamped.toFixed(4);
          }
          return;
        }
        const newDist = Math.abs(frame - desired);
        const curDist = displayed > 0 ? Math.abs(displayed - desired) : Infinity;
        const between =
          displayed > 0 && (frame - desired) * (displayed - desired) > 0;
        if (between && newDist < curDist) {
          paintFrame(frame, image);
        }
      },
    });
    loaderRef.current = loader;
    loader.setPinned([RECEPTION_FIRST_FRAME]);
    loader.requestWindow(RECEPTION_FIRST_FRAME, 1);

    const onViewportChange = () => loader.setViewport(mobileQuery.matches);
    mobileQuery.addEventListener("change", onViewportChange);

    return () => {
      mobileQuery.removeEventListener("change", onViewportChange);
      loader.dispose();
      loaderRef.current = null;
    };
  }, [paintFrame]);

  // Warm keyframe spine unobtrusively on mount for responsive initial scrub
  useEffect(() => {
    loaderRef.current?.warmKeyframeSpine();
  }, []);

  // Passive scroll listener feeding framerate-independent inertial chase rAF loop
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastTime = 0;
    let disposed = false;

    const readNativeProgress = (): number => {
      const rect = track.getBoundingClientRect();
      const travel = Math.max(1, track.offsetHeight - window.innerHeight);
      const scrolled = Math.min(Math.max(-rect.top, 0), travel);
      return Math.min(1, Math.max(0, scrolled / travel));
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      const target = targetProgressRef.current;
      const current = visualProgressRef.current;
      const delta = target - current;

      // Converge fast within <220ms and snap cleanly onto exact target frame
      const frameDelta = Math.abs(delta) * RECEPTION_FRAME_SPAN;
      if (frameDelta < 0.25) {
        visualProgressRef.current = target;
        renderAtVisualProgress(target, target);
        lastTime = 0;
        return;
      }

      const alpha = 1 - Math.exp(-24 * dt);
      const next = current + delta * alpha;
      visualProgressRef.current = next;
      renderAtVisualProgress(next, target);

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const onScrollOrResize = () => {
      const nextTarget = readNativeProgress();
      if (nextTarget !== targetProgressRef.current) {
        directionRef.current = nextTarget >= targetProgressRef.current ? 1 : -1;
        targetProgressRef.current = nextTarget;
      }
      ensureLoop();
    };

    // Initial sync
    targetProgressRef.current = readNativeProgress();
    visualProgressRef.current = targetProgressRef.current;
    renderAtVisualProgress(visualProgressRef.current, targetProgressRef.current);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onScrollOrResize)
        : null;
    ro?.observe(track);

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [renderAtVisualProgress]);

  const showCue = cueMode !== "hidden";

  return (
    <section
      ref={sectionRef}
      aria-label="Reception vehicle scroll invitation"
      className="relative w-full bg-[#efe3cf]"
      data-frame={RECEPTION_FIRST_FRAME}
      data-progress="0.00000"
      data-reveal="0.0000"
    >
      <div
        ref={trackRef}
        className="reception-scroll-runway relative w-full"
        style={
          {
            "--runway-mobile": `${RECEPTION_MOBILE_SCROLL_RUNWAY_DVH}dvh`,
            "--runway-desktop": `${RECEPTION_SCROLL_RUNWAY_DVH}dvh`,
          } as CSSProperties
        }
      >
        <div className="sticky top-0 flex h-dvh w-full items-center justify-center overflow-hidden bg-[#efe3cf]">
          {/* Shared 9:16 portrait stage so canvas and overlay share identical coordinates */}
          <div
            className="relative overflow-hidden bg-[#efe3cf] shadow-[0_20px_70px_rgba(61,37,24,0.12)]"
            style={{
              width: "min(100vw, calc(100dvh * 9 / 16))",
              height: "min(100dvh, calc(100vw * 16 / 9))",
              containerType: "size",
            }}
          >
            <canvas
              ref={canvasRef}
              width={RECEPTION_SOURCE_WIDTH}
              height={RECEPTION_SOURCE_HEIGHT}
              aria-hidden="true"
              data-frame="0"
              className="block h-full w-full transform-gpu will-change-contents"
              style={{
                backgroundImage: `url(${receptionFrameUrl(RECEPTION_FIRST_FRAME)})`,
                backgroundSize: "contain",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />

            <ReceptionCardOverlay ref={overlayRef} config={config} />

            {/* Initial transparent scroll-down instruction (auto-hides on scroll) and Location cue at finale */}
            <div
              aria-hidden="true"
              data-cue={cueMode}
              className={`pointer-events-none absolute inset-x-0 bottom-[max(1.35rem,env(safe-area-inset-bottom))] z-25 flex justify-center bg-transparent transition-opacity duration-400 ${
                showCue ? "visible opacity-100" : "invisible opacity-0"
              }`}
            >
              <span
                className="inline-flex items-center gap-2 bg-transparent font-cinzel text-[11px] font-bold tracking-[0.28em] text-[#2A1C14] uppercase sm:text-[12px]"
                style={{
                  textShadow:
                    "0 1px 10px rgba(249, 241, 228, 0.98), 0 0 4px rgba(249, 241, 228, 0.95)",
                }}
              >
                <span className="h-[1px] w-4 bg-[#8A6832]/85" />
                <span>
                  {cueMode === "end" ? "Location & Map ↓" : "Scroll Down ↓"}
                </span>
                <span className="h-[1px] w-4 bg-[#8A6832]/85" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
