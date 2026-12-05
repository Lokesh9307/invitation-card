import React from "react";
import { LotusCrest, RoyalArchDivider } from "./OrnamentalMotifs";

interface ClosingSceneProps {
  thankYouHeading: string;
  thankYouMessage: string;
  replayButtonText: string;
  brideName: string;
  groomName: string;
  onReplay: () => void;
}

export function ClosingScene({
  thankYouHeading,
  thankYouMessage,
  replayButtonText,
  brideName,
  groomName,
  onReplay,
}: ClosingSceneProps) {
  const hasNames = Boolean(brideName.trim() && groomName.trim());

  return (
    <footer
      aria-labelledby="closing-heading"
      className="mx-auto max-w-2xl px-6 pt-14 pb-24 text-center sm:pt-20 sm:pb-28"
    >
      <RoyalArchDivider className="mb-10" />

      <div className="flex justify-center">
        <LotusCrest className="h-8 w-11 opacity-85" />
      </div>

      <h2
        id="closing-heading"
        className="font-display mt-5 text-3xl font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-5xl"
      >
        {thankYouHeading}
      </h2>

      <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed font-light text-[#E8D9B9]/80 sm:text-base">
        {thankYouMessage}
      </p>

      {hasNames && (
        <p className="font-script mt-7 text-3xl text-[#C6A15B] sm:text-4xl">
          {brideName} &amp; {groomName}
        </p>
      )}

      <div className="mt-10 flex justify-center">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-sm border border-[#C6A15B]/75 bg-[#10172E]/85 px-8 py-3 text-xs font-medium tracking-[0.24em] text-[#E8D9B9] uppercase transition-all duration-300 hover:border-[#C6A15B] hover:bg-[#542E3D]/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B]"
        >
          {replayButtonText || "Replay Invitation"}
        </button>
      </div>
    </footer>
  );
}
