"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InvitationConfig } from "@/config/invitation.config";
import { CinematicSequence } from "./CinematicSequence";
import type { CoverPhase } from "./InvitationCover";
import { StaticInvitationView } from "./StaticInvitationView";
import { WeddingDetails } from "./WeddingDetails";

interface GoldenThreadExperienceProps {
  config: InvitationConfig;
}

type ExperienceMode = "cover" | "journey";

/**
 * Page-level orchestration: a sealed frame-0001 cover, a native-scroll
 * cinematic sequence, then the independent HTML invitation details. Replay
 * remounts the sequence at frame 0001 without reloading the page.
 */
export function GoldenThreadExperience({ config }: GoldenThreadExperienceProps) {
  const [mode, setMode] = useState<ExperienceMode>("cover");
  const [coverPhase, setCoverPhase] = useState<CoverPhase>("sealed");
  const [session, setSession] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, behavior: "auto" });

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setPrefersReducedMotion(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (mode !== "cover" || prefersReducedMotion) {
      document.body.style.overflow = "";
      return;
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mode, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleOpen = useCallback(() => {
    setCoverPhase("opening");
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      setCoverPhase("open");
      setMode("journey");
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 900);
  }, []);

  const handleSkipDetails = useCallback(() => {
    document.body.style.overflow = "";
    setCoverPhase("open");
    setMode("journey");
    window.requestAnimationFrame(() => {
      document.getElementById("invitation-details")?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    });
  }, []);

  const handleReplay = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    setSession((value) => value + 1);
    setCoverPhase("sealed");
    setMode("cover");
  }, []);

  if (prefersReducedMotion) {
    return <StaticInvitationView config={config} />;
  }

  return (
    <main className="relative min-h-dvh w-full bg-[#f2e5d8] text-[#42241f]">
      <CinematicSequence
        key={session}
        config={config}
        coverPhase={coverPhase}
        onOpen={handleOpen}
        onSkipDetails={handleSkipDetails}
      />
      <WeddingDetails config={config} onReplay={handleReplay} />
    </main>
  );
}
