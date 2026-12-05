"use client";

import { forwardRef, useImperativeHandle, useRef, type CSSProperties, type ReactNode } from "react";
import {
  RECEPTION_PANEL_BOUNDS,
  RECEPTION_REVEAL_THRESHOLDS,
  computeHeadingMask,
  type ReceptionConfig,
} from "@/config/reception.config";

export interface ReceptionCardOverlayHandle {
  setReveal: (revealProgress: number, framePos: number) => void;
}

interface ReceptionCardOverlayProps {
  config: ReceptionConfig;
}

// Subtle carved parchment relief beneath natural thick Berkshire Swash strokes for royal depth.
const SCRIPT_BOLD_STYLE: CSSProperties = {
  textShadow:
    "0 1px 0 rgba(255, 246, 224, 0.72), 0 2px 6px rgba(122, 92, 50, 0.16)",
};

function smoothWindow(value: number, threshold: number, feather = 0.055): number {
  const start = Math.max(0, threshold - feather * 0.45);
  const t = Math.max(0, Math.min(1, (value - start) / feather));
  return t * t * (3 - 2 * t);
}

/**
 * Renders digits with classic Cinzel lining numerals so numeric dates, times,
 * and pin codes read sharply alongside decorative swash typography.
 */
function renderWithCrispNumerals(text: string): ReactNode {
  const parts = text.split(/(\d+)/);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    /^\d+$/.test(part) ? (
      <span key={`${idx}-${part}`} className="font-numeral font-bold tracking-[0.02em]">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Symmetrical antique-bronze botanical branch divider matching the reference video styling.
 */
function BotanicalDivider({ className = "mt-1.5" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-[76%] items-center justify-center gap-1.5 ${className}`}
    >
      <span className="h-[1px] flex-1 bg-[#7A5C32]/70" />
      <svg
        viewBox="0 0 64 14"
        className="h-[9px] w-[38px] shrink-0 text-[#523B28]"
        fill="none"
      >
        <path
          d="M4 7 H60"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M20 7 C22 3.5, 25 3, 27 6.5 M20 7 C22 10.5, 25 11, 27 7.5 M28 7 C30 2.5, 34 2.5, 36 7 M28 7 C30 11.5, 34 11.5, 36 7 M37 7 C39 3.5, 42 3, 44 6.5 M37 7 C39 10.5, 42 11, 44 7.5"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <circle cx="32" cy="7" r="1.4" fill="#7A5C32" />
      </svg>
      <span className="h-[1px] flex-1 bg-[#7A5C32]/70" />
    </div>
  );
}

/**
 * Vehicle-synchronized reception invitation typography layered strictly inside the
 * source central panel (`33.89% / 32.22% / 33.33% / 48.96%`).
 *
 * - Layer 1 (Pre-Car Carpet Banner): Bold stacked "Save / THE / Date" &
 *   "RECEPTION INVITATION" filling the complete carpet before the vehicle passes,
 *   cleanly erased top-to-bottom along the front bumper line (`264..432`) and
 *   permanently gone once the vehicle passes (`432..651`).
 * - Layer 2 (Post-Car Details): Progressively reveals Name (`Akshay & Payal`),
 *   Date/Time (`28th February` / `Time – 6 PM onwards`), and bold high-contrast
 *   Venue (`VENUE:` + Nagpur address) behind the trailing car roof.
 */
export const ReceptionCardOverlay = forwardRef<
  ReceptionCardOverlayHandle,
  ReceptionCardOverlayProps
>(function ReceptionCardOverlay({ config }, ref) {
  const prePassClipRef = useRef<HTMLDivElement | null>(null);
  const bodyClipRef = useRef<HTMLDivElement | null>(null);
  const groupRefs = useRef<Array<HTMLDivElement | null>>([]);

  useImperativeHandle(
    ref,
    () => ({
      setReveal(rawReveal: number, framePos: number) {
        const reveal = Math.max(0, Math.min(1, rawReveal));
        const clipBottom = ((1 - reveal) * 100).toFixed(3);

        // 1. Pre-car "Save The Date" carpet fill (wiped at car front bumper, hidden after pass)
        const preMask = computeHeadingMask(framePos, reveal);
        const preEl = prePassClipRef.current;
        if (preEl) {
          preEl.style.opacity = preMask.opacity.toFixed(3);
          preEl.style.clipPath = `inset(${preMask.topClipPercent.toFixed(2)}% 0 ${preMask.bottomClipPercent.toFixed(2)}% 0)`;
          preEl.dataset.headingVisible =
            preMask.opacity > 0.1 && preMask.topClipPercent < 98
              ? "true"
              : "false";
        }

        // 2. Post-car card details strictly uncovered behind the trailing vehicle roof
        const bodyEl = bodyClipRef.current;
        if (bodyEl) {
          bodyEl.style.clipPath = `inset(0 0 ${clipBottom}% 0)`;
          bodyEl.dataset.reveal = reveal.toFixed(4);
        }

        const thresholds = [
          0.02, // Group 0: Where forever begins
          RECEPTION_REVEAL_THRESHOLDS.coupleNames, // Group 1: Akshay & Payal
          RECEPTION_REVEAL_THRESHOLDS.time, // Group 2: Date & Time
          RECEPTION_REVEAL_THRESHOLDS.venueAddress, // Group 3: Bold Venue
        ];

        for (let i = 0; i < thresholds.length; i += 1) {
          const el = groupRefs.current[i];
          if (!el) continue;
          const alpha =
            reveal >= 0.999 ? 1 : smoothWindow(reveal, thresholds[i]);
          el.style.opacity = alpha.toFixed(3);
          el.style.transform = `translate3d(0, ${((1 - alpha) * 4).toFixed(2)}px, 0)`;
        }
      },
    }),
    [],
  );

  const registerGroup = (idx: number) => (node: HTMLDivElement | null) => {
    groupRefs.current[idx] = node;
  };

  return (
    <div
      aria-live="off"
      className="pointer-events-none absolute z-20 select-none"
      style={{
        left: `${RECEPTION_PANEL_BOUNDS.leftPercent}%`,
        width: `${RECEPTION_PANEL_BOUNDS.widthPercent}%`,
        top: `${RECEPTION_PANEL_BOUNDS.topPercent}%`,
        height: `${RECEPTION_PANEL_BOUNDS.heightPercent}%`,
      }}
    >
      {/* Layer 1: Pre-Car Complete Carpet Banner (Save / THE / Date + RECEPTION INVITATION) */}
      <div
        ref={prePassClipRef}
        data-testid="reception-heading-clip"
        data-heading-visible="false"
        className="absolute inset-0 flex flex-col items-center justify-between px-[5%] py-[12%] text-center will-change-[clip-path,opacity]"
        style={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
      >
        <div
          aria-hidden="true"
          className="flex w-[60%] items-center justify-center gap-1.5"
        >
          <span className="h-[1px] flex-1 bg-[#7A5C32]/65" />
          <span className="h-[4px] w-[4px] rotate-45 bg-[#7A5C32]" />
          <span className="h-[1px] flex-1 bg-[#7A5C32]/65" />
        </div>

        <div className="flex w-full flex-col items-center justify-center gap-[2px]">
          <p
            className="font-script text-[#24160F]"
            style={{
              ...SCRIPT_BOLD_STYLE,
              fontSize: "clamp(26px, 8.1cqw, 44px)",
              lineHeight: 0.94,
            }}
          >
            Save
          </p>

          <div className="my-1.5 flex items-center justify-center gap-2">
            <span className="h-[1px] w-5 bg-[#7A5C32]" />
            <span
              className="font-cinzel font-black tracking-[0.24em] text-[#24160F] uppercase"
              style={{ fontSize: "clamp(10px, 2.75cqw, 15px)", lineHeight: 1.1 }}
            >
              THE
            </span>
            <span className="h-[1px] w-5 bg-[#7A5C32]" />
          </div>

          <p
            className="font-script text-[#24160F]"
            style={{
              ...SCRIPT_BOLD_STYLE,
              fontSize: "clamp(26px, 8.1cqw, 44px)",
              lineHeight: 0.94,
            }}
          >
            Date
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-center gap-3">
          <BotanicalDivider className="mt-0" />
          <p
            className="font-cinzel font-bold tracking-[0.13em] text-[#241710] uppercase"
            style={{ fontSize: "clamp(9.2px, 2.5cqw, 14px)", lineHeight: 1.45 }}
          >
            <span className="block">RECEPTION</span>
            <span className="block">INVITATION</span>
          </p>
          <BotanicalDivider className="mt-0" />
        </div>

        <div
          aria-hidden="true"
          className="flex w-[60%] items-center justify-center gap-1.5"
        >
          <span className="h-[1px] flex-1 bg-[#7A5C32]/65" />
          <span className="h-[4px] w-[4px] rotate-45 bg-[#7A5C32]" />
          <span className="h-[1px] flex-1 bg-[#7A5C32]/65" />
        </div>
      </div>

      {/* Layer 2: Post-Car Details (ONLY Name, Date/Time, and Prominent Bold Venue — NO Save The Date) */}
      <div
        ref={bodyClipRef}
        data-testid="reception-card-clip"
        data-reveal="0.0000"
        className="absolute inset-0 grid grid-rows-[0.30fr_1.22fr_0.72fr_1.76fr] items-center px-[3.5%] pt-[4.5%] pb-[8.5%] text-center will-change-[clip-path]"
        style={{ clipPath: "inset(0 0 100% 0)" }}
      >
        {/* Row 0: Subtle poetic opener right above names */}
        <div
          ref={registerGroup(0)}
          data-group="tagline"
          className="flex items-center justify-center will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 4px, 0)" }}
        >
          <p
            className="font-display font-black tracking-[0.04em] text-[#2A1C14]"
            style={{ fontSize: "clamp(9px, 2.28cqw, 13px)", lineHeight: 1.2 }}
          >
            {config.tagline}
          </p>
        </div>

        {/* Row 1: Couple Name Hero Calligraphy */}
        <div
          ref={registerGroup(1)}
          data-group="name"
          className="flex flex-col items-center justify-center will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 4px, 0)" }}
        >
          <p
            className="font-script text-[#24160F]"
            style={{
              ...SCRIPT_BOLD_STYLE,
              fontSize: "clamp(19px, 5.5cqw, 30px)",
              lineHeight: 1.02,
            }}
          >
            {config.groomName}
          </p>
          <span
            className="font-cinzel my-0.5 font-bold text-[#7A5C32]"
            style={{
              fontSize: "clamp(11px, 2.9cqw, 16px)",
              lineHeight: 1,
            }}
          >
            &amp;
          </span>
          <p
            className="font-script text-[#24160F]"
            style={{
              ...SCRIPT_BOLD_STYLE,
              fontSize: "clamp(19px, 5.5cqw, 30px)",
              lineHeight: 1.02,
            }}
          >
            {config.brideName}
          </p>
          <BotanicalDivider className="mt-2" />
        </div>

        {/* Row 2: Date & Time */}
        <div
          ref={registerGroup(2)}
          data-group="time"
          className="flex flex-col items-center justify-center will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 4px, 0)" }}
        >
          <p
            className="font-display font-black tracking-[0.03em] text-[#24160F]"
            style={{ fontSize: "clamp(11px, 2.85cqw, 15.5px)", lineHeight: 1.2 }}
          >
            {renderWithCrispNumerals(config.date)}
          </p>
          <p
            className="font-display mt-1 font-black tracking-[0.02em] text-[#24160F]"
            style={{ fontSize: "clamp(10px, 2.48cqw, 13.8px)", lineHeight: 1.25 }}
          >
            Time – {renderWithCrispNumerals(config.time)}
          </p>
        </div>

        {/* Row 3: Prominent High-Contrast Bold Venue */}
        <div
          ref={registerGroup(3)}
          data-group="venue"
          className="flex flex-col items-center justify-center will-change-[opacity,transform]"
          style={{ opacity: 0, transform: "translate3d(0, 4px, 0)" }}
        >
          <p
            className="font-cinzel font-black tracking-[0.14em] text-[#24160F] uppercase"
            style={{ fontSize: "clamp(11.5px, 3.05cqw, 16.5px)", lineHeight: 1.2 }}
          >
            Venue:
          </p>
          <address
            className="font-display mt-1.5 not-italic font-black text-[#24160F]"
            style={{
              textShadow: "0 1px 0 rgba(255, 248, 236, 0.45)",
            }}
          >
            {config.venueAddressLines.map((line, index) => (
              <span
                key={line}
                className="block font-black"
                style={{
                  fontSize:
                    index === 0
                      ? "clamp(11px, 2.95cqw, 16.5px)"
                      : "clamp(8.8px, 2.35cqw, 13.6px)",
                  lineHeight: index === 0 ? 1.24 : 1.32,
                }}
              >
                {renderWithCrispNumerals(line)}
              </span>
            ))}
          </address>
        </div>
      </div>
    </div>
  );
});
