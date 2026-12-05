import React from "react";
import { RoyalArchDivider } from "./OrnamentalMotifs";

interface LocationSectionProps {
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
}

export function LocationSection({
  venueName,
  venueAddress,
  googleMapsUrl,
}: LocationSectionProps) {
  const hasMapsUrl = Boolean(googleMapsUrl.trim());
  const displayVenue = venueName.trim() || "Venue Pending Configuration";
  const displayAddress =
    venueAddress.trim() ||
    "Add venueName, venueAddress, and googleMapsUrl in config/invitation.config.ts.";

  return (
    <section
      aria-labelledby="location-heading"
      className="mx-auto max-w-2xl px-6 py-14 text-center"
    >
      <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
        Location &amp; Arrival
      </p>
      <h2
        id="location-heading"
        className="font-display mt-3 text-3xl font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-4xl"
      >
        The Palace Grounds
      </h2>

      <RoyalArchDivider className="mt-5 mb-8" />

      <div className="mx-auto max-w-lg space-y-3">
        <p className="font-display text-2xl text-[#E8D9B9]">{displayVenue}</p>
        <p className="text-sm leading-relaxed font-light text-[#E8D9B9]/75">
          {displayAddress}
        </p>
      </div>

      <div className="mt-8 flex justify-center">
        {hasMapsUrl ? (
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] items-center justify-center rounded-sm border border-[#C6A15B]/70 bg-[#10172E]/85 px-7 py-3 text-xs font-medium tracking-[0.24em] text-[#E8D9B9] uppercase transition-all duration-300 hover:border-[#C6A15B] hover:bg-[#542E3D]/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B]"
          >
            Open Directions
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex min-h-[46px] cursor-not-allowed items-center justify-center rounded-sm border border-[#C6A15B]/25 bg-[#10172E]/40 px-7 py-3 text-xs font-medium tracking-[0.22em] text-[#E8D9B9]/45 uppercase"
          >
            Directions Link Not Configured
          </button>
        )}
      </div>
    </section>
  );
}
