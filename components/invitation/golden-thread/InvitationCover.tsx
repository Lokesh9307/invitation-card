"use client";

import type { InvitationConfig } from "@/config/invitation.config";
import { OPENING_BUTTON_LABEL, POSTER_FRAME, framePath } from "@/config/goldenThread.config";

export type CoverPhase = "sealed" | "opening" | "open";

interface InvitationCoverProps {
  config: InvitationConfig;
  phase: CoverPhase;
  ready: boolean;
  onOpen: () => void;
  onSkipDetails: () => void;
}

/**
 * Frame 0001 as the invitation cover, with the OPEN YOUR INVITATION control
 * overlaid in HTML. The source frame is shown with `contain` so the entire
 * envelope composition is visible. The only opening animation is a simple
 * opacity dissolve into the frame-accurate canvas; no zoom or Ken Burns.
 */
export function InvitationCover({
  config,
  phase,
  ready,
  onOpen,
  onSkipDetails,
}: InvitationCoverProps) {
  const sealed = phase === "sealed";
  const names =
    config.brideName.trim() && config.groomName.trim()
      ? `${config.brideName.trim()} & ${config.groomName.trim()}`
      : "";

  return (
    <div
      data-cover-phase={phase}
      aria-hidden={!sealed}
      className={`absolute inset-0 z-40 overflow-hidden bg-[#efe3d0] transition-opacity duration-700 ease-out ${
        sealed
          ? "visible opacity-100"
          : phase === "opening"
            ? "pointer-events-none visible opacity-0"
            : "pointer-events-none invisible opacity-0"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={framePath(POSTER_FRAME)}
        alt="Closed ivory wedding invitation with a gold lotus seal and vermilion silk thread."
        fetchPriority="high"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain object-center select-none"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(246,235,224,0.92)_0%,rgba(246,235,224,0.68)_14%,rgba(246,235,224,0)_26%,rgba(246,235,224,0)_62%,rgba(246,235,224,0.78)_80%,rgba(246,235,224,0.96)_100%)]"
      />

      <div className="relative flex h-full flex-col items-center justify-between px-6 pt-[max(1.65rem,calc(env(safe-area-inset-top)+0.95rem))] pb-[max(1.35rem,env(safe-area-inset-bottom))] text-center sm:px-8">
        <header className="max-w-[24rem]">
          <p className="font-display text-[10px] font-medium tracking-[0.38em] text-[#7a5438] uppercase sm:text-[11px]">
            {config.coverSubtitle || "A Wedding Invitation"}
          </p>
          <div aria-hidden="true" className="mx-auto mt-2.5 h-px w-10 bg-[#a97e4c]/55" />
          <h1 className="font-display mt-2.5 text-[2rem] leading-[1.04] font-normal tracking-[0.02em] text-[#42241f] sm:text-[2.45rem]">
            {config.coverTitle || "The Royal Invitation"}
          </h1>
          {names && (
            <p className="font-display mt-1.5 text-lg tracking-[0.03em] text-[#63362e] italic">
              {names}
            </p>
          )}
        </header>

        <div className="flex w-full max-w-[19rem] flex-col items-center">
          <p className="font-display text-[10px] tracking-[0.3em] text-[#5e382e] uppercase">
            You are invited
          </p>

          <button
            type="button"
            onClick={onOpen}
            disabled={!ready || !sealed}
            tabIndex={sealed ? undefined : -1}
            className="group mt-2.5 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-3 rounded-[2px] border border-[#b48954]/60 bg-[#6b2a2b] px-7 py-3 font-display text-[11px] font-medium tracking-[0.24em] text-[#fbf2e8] uppercase shadow-[0_12px_30px_rgba(66,36,31,0.28)] transition-colors duration-300 hover:border-[#cfa772] hover:bg-[#7d3233] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7a5438] disabled:cursor-wait disabled:opacity-70"
          >
            <span>{OPENING_BUTTON_LABEL}</span>
            <span
              aria-hidden="true"
              className="text-[#e7cfa6] transition-transform duration-300 group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>

          <p
            aria-live="polite"
            className="mt-2 min-h-[14px] font-display text-[10px] tracking-[0.16em] text-[#6c5848]"
          >
            {ready ? "The invitation is ready" : "Preparing the first frame…"}
          </p>

          <button
            type="button"
            onClick={onSkipDetails}
            tabIndex={sealed ? undefined : -1}
            className="mt-1 cursor-pointer font-display text-[10px] tracking-[0.14em] text-[#5e3f30]/80 underline decoration-[#a9803f]/40 underline-offset-4 transition-colors hover:text-[#45261d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6428]"
          >
            Skip to invitation details
          </button>
        </div>
      </div>
    </div>
  );
}
