"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { ARTWORK_PLATES } from "@/config/invitation.config";
import { CornerFiligree, LotusCrest, RoyalArchDivider } from "./OrnamentalMotifs";

gsap.registerPlugin(ScrollTrigger);

interface CinematicScrollSceneProps {
  lenis: Lenis | null;
  brideName: string;
  groomName: string;
  coverTitle: string;
  shouldGlideOnMount: boolean;
  onGlideComplete?: () => void;
  onContinueToDetails: () => void;
}

/**
 * Scroll-driven 3D mechanical invitation choreography powered by GSAP ScrollTrigger + Lenis.
 *
 * Five tactile stages mapped smoothly across a sticky 9:16 portrait stage:
 *  I.   0.00 -> 0.23 : Midnight-navy envelope unseals (Lotus wax seal lifts, 3D V-flap swings -176deg open)
 *  II.  0.20 -> 0.41 : Ivory embossed Rajasthani palace card slides physically upward out of the V-pocket
 *  III. 0.40 -> 0.60 : Camera pushes into the engraved central arch as an arch portal expands into the real palace
 *  IV.  0.55 -> 0.76 : 3D carved teak & antique-gold palace doors swing open with warm lantern bloom
 *  V.   0.74 -> 1.00 : Couple enters at dusk and settles calmly into the illuminated midnight courtyard finale
 */
export function CinematicScrollScene({
  lenis,
  brideName,
  groomName,
  coverTitle,
  shouldGlideOnMount,
  onGlideComplete,
  onContinueToDetails,
}: CinematicScrollSceneProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Native crisp artwork refs
  const coverPlateRef = useRef<HTMLImageElement | null>(null);
  const plateDuskRef = useRef<HTMLImageElement | null>(null);
  const plateCourtyardRef = useRef<HTMLImageElement | null>(null);
  const plateDoorsRef = useRef<HTMLImageElement | null>(null);

  // Stage I & II: 3D Envelope & Emerging Card
  const envelopeStageRef = useRef<HTMLDivElement | null>(null);
  const envelopeFlapRef = useRef<HTMLDivElement | null>(null);
  const waxSealRef = useRef<HTMLDivElement | null>(null);
  const cardSlotRef = useRef<HTMLDivElement | null>(null);
  const cardZoomRef = useRef<HTMLDivElement | null>(null);

  // Stage III & IV: Arch Portal & 3D Carved Doors
  const portalRevealRef = useRef<HTMLDivElement | null>(null);
  const doorsAssemblyRef = useRef<HTMLDivElement | null>(null);
  const leftDoorRef = useRef<HTMLDivElement | null>(null);
  const rightDoorRef = useRef<HTMLDivElement | null>(null);
  const doorGlowRef = useRef<HTMLDivElement | null>(null);

  // Editorial captions & Finale overlay
  const caption0Ref = useRef<HTMLDivElement | null>(null);
  const caption1Ref = useRef<HTMLDivElement | null>(null);
  const caption2Ref = useRef<HTMLDivElement | null>(null);
  const caption3Ref = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const hasGlidedRef = useRef<boolean>(false);

  const [isFinaleReady, setIsFinaleReady] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const ctx = gsap.context(() => {
      // Establish clean initial mechanical states
      gsap.set(coverPlateRef.current, { opacity: 1, scale: 1 });
      gsap.set(envelopeStageRef.current, { opacity: 0, yPercent: 0 });
      gsap.set(envelopeFlapRef.current, { rotateX: 0, zIndex: 16 });
      gsap.set(waxSealRef.current, { opacity: 1, scale: 1, y: 0 });

      gsap.set(cardSlotRef.current, { yPercent: 44, scale: 0.84, opacity: 0 });
      gsap.set(cardZoomRef.current, { scale: 1, transformOrigin: "50% 56%" });

      gsap.set(portalRevealRef.current, {
        opacity: 0,
        clipPath: "circle(10% at 50% 53%)",
      });
      gsap.set(plateDoorsRef.current, { scale: 1.08, transformOrigin: "50% 55%" });
      gsap.set(doorsAssemblyRef.current, { opacity: 1 });
      gsap.set(leftDoorRef.current, { rotateY: 0, xPercent: 0 });
      gsap.set(rightDoorRef.current, { rotateY: 0, xPercent: 0 });
      gsap.set(doorGlowRef.current, { opacity: 0, scaleX: 0.35 });

      gsap.set(plateDuskRef.current, { opacity: 0, scale: 1.06 });
      gsap.set(plateCourtyardRef.current, { opacity: 0, scale: 1.05 });

      gsap.set(caption0Ref.current, { opacity: 1, y: 0 });
      gsap.set([caption1Ref.current, caption2Ref.current, caption3Ref.current], {
        opacity: 0,
        y: 14,
      });
      gsap.set(scrollCueRef.current, { opacity: 0.9 });
      gsap.set(progressBarRef.current, { scaleX: 0, transformOrigin: "left center" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
            const ready = self.progress >= 0.87;
            setIsFinaleReady((prev) => (prev === ready ? prev : ready));
          },
        },
      });

      // Keep timeline normalized over 10 timeline seconds (1s = 10% scroll)
      // STAGE I (0.0 -> 2.3): Clean crossfade into 3D Envelope, seal pops, flap opens -176deg
      tl.to(scrollCueRef.current, { opacity: 0, duration: 0.55 }, 0.15)
        .to(caption0Ref.current, { opacity: 0, y: -12, duration: 0.55 }, 0.25)
        .to(coverPlateRef.current, { opacity: 0, scale: 1.03, duration: 0.45 }, 0.15)
        .to(envelopeStageRef.current, { opacity: 1, duration: 0.45 }, 0.35)
        .to(waxSealRef.current, { scale: 1.18, y: -18, opacity: 0, duration: 0.55, ease: "power2.out" }, 0.6)
        .to(envelopeFlapRef.current, { rotateX: -176, duration: 1.25, ease: "power1.inOut" }, 0.75)
        // Drop opened flap behind emerging card pocket once rotated past vertical
        .set(envelopeFlapRef.current, { zIndex: 11 }, 1.45)

        // STAGE II (1.5 -> 3.8): Ivory palace card reveals & slides upward out of the V-pocket
        .to(cardSlotRef.current, { opacity: 1, duration: 0.45 }, 1.45)
        .to(caption1Ref.current, { opacity: 1, y: 0, duration: 0.55 }, 2.05)
        .to(
          cardSlotRef.current,
          { yPercent: -2, scale: 0.98, duration: 1.55, ease: "power1.inOut" },
          1.85
        )
        .to(
          envelopeStageRef.current,
          { yPercent: 86, opacity: 0, duration: 1.2, ease: "power2.in" },
          2.6
        )
        .to(caption1Ref.current, { opacity: 0, y: -12, duration: 0.5 }, 3.4)

        // STAGE III (3.6 -> 5.7): Zoom into engraved palace arch & expand portal into real palace
        .to(
          cardZoomRef.current,
          { scale: 3.55, duration: 1.95, ease: "power2.in" },
          3.65
        )
        .to(portalRevealRef.current, { opacity: 1, duration: 0.35 }, 3.85)
        .to(
          portalRevealRef.current,
          {
            clipPath: "circle(110% at 50% 53%)",
            duration: 1.55,
            ease: "power2.inOut",
          },
          3.95
        )
        .to(cardSlotRef.current, { opacity: 0, duration: 0.55 }, 5.15)

        // STAGE IV (5.5 -> 7.6): 3D Carved Teak & Gold Palace Doors swing open
        .to(caption2Ref.current, { opacity: 1, y: 0, duration: 0.55 }, 5.65)
        .to(doorGlowRef.current, { opacity: 0.95, scaleX: 1, duration: 0.8 }, 5.55)
        .to(
          leftDoorRef.current,
          { rotateY: -86, xPercent: -10, duration: 1.65, ease: "power2.inOut" },
          5.65
        )
        .to(
          rightDoorRef.current,
          { rotateY: 86, xPercent: 10, duration: 1.65, ease: "power2.inOut" },
          5.65
        )
        .to(plateDoorsRef.current, { scale: 1.0, duration: 1.9, ease: "power1.out" }, 5.6)
        .to(doorGlowRef.current, { opacity: 0, duration: 0.55 }, 6.85)
        .to(doorsAssemblyRef.current, { opacity: 0, duration: 0.5 }, 7.05)
        .to(caption2Ref.current, { opacity: 0, y: -12, duration: 0.55 }, 7.1)

        // STAGE V (7.3 -> 10.0): Dusk colonnade progression -> Starry Courtyard Finale hold
        .to(caption3Ref.current, { opacity: 1, y: 0, duration: 0.5 }, 7.35)
        .to(plateDuskRef.current, { opacity: 1, duration: 0.9 }, 7.35)
        .to(plateDuskRef.current, { scale: 1.0, duration: 1.4, ease: "power1.out" }, 7.35)
        .to(portalRevealRef.current, { opacity: 0, duration: 0.6 }, 7.75)
        .to(caption3Ref.current, { opacity: 0, y: -12, duration: 0.5 }, 8.2)
        .to(plateCourtyardRef.current, { opacity: 1, duration: 0.95 }, 8.05)
        .to(plateCourtyardRef.current, { scale: 1.0, duration: 1.0, ease: "power1.out" }, 8.05)
        .to(plateDuskRef.current, { opacity: 0, duration: 0.7 }, 8.35)
        // Explicit final hold padding so frame settles serenely (8.9 -> 10.0)
        .to({}, { duration: 1.0 }, 9.0);
    }, track);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  // Gentle opening glide right into the unsealing & 3D flap motion after "OPEN YOUR INVITATION"
  useEffect(() => {
    if (!shouldGlideOnMount || hasGlidedRef.current) return;
    hasGlidedRef.current = true;

    const timer = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track) {
        onGlideComplete?.();
        return;
      }

      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const travelDistance = Math.max(0, track.offsetHeight - window.innerHeight);
      const targetScroll = trackTop + travelDistance * 0.18;

      if (lenis) {
        lenis.scrollTo(targetScroll, {
          duration: 1.35,
          onComplete: () => onGlideComplete?.(),
        });
      } else {
        window.scrollTo({ top: targetScroll, behavior: "smooth" });
        window.setTimeout(() => onGlideComplete?.(), 950);
      }
    }, 110);

    return () => window.clearTimeout(timer);
  }, [shouldGlideOnMount, lenis, onGlideComplete]);

  const coupleTitle = [brideName, groomName].every((n) => n.trim().length > 0)
    ? `${brideName} & ${groomName}`
    : coverTitle || "The Royal Wedding";

  return (
    <section
      aria-label="Cinematic Royal Invitation"
      className="relative w-full bg-[#090C15]"
    >
      {/* Generous scroll runway so all 5 mechanical stages unfold deliberately */}
      <div ref={trackRef} className="relative h-[460dvh] w-full md:h-[500dvh]">
        <div className="sticky top-0 flex h-dvh w-full items-center justify-center overflow-hidden bg-[#090C15]">
          {/* Soft ambient backdrop glow on wide desktop monitors */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_center,rgba(198,161,91,0.12)_0%,rgba(16,23,46,0.58)_45%,rgba(9,12,21,0.98)_86%)] md:block"
          />

          {/* Framed 9:16 portrait stage matching native artwork aspect ratio */}
          <div className="relative h-full w-full overflow-hidden bg-[#090C15] md:my-4 md:aspect-[9/16] md:h-[min(92dvh,880px)] md:w-auto md:max-w-[495px] md:rounded-sm md:border md:border-[#C6A15B]/30 md:shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
            {/* =================================================================== */}
            {/* BACKGROUND COURTYARD & DUSK COLONNADE PLATES (NATIVE HIGH-RES)       */}
            {/* =================================================================== */}
            <img
              ref={plateCourtyardRef}
              src={ARTWORK_PLATES.courtyardNight}
              alt="Illuminated royal palace courtyard beneath the night stars"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-[1] h-full w-full select-none object-cover object-center will-change-transform"
            />

            <img
              ref={plateDuskRef}
              src={ARTWORK_PLATES.palaceDusk}
              alt="Bride and groom seen from behind walking through the dusk colonnade"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-[2] h-full w-full select-none object-cover object-center will-change-transform"
            />

            {/* =================================================================== */}
            {/* STAGE III & IV: ARCH PORTAL WINDOW & 3D CARVED PALACE DOORS         */}
            {/* =================================================================== */}
            <div
              ref={portalRevealRef}
              data-stage="portal"
              className="pointer-events-none absolute inset-0 z-[18] overflow-hidden bg-[#090C15] will-change-[clip-path,opacity]"
            >
              <img
                ref={plateDoorsRef}
                src={ARTWORK_PLATES.palaceDoors}
                alt="Bride and groom seen from behind entering the grand palace doorway"
                decoding="async"
                draggable={false}
                className="h-full w-full select-none object-cover object-center will-change-transform"
              />

              {/* Subtle golden rim vignette framing the portal */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(9,12,21,0.52)_100%)]"
              />

              {/* 3D Carved Palace Doors Assembly */}
              <div
                ref={doorsAssemblyRef}
                data-stage="doors"
                className="absolute inset-0 flex will-change-[opacity]"
                style={{ perspective: "1400px", transformStyle: "preserve-3d" }}
              >
                {/* Warm interior lantern seam glow as the doors part */}
                <div
                  ref={doorGlowRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-[1] w-32 -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(240,198,116,0.72)_0%,rgba(198,161,91,0.28)_45%,transparent_75%)] blur-xl will-change-transform"
                />

                {/* Left Carved Royal Door */}
                <div
                  ref={leftDoorRef}
                  data-door="left"
                  className="relative z-[2] h-full w-1/2 origin-left border-r border-[#C6A15B]/55 bg-[linear-gradient(135deg,#18100C_0%,#241711_55%,#120B08_100%)] shadow-[inset_-12px_0_30px_rgba(0,0,0,0.75)] will-change-transform"
                >
                  <div className="absolute inset-4 rounded-sm border border-[#C6A15B]/40 p-2.5 sm:inset-5">
                    <div className="flex h-full flex-col gap-3">
                      <div className="h-[34%] rounded-t-[60px] border border-[#C6A15B]/35 bg-[radial-gradient(circle_at_center,rgba(198,161,91,0.12)_0%,transparent_72%)]" />
                      <div className="h-[34%] border border-[#C6A15B]/35 bg-[linear-gradient(180deg,rgba(198,161,91,0.08),transparent)]" />
                      <div className="flex-1 border border-[#C6A15B]/35" />
                    </div>
                  </div>
                  {/* Antique brass door ring pull */}
                  <div className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#C6A15B]/85 bg-[#120B08] shadow-[0_0_16px_rgba(198,161,91,0.35)]">
                    <span className="h-3.5 w-3.5 rounded-full border border-[#E8D9B9]/70" />
                  </div>
                </div>

                {/* Right Carved Royal Door */}
                <div
                  ref={rightDoorRef}
                  data-door="right"
                  className="relative z-[2] h-full w-1/2 origin-right border-l border-[#C6A15B]/55 bg-[linear-gradient(225deg,#18100C_0%,#241711_55%,#120B08_100%)] shadow-[inset_12px_0_30px_rgba(0,0,0,0.75)] will-change-transform"
                >
                  <div className="absolute inset-4 rounded-sm border border-[#C6A15B]/40 p-2.5 sm:inset-5">
                    <div className="flex h-full flex-col gap-3">
                      <div className="h-[34%] rounded-t-[60px] border border-[#C6A15B]/35 bg-[radial-gradient(circle_at_center,rgba(198,161,91,0.12)_0%,transparent_72%)]" />
                      <div className="h-[34%] border border-[#C6A15B]/35 bg-[linear-gradient(180deg,rgba(198,161,91,0.08),transparent)]" />
                      <div className="flex-1 border border-[#C6A15B]/35" />
                    </div>
                  </div>
                  {/* Antique brass door ring pull */}
                  <div className="absolute left-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#C6A15B]/85 bg-[#120B08] shadow-[0_0_16px_rgba(198,161,91,0.35)]">
                    <span className="h-3.5 w-3.5 rounded-full border border-[#E8D9B9]/70" />
                  </div>
                </div>
              </div>
            </div>

            {/* =================================================================== */}
            {/* STAGE I & II: 3D ENVELOPE POCKET & EMERGING IVORY PALACE CARD       */}
            {/* =================================================================== */}
            <div
              data-stage="envelope-rig"
              className="pointer-events-none absolute inset-0 z-[10] flex items-center justify-center overflow-hidden"
              style={{ perspective: "1500px" }}
            >
              {/* Warm midnight-ivory soft surface lighting beneath the envelope */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(232,217,185,0.12)_0%,rgba(16,23,46,0.92)_58%,#090C15_100%)]"
              />

              {/* 3D Midnight-Navy Handmade Paper Envelope Assembly */}
              <div
                ref={envelopeStageRef}
                data-stage="envelope-assembly"
                className="relative z-[10] flex h-full w-full items-center justify-center will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Envelope Back Wall & Satin Interior Throat (z-[10]) */}
                <div
                  className="absolute inset-x-[6.5%] bottom-[9%] top-[19%] z-[10] rounded-sm border border-[#C6A15B]/45 bg-[linear-gradient(180deg,#1B2444_0%,#10172E_38%,#0B1124_100%)] shadow-[0_28px_70px_rgba(0,0,0,0.8)]"
                >
                  <div className="absolute inset-2.5 border border-[#C6A15B]/25" />
                </div>

                {/* 3D Hinged Triangular Flap (starts z-[16], drops to z-[11] when opened past -90deg) */}
                <div
                  ref={envelopeFlapRef}
                  data-stage="envelope-flap"
                  className="absolute inset-x-[6.5%] top-[19%] z-[16] h-[39%] origin-top will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* Exterior navy triangular flap */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      backfaceVisibility: "hidden",
                      background:
                        "linear-gradient(180deg, #161F3E 0%, #10172E 68%, #0C1226 100%)",
                      boxShadow: "inset 0 -1px 0 rgba(198,161,91,0.5)",
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      <polyline
                        points="2,1 50,96 98,1"
                        fill="none"
                        stroke="#C6A15B"
                        strokeOpacity="0.65"
                        strokeWidth="0.9"
                      />
                    </svg>
                  </div>

                  {/* Interior ivory-gold lining visible as flap folds upward */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      backfaceVisibility: "hidden",
                      transform: "rotateX(180deg)",
                      background:
                        "linear-gradient(180deg, #1E2849 0%, #131B36 100%)",
                    }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      <polyline
                        points="3,2 50,94 97,2"
                        fill="none"
                        stroke="#C6A15B"
                        strokeOpacity="0.45"
                        strokeWidth="0.8"
                      />
                    </svg>
                  </div>
                </div>

                {/* Front V-Pocket Lip (z-[14] sits IN FRONT of cardSlotRef z-[12] so the card slides out cleanly) */}
                <div
                  className="absolute inset-x-[6.5%] bottom-[9%] top-[19%] z-[14]"
                  style={{
                    clipPath:
                      "polygon(0 1%, 50% 50%, 100% 1%, 100% 100%, 0 100%)",
                    background:
                      "linear-gradient(180deg, #131B36 0%, #10172E 45%, #0B1021 100%)",
                  }}
                >
                  {/* Gold V-pocket edge filigree lines */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="h-full w-full"
                  >
                    <polyline
                      points="0,2 50,50 100,2"
                      fill="none"
                      stroke="#C6A15B"
                      strokeOpacity="0.6"
                      strokeWidth="0.65"
                    />
                    <rect
                      x="2.2"
                      y="2.2"
                      width="95.6"
                      height="95.6"
                      fill="none"
                      stroke="#C6A15B"
                      strokeOpacity="0.3"
                      strokeWidth="0.45"
                    />
                  </svg>
                  <CornerFiligree position="bottom-left" />
                  <CornerFiligree position="bottom-right" />
                </div>

                {/* Embossed Antique-Gold Lotus Wax Seal (z-[17]) */}
                <div
                  ref={waxSealRef}
                  data-stage="wax-seal"
                  className="absolute left-1/2 top-[53%] z-[17] -translate-x-1/2 -translate-y-1/2 will-change-transform"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E8D9B9]/65 bg-[radial-gradient(circle_at_35%_30%,#DFBE7A_0%,#C6A15B_45%,#8D6B32_100%)] shadow-[0_10px_28px_rgba(0,0,0,0.65),inset_0_2px_6px_rgba(255,244,214,0.45)] sm:h-24 sm:w-24">
                    <LotusCrest className="h-12 w-12 text-[#10172E]/85 sm:h-14 sm:w-14" />
                  </div>
                </div>
              </div>

              {/* Emerging Standalone Ivory Embossed Palace Card (z-[12] sliding out of pocket) */}
              <div
                ref={cardSlotRef}
                data-stage="palace-card"
                className="absolute inset-0 z-[12] flex items-center justify-center px-[7.5%] py-[10%] will-change-transform"
              >
                <div
                  ref={cardZoomRef}
                  data-stage="card-zoom"
                  className="relative w-full overflow-hidden rounded-[2px] shadow-[0_24px_65px_rgba(9,12,21,0.78)] will-change-transform"
                >
                  <img
                    src={ARTWORK_PLATES.palaceCard}
                    alt="Warm ivory royal wedding card embossed with an antique-gold Rajasthani palace archway"
                    decoding="async"
                    draggable={false}
                    className="block h-auto w-full select-none"
                  />
                </div>
              </div>
            </div>

            {/* =================================================================== */}
            {/* INITIAL ROYAL ENVELOPE PHOTO PLATE (01_envelope_cover.png)          */}
            {/* =================================================================== */}
            <img
              ref={coverPlateRef}
              src={ARTWORK_PLATES.envelope}
              alt="Midnight navy handmade paper invitation envelope sealed with an antique-gold lotus crest"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 z-[19] h-full w-full select-none object-cover object-center will-change-transform"
            />

            {/* Editorial scrim so HTML overlays remain effortlessly readable */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[22] bg-[linear-gradient(180deg,rgba(9,12,21,0.52)_0%,transparent_28%,transparent_64%,rgba(9,12,21,0.72)_100%)]"
            />

            {/* =================================================================== */}
            {/* STAGE-BY-STAGE EDITORIAL CAPTIONS                                   */}
            {/* =================================================================== */}
            <div
              ref={caption0Ref}
              className="pointer-events-none absolute inset-x-6 top-[11%] z-[25] text-center"
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.34em] text-[#C6A15B]">
                The Royal Seal
              </p>
            </div>

            <div
              ref={caption1Ref}
              className="pointer-events-none absolute inset-x-6 bottom-6 z-[25] flex justify-center text-center"
            >
              <p className="rounded-sm border border-[#C6A15B]/30 bg-[#090C15]/85 px-4 py-1.5 font-serif text-sm italic text-[#E8D9B9] backdrop-blur-sm sm:text-base">
                An invitation crafted in midnight navy, ivory &amp; antique gold
              </p>
            </div>

            <div
              ref={caption2Ref}
              className="pointer-events-none absolute inset-x-6 top-[11%] z-[25] text-center"
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.34em] text-[#C6A15B]">
                Through The Palace Doors
              </p>
            </div>

            <div
              ref={caption3Ref}
              className="pointer-events-none absolute inset-x-6 top-[11%] z-[25] text-center"
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.34em] text-[#C6A15B]">
                Hand In Hand Into Evening Light
              </p>
            </div>

            {/* Subtle scroll cue at start */}
            <div
              ref={scrollCueRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-7 z-[25] flex flex-col items-center gap-2 text-center"
            >
              <span className="font-sans text-[9px] uppercase tracking-[0.35em] text-[#E8D9B9]/85">
                Scroll to Open
              </span>
              <span className="block h-5 w-px bg-gradient-to-b from-[#C6A15B] to-transparent" />
            </div>

            {/* =================================================================== */}
            {/* SCENE 07: COURTYARD FINALE INVITATION OVERLAY                       */}
            {/* =================================================================== */}
            <div
              className={`absolute inset-x-0 top-[7%] z-[30] flex flex-col items-center px-6 text-center transition-all duration-400 ${
                isFinaleReady
                  ? "visible translate-y-0 opacity-100"
                  : "pointer-events-none invisible translate-y-4 opacity-0"
              }`}
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.36em] text-[#C6A15B]">
                Welcome to the Celebration
              </p>

              <h2 className="mt-2.5 font-serif text-2xl font-normal tracking-[0.04em] text-[#E8D9B9] drop-shadow-[0_2px_18px_rgba(9,12,21,0.95)] sm:text-3xl">
                {coupleTitle}
              </h2>

              <RoyalArchDivider className="mt-2.5 w-32 opacity-90" />

              <button
                type="button"
                onClick={onContinueToDetails}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2.5 rounded-sm border border-[#C6A15B]/75 bg-[#090C15]/85 px-6 py-2.5 font-sans text-[10px] uppercase tracking-[0.28em] text-[#E8D9B9] backdrop-blur-sm transition-colors hover:border-[#C6A15B] hover:bg-[#10172E]"
              >
                <span>Enter the Celebration</span>
                <span aria-hidden="true" className="text-[#C6A15B]">
                  ↓
                </span>
              </button>
            </div>

            {/* Fine antique-gold progress hairline along bottom edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[30] h-[2px] bg-[#E8D9B9]/10"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full bg-gradient-to-r from-[#C6A15B]/60 via-[#C6A15B] to-[#E8D9B9]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
