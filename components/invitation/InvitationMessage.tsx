import React from "react";
import { CornerFiligree } from "./OrnamentalMotifs";

interface InvitationMessageProps {
  greeting: string;
  message: string;
}

export function InvitationMessage({ greeting, message }: InvitationMessageProps) {
  return (
    <section aria-labelledby="invitation-message-heading" className="mx-auto max-w-2xl px-6 py-10">
      <div className="relative border-y border-[#C6A15B]/25 bg-[#10172E]/35 px-6 py-12 text-center sm:px-12 sm:py-16">
        <CornerFiligree position="top-left" />
        <CornerFiligree position="top-right" />
        <CornerFiligree position="bottom-left" />
        <CornerFiligree position="bottom-right" />

        <p
          id="invitation-message-heading"
          className="text-[10px] font-medium tracking-[0.32em] text-[#C6A15B] uppercase sm:text-[11px]"
        >
          {greeting}
        </p>

        <blockquote className="font-display mx-auto mt-6 max-w-xl text-2xl leading-relaxed font-normal text-[#E8D9B9] italic sm:text-3xl">
          &ldquo;{message}&rdquo;
        </blockquote>
      </div>
    </section>
  );
}
