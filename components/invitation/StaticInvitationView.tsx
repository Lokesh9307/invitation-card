import React from "react";
import { ARTWORK_PLATES, type InvitationConfig } from "@/config/invitation.config";
import { InvitationDetails } from "./InvitationDetails";
import { CornerFiligree, RoyalArchDivider } from "./OrnamentalMotifs";

interface StaticInvitationViewProps {
  config: InvitationConfig;
  onReplayCinematic: () => void;
  showCinematicOption?: boolean;
}

/**
 * Accessible & reduced-motion fallback view displaying the full-resolution 941x1672 artwork plates
 * followed directly by all wedding invitation sections.
 */
export function StaticInvitationView({
  config,
  onReplayCinematic,
  showCinematicOption = true,
}: StaticInvitationViewProps) {
  const hasNames = Boolean(config.brideName.trim() && config.groomName.trim());

  return (
    <main className="min-h-dvh w-full bg-[#090C15] text-[#E8D9B9]">
      <section className="mx-auto max-w-4xl px-6 pt-14 pb-10 text-center sm:pt-20">
        <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
          {config.coverSubtitle || "The Royal Invitation"}
        </p>

        <h1 className="font-display mt-3 text-4xl font-normal tracking-[0.05em] text-[#E8D9B9] sm:text-6xl">
          {hasNames
            ? `${config.brideName} & ${config.groomName}`
            : config.coverTitle || "A Royal Invitation"}
        </h1>

        <RoyalArchDivider className="mt-6 mb-10" />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              src: ARTWORK_PLATES.envelope,
              label: "I · The Royal Seal",
              alt: "Midnight navy handmade wedding envelope with antique-gold lotus wax seal",
            },
            {
              src: ARTWORK_PLATES.palaceDoors,
              label: "II · The Grand Doors",
              alt: "Bride and groom from behind entering monumental carved palace wooden doors",
            },
            {
              src: ARTWORK_PLATES.courtyardNight,
              label: "III · The Courtyard Finale",
              alt: "Bride and groom from behind facing an illuminated royal palace courtyard beneath a starry sky",
            },
          ].map((item) => (
            <figure
              key={item.label}
              className="relative overflow-hidden rounded-sm border border-[#C6A15B]/30 bg-[#10172E]/50 p-2"
            >
              <div className="relative aspect-[9/16] w-full overflow-hidden bg-[#090C15]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={item.alt}
                  className="h-full w-full object-cover"
                />
                <CornerFiligree position="top-left" />
                <CornerFiligree position="bottom-right" />
              </div>
              <figcaption className="pt-3 pb-1 text-[10px] tracking-[0.26em] text-[#C6A15B] uppercase">
                {item.label}
              </figcaption>
            </figure>
          ))}
        </div>

        {showCinematicOption && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onReplayCinematic}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-sm border border-[#C6A15B]/60 bg-[#10172E]/80 px-6 py-2.5 text-[11px] tracking-[0.24em] text-[#E8D9B9] uppercase transition-colors hover:border-[#C6A15B] hover:bg-[#542E3D]/70"
            >
              Experience Interactive Scroll Film
            </button>
          </div>
        )}
      </section>

      <InvitationDetails config={config} onReplay={onReplayCinematic} />
    </main>
  );
}
