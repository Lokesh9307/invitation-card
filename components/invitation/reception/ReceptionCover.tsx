"use client";

import {
  RECEPTION_FIRST_FRAME,
  receptionFrameUrl,
  type ReceptionConfig,
} from "@/config/reception.config";

export type ReceptionCoverPhase = "sealed" | "opening" | "open";

interface ReceptionCoverProps {
  config: ReceptionConfig;
  phase: ReceptionCoverPhase;
  ready: boolean;
  onOpen: () => void;
  onSkipDetails: () => void;
}

/**
 * Uncluttered initial frame-0001 cover inside the shared 9:16 stage.
 * Displays the sealed envelope with a refined arched ivory heading and
 * OPEN YOUR INVITATION CTA at bottom. Hides smoothly on click while keeping
 * canvas frame 0001 active for guest-controlled native scroll opening.
 */
export function ReceptionCover({
  config,
  phase,
  ready,
  onOpen,
  onSkipDetails,
}: ReceptionCoverProps) {
  const sealed = phase === "sealed";
  const couple = `${config.groomName} & ${config.brideName}`;

  return (
    <div
      data-cover-phase={phase}
      aria-hidden={!sealed}
      className={`absolute inset-0 z-30 overflow-hidden bg-[#efe3cf] transition-opacity duration-600 ease-out ${
        sealed
          ? "visible opacity-100"
          : phase === "opening"
            ? "pointer-events-none visible opacity-0"
            : "pointer-events-none invisible opacity-0"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={receptionFrameUrl(RECEPTION_FIRST_FRAME)}
        alt="Ornate ivory and antique-gold wedding reception invitation envelope sealed with a floral crest."
        fetchPriority="high"
        decoding="async"
        draggable={false}
        className="absolute inset-0 block h-full w-full object-contain select-none"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,transparent_76%,rgba(239,227,207,0.9)_100%)]"
      />

      <div className="relative flex h-full flex-col items-center justify-end px-[7%] pb-[4.5%] text-center">
        <header className="pointer-events-none absolute inset-x-[16%] top-[27.5%] flex flex-col items-center text-center">
          <p
            className="font-script font-normal text-[#49382D]"
            style={{ fontSize: "clamp(15px, 4.65cqw, 25px)", lineHeight: 1.05 }}
          >
            {config.eyebrow}
          </p>
          <h1
            className="font-cinzel mt-0.5 font-medium tracking-[0.18em] text-[#49382D] uppercase"
            style={{ fontSize: "clamp(6.5px, 1.85cqw, 10px)" }}
          >
            {config.eventTitle}
          </h1>
          <p
            className="font-display mt-0.5 font-medium text-[#78634D] italic"
            style={{ fontSize: "clamp(9.5px, 2.55cqw, 14px)" }}
          >
            {couple}
          </p>
        </header>

        <div className="flex w-full max-w-[74%] flex-col items-center">
          <button
            type="button"
            onClick={onOpen}
            disabled={!ready || !sealed}
            tabIndex={sealed ? undefined : -1}
            className="font-cinzel inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#A58A58]/75 bg-[#49382D] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] text-[#f9f1e4] uppercase shadow-[0_8px_24px_rgba(73,56,45,0.28)] transition-colors duration-250 hover:bg-[#5b4638] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#A58A58] disabled:cursor-wait disabled:opacity-75"
          >
            <span>Open Your Invitation</span>
            <span aria-hidden="true">→</span>
          </button>

          <div className="font-display mt-2 flex items-center gap-3 text-[11px] tracking-[0.12em] text-[#78634D]">
            <span aria-live="polite">
              {ready ? "Ready" : "Preparing invitation…"}
            </span>
            <span aria-hidden="true" className="text-[#A58A58]">
              ·
            </span>
            <button
              type="button"
              onClick={onSkipDetails}
              tabIndex={sealed ? undefined : -1}
              className="cursor-pointer underline decoration-[#A58A58]/60 underline-offset-4 transition-colors hover:text-[#49382D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58A58]"
            >
              Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
