"use client";

import React from "react";
import { ARTWORK_PLATES } from "@/config/invitation.config";
import { CornerFiligree, LotusCrest } from "./OrnamentalMotifs";

interface EnvelopeCoverProps {
  coverTitle: string;
  coverSubtitle: string;
  openingButtonText: string;
  platesReadyCount: number;
  totalPlates: number;
  envelopeReady: boolean;
  isOpening: boolean;
  onOpen: () => void;
  onSkipToStatic: () => void;
}

/**
 * Scene 01: Full-screen midnight-navy entrance displaying the untouched 941x1672
 * handmade envelope & lotus wax seal artwork with restrained gold ambient sheen.
 */
export function EnvelopeCover({
  coverTitle,
  coverSubtitle,
  openingButtonText,
  platesReadyCount,
  totalPlates,
  envelopeReady,
  isOpening,
  onOpen,
  onSkipToStatic,
}: EnvelopeCoverProps) {
  const readyPct = Math.min(100, Math.round((platesReadyCount / Math.max(1, totalPlates)) * 100));

  return (
    <section
      aria-label="Royal Wedding Invitation Envelope"
      className={`fixed inset-0 z-40 flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#090C15] px-4 py-6 transition-all duration-700 ease-out ${
        isOpening
          ? "pointer-events-none scale-[1.04] opacity-0"
          : "opacity-100"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(16, 23, 46, 0.72) 0%, rgba(9, 12, 21, 0.98) 78%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full max-h-[880px] w-full max-w-[460px] flex-col items-center justify-between">
        <header className="pt-2 text-center sm:pt-3">
          <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B]/90 uppercase sm:text-[11px]">
            {coverSubtitle || "The Royal Invitation"}
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-normal tracking-[0.06em] text-[#E8D9B9] sm:text-4xl">
            {coverTitle || "A Royal Invitation"}
          </h1>
        </header>

        <div className="relative my-3 flex w-full flex-1 items-center justify-center">
          <button
            type="button"
            onClick={onOpen}
            aria-label={`${openingButtonText} — click to open the royal envelope`}
            className="group relative aspect-[9/16] h-full max-h-[60dvh] w-auto max-w-full cursor-pointer overflow-hidden rounded-sm border border-[#C6A15B]/35 bg-[#10172E] shadow-[0_28px_80px_rgba(0,0,0,0.75)] transition-transform duration-700 ease-out hover:scale-[1.012] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ARTWORK_PLATES.envelope}
              alt="Midnight navy handmade wedding invitation envelope with antique-gold lotus wax seal on warm marble"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.02]"
            />

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090C15]/25 via-transparent to-[#090C15]/50"
              aria-hidden="true"
            />

            {/* Subtle lotus seal ambient highlight */}
            <div
              className="animate-seal-sheen pointer-events-none absolute top-[52%] left-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(198,161,91,0.34) 0%, rgba(198,161,91,0.08) 48%, transparent 72%)",
              }}
              aria-hidden="true"
            />

            <CornerFiligree position="top-left" />
            <CornerFiligree position="top-right" />
            <CornerFiligree position="bottom-left" />
            <CornerFiligree position="bottom-right" />
          </button>
        </div>

        <div className="flex w-full flex-col items-center gap-3 pb-2 text-center">
          <LotusCrest className="h-6 w-9 opacity-80" />

          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-sm border border-[#C6A15B]/75 bg-[#10172E]/90 px-8 py-3 text-xs font-medium tracking-[0.26em] text-[#E8D9B9] uppercase shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-[#C6A15B] hover:bg-[#542E3D]/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A15B]"
          >
            {openingButtonText || "Open Your Invitation"}
          </button>

          <div className="flex min-h-[20px] flex-col items-center gap-1.5">
            {!envelopeReady ? (
              <div className="flex items-center gap-2.5">
                <span className="block h-[1.5px] w-24 overflow-hidden bg-[#E8D9B9]/15">
                  <span
                    className="block h-full bg-[#C6A15B] transition-all duration-300"
                    style={{ width: `${Math.max(18, readyPct)}%` }}
                  />
                </span>
                <span className="text-[10px] tracking-[0.2em] text-[#E8D9B9]/65 uppercase">
                  Preparing Seal
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSkipToStatic}
                className="cursor-pointer text-[11px] tracking-[0.18em] text-[#E8D9B9]/65 underline decoration-[#C6A15B]/45 underline-offset-4 transition-colors hover:text-[#E8D9B9]"
              >
                Read Direct Invitation
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
