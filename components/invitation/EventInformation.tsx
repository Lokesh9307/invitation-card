import React from "react";
import type { WeddingEventItem } from "@/config/invitation.config";
import { RoyalArchDivider } from "./OrnamentalMotifs";

interface EventInformationProps {
  eventTitle: string;
  date: string;
  day: string;
  time: string;
  venueName: string;
  venueAddress: string;
  events: WeddingEventItem[];
}

export function EventInformation({
  eventTitle,
  date,
  day,
  time,
  venueName,
  venueAddress,
  events,
}: EventInformationProps) {
  const resolvedEvents: WeddingEventItem[] =
    events.length > 0
      ? events
      : [
          {
            id: "primary-ceremony",
            eventTitle,
            date,
            day,
            time,
            venueName,
            venueAddress,
          },
        ];

  return (
    <section
      aria-labelledby="events-heading"
      className="mx-auto max-w-3xl px-6 py-16 text-center"
    >
      <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
        The Celebration
      </p>
      <h2
        id="events-heading"
        className="font-display mt-3 text-3xl font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-4xl"
      >
        Ceremony &amp; Schedule
      </h2>

      <RoyalArchDivider className="mt-5 mb-12" />

      <div className="space-y-12">
        {resolvedEvents.map((item) => {
          const titleText = item.eventTitle.trim() || "Wedding Ceremony";
          const dateText = item.date.trim() || "Date to be announced";
          const dayText = item.day.trim();
          const timeText = item.time.trim() || "Time to be announced";
          const venueText = item.venueName.trim() || "Venue to be announced";
          const addressText = item.venueAddress.trim();

          return (
            <article
              key={item.id}
              className="mx-auto max-w-xl border-b border-[#C6A15B]/20 pb-10 last:border-b-0 last:pb-0"
            >
              <h3 className="font-display text-2xl font-normal tracking-wide text-[#E8D9B9] sm:text-3xl">
                {titleText}
              </h3>

              <dl className="mt-6 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2 sm:gap-6">
                <div className="border-t border-[#C6A15B]/15 pt-4">
                  <dt className="text-[10px] tracking-[0.28em] text-[#C6A15B]/85 uppercase">
                    Date &amp; Day
                  </dt>
                  <dd className="mt-1.5 font-light text-[#E8D9B9]">
                    {dateText}
                    {dayText ? ` · ${dayText}` : ""}
                  </dd>
                </div>

                <div className="border-t border-[#C6A15B]/15 pt-4">
                  <dt className="text-[10px] tracking-[0.28em] text-[#C6A15B]/85 uppercase">
                    Time
                  </dt>
                  <dd className="mt-1.5 font-light text-[#E8D9B9]">{timeText}</dd>
                </div>

                <div className="border-t border-[#C6A15B]/15 pt-4 sm:col-span-2">
                  <dt className="text-[10px] tracking-[0.28em] text-[#C6A15B]/85 uppercase">
                    Venue
                  </dt>
                  <dd className="mt-1.5 font-normal text-[#E8D9B9]">{venueText}</dd>
                  {addressText && (
                    <dd className="mt-1 text-xs leading-relaxed font-light text-[#E8D9B9]/75">
                      {addressText}
                    </dd>
                  )}
                </div>

                {item.attireNote?.trim() && (
                  <div className="border-t border-[#C6A15B]/15 pt-4 sm:col-span-2">
                    <dt className="text-[10px] tracking-[0.28em] text-[#C6A15B]/85 uppercase">
                      Attire
                    </dt>
                    <dd className="mt-1.5 text-xs font-light text-[#E8D9B9]/80">
                      {item.attireNote}
                    </dd>
                  </div>
                )}
              </dl>
            </article>
          );
        })}
      </div>
    </section>
  );
}
