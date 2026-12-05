"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ARTWORK_PLATES,
  ARTWORK_PRELOAD_ORDER,
  type InvitationConfig,
} from "@/config/invitation.config";
import { CinematicScrollScene } from "./CinematicScrollScene";
import { EnvelopeCover } from "./EnvelopeCover";
import { InvitationDetails } from "./InvitationDetails";
import { StaticInvitationView } from "./StaticInvitationView";

gsap.registerPlugin(ScrollTrigger);

interface InvitationExperienceProps {
  config: InvitationConfig;
}

type ExperienceMode = "cover" | "cinematic" | "static";

export function InvitationExperience({ config }: InvitationExperienceProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [mode, setMode] = useState<ExperienceMode>("cover");
  const [isOpeningCover, setIsOpeningCover] = useState(false);
  const [shouldGlideOnMount, setShouldGlideOnMount] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [envelopeReady, setEnvelopeReady] = useState(false);
  const [platesReadyCount, setPlatesReadyCount] = useState(0);

  // Respect OS reduced-motion preference automatically
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setMode("static");
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Priority-decode 01_envelope_cover.png first, then progressively decode 04, 03, 02
  useEffect(() => {
    let cancelled = false;

    const preloadPlate = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = async () => {
          try {
            if (typeof img.decode === "function") {
              await img.decode();
            }
          } catch {
            // Safe fallback
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });

    void (async () => {
      await preloadPlate(ARTWORK_PLATES.envelope);
      if (cancelled) return;
      setEnvelopeReady(true);
      setPlatesReadyCount(1);

      for (let i = 1; i < ARTWORK_PRELOAD_ORDER.length; i++) {
        await preloadPlate(ARTWORK_PRELOAD_ORDER[i]);
        if (cancelled) return;
        setPlatesReadyCount(i + 1);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Unified Lenis + GSAP ticker clock (lerp mode keeps native scrollbars & programmatic jumps in sync)
  useEffect(() => {
    if (mode !== "cinematic" || prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      setLenis(null);
      return;
    }

    const instance = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.1,
    });
    lenisRef.current = instance;
    setLenis(instance);

    const onScrollSync = () => {
      ScrollTrigger.update();
    };
    instance.on("scroll", onScrollSync);
    window.addEventListener("scroll", onScrollSync, { passive: true });

    const updateLenis = (timeSec: number) => {
      instance.raf(timeSec * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      window.removeEventListener("scroll", onScrollSync);
      instance.off("scroll", onScrollSync);
      instance.destroy();
      if (lenisRef.current === instance) {
        lenisRef.current = null;
      }
      setLenis(null);
    };
  }, [mode, prefersReducedMotion]);

  // Lock scroll while the full-screen envelope entrance is active
  useEffect(() => {
    if (mode !== "cover") {
      document.body.style.overflow = "";
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mode]);

  const handleOpenInvitation = useCallback(() => {
    if (prefersReducedMotion) {
      setMode("static");
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    setIsOpeningCover(true);
    setShouldGlideOnMount(true);

    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      setMode("cinematic");
      setIsOpeningCover(false);
    }, 460);
  }, [prefersReducedMotion]);

  const handleSkipToStatic = useCallback(() => {
    setMode("static");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handleReplay = useCallback(() => {
    lenisRef.current?.stop();
    window.scrollTo({ top: 0, behavior: "auto" });
    setShouldGlideOnMount(false);
    setIsOpeningCover(false);
    setMode("cover");
  }, []);

  const handleReplayCinematicFromStatic = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setShouldGlideOnMount(true);
    setMode("cinematic");
  }, []);

  const handleContinueToDetails = useCallback(() => {
    const detailsEl = document.getElementById("invitation-details");
    if (!detailsEl) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(detailsEl, { duration: 1.25 });
    } else {
      detailsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleGlideComplete = useCallback(() => {
    setShouldGlideOnMount(false);
  }, []);

  if (mode === "static") {
    return (
      <StaticInvitationView
        config={config}
        onReplayCinematic={handleReplayCinematicFromStatic}
        showCinematicOption={!prefersReducedMotion}
      />
    );
  }

  return (
    <main className="relative min-h-dvh w-full bg-[#090C15] text-[#E8D9B9]">
      {mode === "cover" && (
        <EnvelopeCover
          coverTitle={config.coverTitle}
          coverSubtitle={config.coverSubtitle}
          openingButtonText={config.openingButtonText}
          platesReadyCount={platesReadyCount}
          totalPlates={ARTWORK_PRELOAD_ORDER.length}
          envelopeReady={envelopeReady}
          isOpening={isOpeningCover}
          onOpen={handleOpenInvitation}
          onSkipToStatic={handleSkipToStatic}
        />
      )}

      {mode === "cinematic" && (
        <>
          <CinematicScrollScene
            lenis={lenis}
            brideName={config.brideName}
            groomName={config.groomName}
            coverTitle={config.coverTitle}
            shouldGlideOnMount={shouldGlideOnMount}
            onGlideComplete={handleGlideComplete}
            onContinueToDetails={handleContinueToDetails}
          />
          <InvitationDetails config={config} onReplay={handleReplay} />
        </>
      )}
    </main>
  );
}
