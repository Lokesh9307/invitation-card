"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { InvitationConfig } from "@/config/invitation.config";
import { ClosingScene } from "./ClosingScene";
import { CoupleIntroduction } from "./CoupleIntroduction";
import { EventInformation } from "./EventInformation";
import { InvitationMessage } from "./InvitationMessage";
import { LocationSection } from "./LocationSection";
import { PhotoGallery } from "./PhotoGallery";
import { RSVPSection } from "./RSVPSection";

gsap.registerPlugin(ScrollTrigger);

interface InvitationDetailsProps {
  config: InvitationConfig;
  onReplay: () => void;
}

export function InvitationDetails({ config, onReplay }: InvitationDetailsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>("[data-editorial-reveal]");
      blocks.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          },
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      id="invitation-details"
      className="relative w-full bg-gradient-to-b from-[#090C15] via-[#10172E]/55 to-[#090C15]"
    >
      {/* Subtle architectural hairline top separator */}
      <div
        className="mx-auto h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#C6A15B]/40 to-transparent"
        aria-hidden="true"
      />

      <div data-editorial-reveal>
        <CoupleIntroduction
          brideName={config.brideName}
          groomName={config.groomName}
          familyName={config.familyName}
          brideParents={config.brideParents}
          groomParents={config.groomParents}
          coupleIntro={config.coupleIntro}
        />
      </div>

      <div data-editorial-reveal>
        <InvitationMessage
          greeting={config.invitationGreeting}
          message={config.invitationMessage}
        />
      </div>

      <div data-editorial-reveal>
        <EventInformation
          eventTitle={config.eventTitle}
          date={config.date}
          day={config.day}
          time={config.time}
          venueName={config.venueName}
          venueAddress={config.venueAddress}
          events={config.events}
        />
      </div>

      <div data-editorial-reveal>
        <LocationSection
          venueName={config.venueName}
          venueAddress={config.venueAddress}
          googleMapsUrl={config.googleMapsUrl}
        />
      </div>

      <div data-editorial-reveal>
        <RSVPSection
          rsvpUrl={config.rsvpUrl}
          whatsappRsvpNumber={config.whatsappRsvpNumber}
          brideName={config.brideName}
          groomName={config.groomName}
        />
      </div>

      <div data-editorial-reveal>
        <PhotoGallery gallery={config.gallery} />
      </div>

      <div data-editorial-reveal>
        <ClosingScene
          thankYouHeading={config.thankYouHeading}
          thankYouMessage={config.thankYouMessage}
          replayButtonText={config.replayButtonText}
          brideName={config.brideName}
          groomName={config.groomName}
          onReplay={onReplay}
        />
      </div>
    </div>
  );
}
