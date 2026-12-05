"use client";

export type CueMode = "start" | "end" | "hidden";

interface CinematicOverlayProps {
  mode: CueMode;
}

/**
 * The only persistent cinematic UI: one quiet scroll instruction. The source
 * frames carry the story; no chapter captions or progress bars are layered on
 * top of them. The instruction reappears at the very end to hand over to the
 * invitation details.
 */
export function CinematicOverlay({ mode }: CinematicOverlayProps) {
  const visible = mode !== "hidden";
  const label = mode === "end" ? "Continue to the invitation" : "Scroll to open";

  return (
    <div
      aria-hidden="true"
      data-cue={mode}
      className={`pointer-events-none absolute inset-x-0 bottom-[max(1.35rem,env(safe-area-inset-bottom))] z-30 flex justify-center transition-opacity duration-500 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="flex flex-col items-center gap-2">
        <span className="rounded-[2px] border border-[#b48954]/55 bg-[#f8efe5]/95 px-4 py-2 font-display text-[9px] font-medium tracking-[0.28em] text-[#42241f] uppercase shadow-[0_4px_16px_rgba(66,36,31,0.14)] backdrop-blur-xs">
          {label}
        </span>
        <span
          className={`block h-5 w-px bg-[linear-gradient(180deg,#7a5438_0%,transparent_100%)] ${
            mode === "end" ? "rotate-180" : ""
          }`}
        />
      </div>
    </div>
  );
}
