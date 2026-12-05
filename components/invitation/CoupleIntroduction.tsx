import React from "react";
import { RoyalArchDivider } from "./OrnamentalMotifs";

interface CoupleIntroductionProps {
  brideName: string;
  groomName: string;
  familyName: string;
  brideParents: string;
  groomParents: string;
  coupleIntro: string;
}

export function CoupleIntroduction({
  brideName,
  groomName,
  familyName,
  brideParents,
  groomParents,
  coupleIntro,
}: CoupleIntroductionProps) {
  const displayBride = brideName.trim() || "Bride";
  const displayGroom = groomName.trim() || "Groom";
  const isConfigured = Boolean(brideName.trim() && groomName.trim());

  return (
    <section
      aria-labelledby="couple-heading"
      className="relative mx-auto max-w-2xl px-6 pt-20 pb-14 text-center sm:pt-28 sm:pb-18"
    >
      <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
        {familyName.trim() || "Two Families United"}
      </p>

      <h2
        id="couple-heading"
        className="font-display mt-5 text-4xl leading-[1.15] font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-6xl"
      >
        <span>{displayBride}</span>
        <span className="font-script mx-3 block text-4xl text-[#C6A15B] sm:mx-4 sm:inline sm:text-5xl">
          &amp;
        </span>
        <span>{displayGroom}</span>
      </h2>

      {!isConfigured && (
        <p className="mt-3 text-[11px] tracking-[0.18em] text-[#E8D9B9]/45 uppercase">
          Configure couple names in config/invitation.config.ts
        </p>
      )}

      {(brideParents.trim() || groomParents.trim()) && (
        <div className="mt-6 grid gap-3 text-xs tracking-wide text-[#E8D9B9]/75 sm:grid-cols-2 sm:gap-6">
          {brideParents.trim() && (
            <div>
              <span className="block text-[10px] tracking-[0.24em] text-[#C6A15B]/80 uppercase">
                Daughter of
              </span>
              <span className="mt-1 block font-light">{brideParents}</span>
            </div>
          )}
          {groomParents.trim() && (
            <div>
              <span className="block text-[10px] tracking-[0.24em] text-[#C6A15B]/80 uppercase">
                Son of
              </span>
              <span className="mt-1 block font-light">{groomParents}</span>
            </div>
          )}
        </div>
      )}

      <RoyalArchDivider className="my-8" />

      <p className="mx-auto max-w-lg text-sm leading-relaxed font-light text-[#E8D9B9]/85 sm:text-base">
        {coupleIntro}
      </p>
    </section>
  );
}
