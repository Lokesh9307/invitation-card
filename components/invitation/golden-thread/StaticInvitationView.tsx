import type { InvitationConfig } from "@/config/invitation.config";
import { FINAL_HERO_FRAME, framePath } from "@/config/goldenThread.config";
import { WeddingDetails } from "./WeddingDetails";

interface StaticInvitationViewProps {
  config: InvitationConfig;
}

/**
 * Complete, calm invitation for reduced-motion preferences and as a poster
 * fallback. It contains no scroll choreography, canvas, timers or audio.
 */
export function StaticInvitationView({ config }: StaticInvitationViewProps) {
  const names =
    config.brideName.trim() && config.groomName.trim()
      ? `${config.brideName.trim()} & ${config.groomName.trim()}`
      : "The Bride & The Groom";

  return (
    <main className="min-h-dvh w-full bg-[#f4e9dd] text-[#42241f]">
      <section
        aria-label="The Royal Invitation"
        className="relative mx-auto flex max-w-4xl flex-col items-center px-6 pt-[max(2.5rem,calc(env(safe-area-inset-top)+1.5rem))] pb-16 text-center sm:px-10 sm:pt-16"
      >
        <p className="font-display text-[10px] font-medium tracking-[0.36em] text-[#7a5438] uppercase">
          {config.coverSubtitle || "A Wedding Invitation"}
        </p>
        <h1 className="font-display mt-4 text-[2.5rem] leading-[1.04] font-normal tracking-[0.02em] text-[#42241f] sm:text-[3.4rem]">
          {config.coverTitle || "The Royal Invitation"}
        </h1>
        <p className="font-display mt-2 text-lg tracking-[0.03em] text-[#63362e] italic">
          {names}
        </p>

        <div className="relative mt-8 w-full max-w-[360px] overflow-hidden rounded-[3px] border border-[#b48954]/35 bg-[#f2e5d8] shadow-[0_22px_60px_rgba(66,36,31,0.16)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={framePath(FINAL_HERO_FRAME)}
            alt="Sunset palace archway and courtyard scene with the bride and groom viewed from behind."
            loading="eager"
            decoding="async"
            className="block h-auto w-full object-contain"
          />
        </div>

        <p className="mx-auto mt-7 max-w-md font-display text-[17px] leading-relaxed text-[#5e4434] italic">
          {config.invitationGreeting}
        </p>
        <a
          href="#invitation-details"
          className="mt-7 inline-flex min-h-[46px] items-center justify-center rounded-[2px] border border-[#7c2d26] bg-[#7c2d26] px-7 py-3 font-display text-[10px] font-medium tracking-[0.24em] text-[#fbf3e5] uppercase transition-colors hover:bg-[#5a211f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6428]"
        >
          View the Invitation Details
        </a>
      </section>

      <WeddingDetails config={config} />
    </main>
  );
}
