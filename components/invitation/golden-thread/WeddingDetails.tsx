"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { InvitationConfig } from "@/config/invitation.config";

interface WeddingDetailsProps {
  config: InvitationConfig;
  onReplay?: () => void;
}

function ThreadDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-4 text-[#a9803f] ${className}`}
    >
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#a9803f]/55 sm:w-20" />
      <svg width="34" height="20" viewBox="0 0 34 20" fill="none">
        <path
          d="M17 2c-3 4-7 5.4-12 7.8 5 2.4 9 3.8 12 8.2 3-4.4 7-5.8 12-8.2-5-2.4-9-3.8-12-7.8Z"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="17" cy="10" r="2" stroke="currentColor" strokeWidth="0.9" />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#a9803f]/55 sm:w-20" />
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="font-display text-[10px] font-medium tracking-[0.34em] text-[#8a6428] uppercase sm:text-[11px]">
      {children}
    </p>
  );
}

type Attendance = "attending" | "unable";
type RsvpState =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent"; message: string }
  | { state: "error"; message: string };

function RsvpSection({
  config,
  couple,
}: {
  config: InvitationConfig;
  couple: string;
}) {
  const endpoint = config.rsvpUrl.trim();
  const whatsapp = config.whatsappRsvpNumber.replace(/[^\d]/g, "");
  const hasEndpoint = endpoint.length > 0;
  const hasWhatsapp = whatsapp.length >= 8;
  const live = hasEndpoint || hasWhatsapp;

  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("attending");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<RsvpState>({ state: "idle" });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const guestName = name.trim();
    if (!guestName) {
      setStatus({ state: "error", message: "Please share your name before replying." });
      return;
    }

    const payload = {
      guestName,
      attendance,
      guestCount: attendance === "attending" ? guests : 0,
      message: note.trim(),
    };

    if (hasEndpoint) {
      setStatus({ state: "sending" });
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(String(response.status));
        setStatus({
          state: "sent",
          message: `Thank you, ${guestName}. Your reply has been received.`,
        });
      } catch {
        setStatus({
          state: "error",
          message: "We could not send your reply just now. Please try again.",
        });
      }
      return;
    }

    if (hasWhatsapp) {
      const lines = [
        `RSVP for ${couple}`,
        `Name: ${guestName}`,
        `Response: ${
          attendance === "attending"
            ? `Attending (${guests} guest${guests > 1 ? "s" : ""})`
            : "Unable to attend"
        }`,
        ...(payload.message ? [`Note: ${payload.message}`] : []),
      ];
      window.open(
        `https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`,
        "_blank",
        "noopener,noreferrer",
      );
      setStatus({
        state: "sent",
        message: "WhatsApp is ready — press send there to complete your reply.",
      });
    }
  };

  if (!live) {
    return (
      <p className="mx-auto mt-6 max-w-md font-display text-[17px] leading-relaxed text-[#5e4434] italic">
        Kindly share your reply with the family. We look forward to celebrating with you.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-lg space-y-5 text-left" noValidate>
      <div>
        <label
          htmlFor="rsvp-name"
          className="block font-display text-[10px] tracking-[0.24em] text-[#6c5848] uppercase"
        >
          Your Name
        </label>
        <input
          id="rsvp-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Full name"
          className="mt-2 w-full rounded-[2px] border border-[#b89b78]/55 bg-[#fbf4e8] px-4 py-3 font-display text-[16px] text-[#3b271e] placeholder:text-[#6c5848]/45 focus:border-[#8a6428] focus:outline-none"
        />
      </div>

      <fieldset>
        <legend className="block font-display text-[10px] tracking-[0.24em] text-[#6c5848] uppercase">
          Will you join us?
        </legend>
        <div className="mt-2.5 grid grid-cols-2 gap-3">
          {(
            [
              ["attending", "Joyfully attending"],
              ["unable", "Unable to attend"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setAttendance(value)}
              aria-pressed={attendance === value}
              className={`min-h-[46px] cursor-pointer rounded-[2px] border px-3 py-2.5 font-display text-[10px] tracking-[0.1em] uppercase transition-colors ${
                attendance === value
                  ? "border-[#7c2d26] bg-[#7c2d26] text-[#fbf3e5]"
                  : "border-[#b89b78]/55 bg-transparent text-[#5e4434] hover:border-[#8a6428]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {attendance === "attending" && (
        <div>
          <label
            htmlFor="rsvp-guests"
            className="block font-display text-[10px] tracking-[0.24em] text-[#6c5848] uppercase"
          >
            Guests
          </label>
          <select
            id="rsvp-guests"
            value={guests}
            onChange={(event) => setGuests(Number(event.target.value))}
            className="mt-2 w-full rounded-[2px] border border-[#b89b78]/55 bg-[#fbf4e8] px-4 py-3 font-display text-[16px] text-[#3b271e] focus:border-[#8a6428] focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="rsvp-note"
          className="block font-display text-[10px] tracking-[0.24em] text-[#6c5848] uppercase"
        >
          A Note or Blessing <span className="normal-case">(optional)</span>
        </label>
        <textarea
          id="rsvp-note"
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Share a blessing or a note for the family"
          className="mt-2 w-full resize-y rounded-[2px] border border-[#b89b78]/55 bg-[#fbf4e8] px-4 py-3 font-display text-[16px] text-[#3b271e] placeholder:text-[#6c5848]/45 focus:border-[#8a6428] focus:outline-none"
        />
      </div>

      <div className="pt-1 text-center">
        <button
          type="submit"
          disabled={status.state === "sending"}
          className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[2px] border border-[#7c2d26] bg-[#7c2d26] px-7 py-3 font-display text-[10px] font-medium tracking-[0.24em] text-[#fbf3e5] uppercase transition-colors hover:border-[#5a211f] hover:bg-[#5a211f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6428] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {status.state === "sending"
            ? "Sending…"
            : hasEndpoint
              ? "Send RSVP"
              : "Reply on WhatsApp"}
        </button>
      </div>

      {status.state === "sent" && (
        <p
          role="status"
          className="border border-[#a9803f]/35 bg-[#fbf4e8] px-4 py-3 text-center font-display text-[13px] leading-relaxed text-[#4a3024]"
        >
          {status.message}
        </p>
      )}

      {status.state === "error" && (
        <p
          role="alert"
          className="border border-[#7c2d26]/45 bg-[#7c2d26]/8 px-4 py-3 text-center font-display text-[13px] leading-relaxed text-[#7c2d26]"
        >
          {status.message}
        </p>
      )}
    </form>
  );
}

export function WeddingDetails({ config, onReplay }: WeddingDetailsProps) {
  const bride = config.brideName.trim();
  const groom = config.groomName.trim();
  const hasNames = Boolean(bride && groom);
  const couple = hasNames ? `${bride} & ${groom}` : "The Bride & The Groom";

  const mainWhen = [config.day, config.date, config.time]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" · ");
  const mainWhere = [config.venueName, config.venueAddress]
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" — ");
  const family = [config.familyName, config.brideParents, config.groomParents]
    .map((value) => value.trim())
    .filter(Boolean);

  return (
    <section
      id="invitation-details"
      aria-label="Wedding invitation details"
      className="relative w-full bg-[#f4ebdd] text-[#3b271e]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(169,128,63,0.45),transparent)]"
      />

      <div className="mx-auto max-w-3xl px-6 pt-20 pb-12 text-center sm:px-10 sm:pt-28">
        <SectionLabel>{hasNames ? "Together With Our Families" : "With Joyful Hearts"}</SectionLabel>
        <h1 className="font-display mt-5 text-[2.6rem] leading-[1.04] font-normal tracking-[0.02em] text-[#45261d] sm:text-[3.6rem]">
          {couple}
        </h1>

        {family.length > 0 && (
          <p className="mx-auto mt-4 max-w-xl font-display text-[12px] leading-relaxed tracking-[0.03em] text-[#6c5848]">
            {family.join(" · ")}
          </p>
        )}

        <ThreadDivider className="mt-8" />

        <p className="mx-auto mt-8 max-w-xl font-display text-[21px] leading-[1.55] text-[#4a3024] italic sm:text-[23px]">
          {config.invitationGreeting || "With the blessings of our elders and loved ones"}
        </p>
        <p className="mx-auto mt-4 max-w-xl font-display text-[17px] leading-[1.8] text-[#5e4434] sm:text-[18px]">
          {config.invitationMessage}
        </p>
        <p className="mx-auto mt-5 max-w-xl font-display text-[17px] leading-[1.7] text-[#7c2d26] italic">
          {config.coupleIntro}
        </p>
      </div>

      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <ThreadDivider />
      </div>

      <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:px-10 sm:py-20">
        <SectionLabel>The Celebration</SectionLabel>
        <h2 className="font-display mt-4 text-3xl font-normal tracking-[0.02em] text-[#45261d] sm:text-4xl">
          {mainWhen || mainWhere ? "Save the Date" : "The Invitation"}
        </h2>

        {mainWhen || mainWhere ? (
          <dl className="mx-auto mt-8 grid max-w-xl gap-6 text-center sm:grid-cols-2">
            {mainWhen && (
              <div>
                <dt className="font-display text-[9px] font-medium tracking-[0.26em] text-[#8a6428] uppercase">
                  When
                </dt>
                <dd className="mt-2 font-display text-[19px] leading-relaxed text-[#4a3024]">
                  {mainWhen}
                </dd>
              </div>
            )}
            {mainWhere && (
              <div>
                <dt className="font-display text-[9px] font-medium tracking-[0.26em] text-[#8a6428] uppercase">
                  Where
                </dt>
                <dd className="mt-2 font-display text-[19px] leading-relaxed text-[#4a3024]">
                  {mainWhere}
                </dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="mx-auto mt-7 max-w-md font-display text-[18px] leading-relaxed text-[#5e4434] italic">
            The date, time and venue will be shared with the invitation.
          </p>
        )}

        {config.googleMapsUrl.trim() && (
          <a
            href={config.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex min-h-[46px] items-center justify-center rounded-[2px] border border-[#8a6428]/60 px-6 py-3 font-display text-[10px] font-medium tracking-[0.22em] text-[#4a3024] uppercase transition-colors hover:border-[#8a6428] hover:bg-[#ebdfcb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6428]"
          >
            Open Directions ↗
          </a>
        )}
      </div>

      {config.events.length > 0 && (
        <>
          <div className="mx-auto max-w-3xl px-6 sm:px-10">
            <ThreadDivider />
          </div>
          <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:px-10">
            <SectionLabel>Order of Celebration</SectionLabel>
            <div className="mt-8 space-y-8">
              {config.events.map((event) => (
                <article key={event.id} className="mx-auto max-w-xl">
                  <h3 className="font-display text-2xl text-[#45261d]">{event.eventTitle}</h3>
                  <p className="mt-2 font-display text-[15px] leading-relaxed text-[#5e4434]">
                    {[event.day, event.date, event.time].filter(Boolean).join(" · ")}
                  </p>
                  <p className="font-display text-[15px] leading-relaxed text-[#5e4434]">
                    {[event.venueName, event.venueAddress].filter(Boolean).join(" — ")}
                  </p>
                  {event.attireNote && (
                    <p className="mt-2 font-display text-[13px] text-[#6c5848] italic">
                      {event.attireNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </>
      )}

      {config.gallery.length > 0 && (
        <>
          <div className="mx-auto max-w-3xl px-6 sm:px-10">
            <ThreadDivider />
          </div>
          <div className="mx-auto max-w-4xl px-6 py-16 text-center sm:px-10">
            <SectionLabel>Moments</SectionLabel>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {config.gallery.map((photo) => (
                <figure key={photo.id} className="overflow-hidden rounded-[2px] border border-[#a9803f]/30 bg-[#e9dcc8]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  {photo.caption && (
                    <figcaption className="px-2 py-2 font-display text-[11px] text-[#6c5848]">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <ThreadDivider />
      </div>

      <div className="mx-auto max-w-3xl px-6 py-16 text-center sm:px-10 sm:py-20">
        <SectionLabel>Kindly Respond</SectionLabel>
        <h2 className="font-display mt-4 text-3xl font-normal tracking-[0.02em] text-[#45261d] sm:text-4xl">
          RSVP
        </h2>
        <p className="mx-auto mt-3 max-w-md font-display text-[16px] leading-relaxed text-[#6c5848]">
          Your presence would mean the world to us. Please let us know if you can join
          the celebration.
        </p>
        <RsvpSection config={config} couple={couple} />
      </div>

      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <ThreadDivider />
      </div>

      <footer className="mx-auto max-w-2xl px-6 pt-16 pb-24 text-center sm:px-10 sm:pt-20">
        <SectionLabel>{config.thankYouHeading || "With Gratitude & Warmth"}</SectionLabel>
        <p className="mx-auto mt-5 max-w-lg font-display text-[22px] leading-relaxed text-[#4a3024] italic sm:text-[25px]">
          {config.thankYouMessage}
        </p>
        <p className="font-display mt-8 text-[2rem] tracking-[0.02em] text-[#45261d]">{couple}</p>

        {onReplay && (
          <button
            type="button"
            onClick={onReplay}
            className="mt-9 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#8a6428]/50 px-6 py-3 font-display text-[10px] font-medium tracking-[0.22em] text-[#4a3024] uppercase transition-colors hover:border-[#8a6428] hover:bg-[#ebdfcb] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8a6428]"
          >
            <span aria-hidden="true">↑</span>
            <span>{config.replayButtonText || "Replay the Golden Thread"}</span>
          </button>
        )}
      </footer>
    </section>
  );
}
