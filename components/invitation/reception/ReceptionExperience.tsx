"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReceptionConfig } from "@/config/reception.config";
import { ReceptionDetailsFooter } from "./ReceptionDetailsFooter";
import { ReceptionScrollStage } from "./ReceptionScrollStage";
import { StaticReceptionView } from "./StaticReceptionView";

interface ReceptionExperienceProps {
  config: ReceptionConfig;
}

/**
 * Top-level reception experience orchestrator:
 *  - Opens directly into the 651-frame scroll-controlled experience with no cover/button gate
 *  - Provides Replay without full page reload
 *  - Falls back to StaticReceptionView under prefers-reduced-motion
 */
export function ReceptionExperience({ config }: ReceptionExperienceProps) {
  const [session, setSession] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, behavior: "auto" });

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setSession((s) => s + 1);
  }, []);

  if (prefersReducedMotion) {
    return <StaticReceptionView config={config} />;
  }

  return (
    <main className="relative min-h-dvh w-full bg-[#efe3cf] text-[#3d2518]">
      <ReceptionScrollStage key={session} config={config} />
      <ReceptionDetailsFooter config={config} onReplay={handleReplay} />
    </main>
  );
}
