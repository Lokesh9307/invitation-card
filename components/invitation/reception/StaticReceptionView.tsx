"use client";

import { useEffect, useRef } from "react";
import {
  RECEPTION_LAST_FRAME,
  receptionFrameUrl,
  type ReceptionConfig,
} from "@/config/reception.config";
import {
  ReceptionCardOverlay,
  type ReceptionCardOverlayHandle,
} from "./ReceptionCardOverlay";
import { ReceptionDetailsFooter } from "./ReceptionDetailsFooter";

interface StaticReceptionViewProps {
  config: ReceptionConfig;
}

/**
 * Reduced-motion static fallback showing the final 0651 frame with the full
 * 6-group HTML card immediately revealed and complete accessible footer details.
 */
export function StaticReceptionView({ config }: StaticReceptionViewProps) {
  const overlayRef = useRef<ReceptionCardOverlayHandle | null>(null);

  useEffect(() => {
    overlayRef.current?.setReveal(1, RECEPTION_LAST_FRAME);
  }, []);

  return (
    <main className="min-h-dvh w-full bg-[#efe3cf] text-[#49382D]">
      <section
        aria-label="Reception invitation"
        className="flex min-h-dvh w-full flex-col items-center justify-center px-4 py-6"
      >
        <div
          className="relative overflow-hidden bg-[#efe3cf] shadow-[0_20px_70px_rgba(73,56,45,0.14)]"
          style={{
            width: "min(92vw, calc(84dvh * 9 / 16))",
            height: "min(84dvh, calc(92vw * 16 / 9))",
            containerType: "size",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={receptionFrameUrl(RECEPTION_LAST_FRAME)}
            alt="Final ornate ivory reception invitation card for Akshay and Payal."
            loading="eager"
            decoding="async"
            className="block h-full w-full object-contain"
          />
          <ReceptionCardOverlay ref={overlayRef} config={config} />
        </div>

        <a
          href="#reception-details"
          className="font-cinzel mt-5 inline-flex min-h-[42px] items-center justify-center rounded-[2px] border border-[#A58A58]/65 px-5 py-2 text-[10px] font-medium tracking-[0.2em] text-[#49382D] uppercase transition-colors hover:bg-[#e7d8c1] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#A58A58]"
        >
          Location &amp; Map ↓
        </a>
      </section>

      <ReceptionDetailsFooter config={config} />
    </main>
  );
}
