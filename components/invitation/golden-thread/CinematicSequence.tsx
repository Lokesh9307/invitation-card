"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InvitationConfig } from "@/config/invitation.config";
import {
  FIRST_FRAME,
  SCROLL_RUNWAY_DVH,
  progressToFrame,
  sceneForFrame,
} from "@/config/goldenThread.config";
import { CinematicOverlay, type CueMode } from "./CinematicOverlay";
import { DiagnosticsPanel, type SequenceDiagnostics } from "./DiagnosticsPanel";
import type { DecodedFrame } from "./FrameCache";
import { FrameLoader } from "./FrameLoader";
import { FrameRenderer, type FrameRendererHandle } from "./FrameRenderer";
import { InvitationCover, type CoverPhase } from "./InvitationCover";
import { useScrollProgressController } from "./ScrollProgressController";
import { StickyCinematicViewport } from "./StickyCinematicViewport";

interface CinematicSequenceProps {
  config: InvitationConfig;
  coverPhase: CoverPhase;
  onOpen: () => void;
  onSkipDetails: () => void;
}

/**
 * One sticky viewport, one native-scroll runway, one source frame at a time.
 *
 * `progress = scrolled / (trackHeight - viewportHeight)`.
 * `frame = 1 + round(progress * 540)`.
 *
 * No cross-dissolve, zoom, pan, blur or parallax is added here. The 541
 * supplied frames already contain all of the camera movement and transitions.
 */
export function CinematicSequence({
  config,
  coverPhase,
  onOpen,
  onSkipDetails,
}: CinematicSequenceProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rendererRef = useRef<FrameRendererHandle | null>(null);
  const loaderRef = useRef<FrameLoader | null>(null);
  const targetFrameRef = useRef(FIRST_FRAME);
  const displayedFrameRef = useRef(0);
  const progressRef = useRef(0);
  const cueRef = useRef<CueMode>("start");

  const [coverReady, setCoverReady] = useState(false);
  const [cueMode, setCueMode] = useState<CueMode>("start");

  const drawFrame = useCallback((frame: number, image: DecodedFrame) => {
    rendererRef.current?.drawFrame(frame, image);
    displayedFrameRef.current = frame;
    loaderRef.current?.setPinned([targetFrameRef.current, frame]);
    if (frame === FIRST_FRAME) setCoverReady(true);
  }, []);

  const handleProgress = useCallback(
    (rawProgress: number) => {
      const progress = Math.min(1, Math.max(0, rawProgress));
      const targetFrame = progressToFrame(progress);
      progressRef.current = progress;
      targetFrameRef.current = targetFrame;

      const loader = loaderRef.current;
      if (loader) {
        loader.setPinned([targetFrame, displayedFrameRef.current || targetFrame]);
        loader.requestWindow(targetFrame);
        const cached = loader.get(targetFrame);
        if (cached) drawFrame(targetFrame, cached);
      }

      const nextCue: CueMode =
        progress < 0.015 ? "start" : progress > 0.96 ? "end" : "hidden";
      if (cueRef.current !== nextCue) {
        cueRef.current = nextCue;
        setCueMode(nextCue);
      }

      const section = sectionRef.current;
      if (section) {
        section.dataset.frame = String(targetFrame);
        section.dataset.progress = progress.toFixed(5);
      }
    },
    [drawFrame],
  );

  useScrollProgressController({
    trackRef,
    enabled: coverPhase === "open",
    onProgress: handleProgress,
  });

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 768px)");

    const loader = new FrameLoader({
      mobile: mobileQuery.matches,
      onFrame: (frame, image) => {
        // A decode that is no longer the current target is cached but never
        // painted. The latest scroll position always wins.
        if (frame !== targetFrameRef.current) return;
        rendererRef.current?.drawFrame(frame, image);
        displayedFrameRef.current = frame;
        loaderRef.current?.setPinned([targetFrameRef.current, frame]);
        if (frame === FIRST_FRAME) setCoverReady(true);
      },
    });

    loaderRef.current = loader;
    loader.setPinned([FIRST_FRAME]);
    loader.requestWindow(FIRST_FRAME);

    const onViewportChange = () => loader.setViewport(mobileQuery.matches);
    mobileQuery.addEventListener("change", onViewportChange);

    return () => {
      mobileQuery.removeEventListener("change", onViewportChange);
      loader.dispose();
      loaderRef.current = null;
    };
  }, []);

  const getStats = useCallback((): SequenceDiagnostics => {
    const stats = loaderRef.current?.getStats();
    const target = targetFrameRef.current;
    return {
      progress: progressRef.current,
      targetFrame: target,
      displayedFrame: displayedFrameRef.current,
      segment: sceneForFrame(target).segment,
      decodedFrame: stats?.lastDecodedFrame ?? null,
      cacheSize: stats?.cacheSize ?? 0,
      inFlight: stats?.inFlight ?? 0,
      queued: stats?.queued ?? 0,
      loading: stats?.loading ?? false,
      lastDecodeMs: stats?.lastDecodeMs ?? 0,
      failureCount: stats?.failureCount ?? 0,
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="The Royal Invitation cinematic experience"
      className="relative w-full bg-[#f2e5d8]"
      data-frame={FIRST_FRAME}
      data-progress="0.00000"
    >
      <div
        ref={trackRef}
        className="relative w-full"
        style={{ height: `${SCROLL_RUNWAY_DVH}dvh` }}
      >
        <StickyCinematicViewport>
          <FrameRenderer ref={rendererRef} />

          <CinematicOverlay mode={coverPhase === "open" ? cueMode : "hidden"} />

          <InvitationCover
            config={config}
            phase={coverPhase}
            ready={coverReady}
            onOpen={onOpen}
            onSkipDetails={onSkipDetails}
          />

          {process.env.NODE_ENV === "development" && (
            <DiagnosticsPanel getStats={getStats} />
          )}
        </StickyCinematicViewport>
      </div>
    </section>
  );
}
