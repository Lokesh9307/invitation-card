"use client";

import React, { useState } from "react";
import { CornerFiligree, RoyalArchDivider } from "./OrnamentalMotifs";

interface RSVPSectionProps {
  rsvpUrl: string;
  whatsappRsvpNumber: string;
  brideName: string;
  groomName: string;
}

type AttendanceChoice = "attending" | "unable";

type SubmissionState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "submitted"; detail: string }
  | { status: "whatsapp"; url: string }
  | { status: "preview"; summary: string }
  | { status: "error"; message: string };

export function RSVPSection({
  rsvpUrl,
  whatsappRsvpNumber,
  brideName,
  groomName,
}: RSVPSectionProps) {
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState<AttendanceChoice>("attending");
  const [guestCount, setGuestCount] = useState<number>(1);
  const [message, setMessage] = useState("");
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" });

  const hasEndpoint = Boolean(rsvpUrl.trim());
  const sanitizedWhatsapp = whatsappRsvpNumber.replace(/[^\d]/g, "");
  const hasWhatsapp = sanitizedWhatsapp.length >= 8;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    if (!trimmedName) {
      setSubmission({ status: "error", message: "Please enter your name before submitting." });
      return;
    }

    const payload = {
      guestName: trimmedName,
      attendance,
      guestCount: attendance === "attending" ? guestCount : 0,
      message: message.trim(),
    };

    if (hasEndpoint) {
      setSubmission({ status: "submitting" });
      try {
        const res = await fetch(rsvpUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`Server responded with status ${res.status}`);
        }
        setSubmission({
          status: "submitted",
          detail: `Thank you, ${trimmedName}. Your RSVP response has been recorded.`,
        });
      } catch (err) {
        setSubmission({
          status: "error",
          message:
            err instanceof Error
              ? `Could not submit RSVP (${err.message}). Please try again.`
              : "Could not submit RSVP. Please try again.",
        });
      }
      return;
    }

    if (hasWhatsapp) {
      const couple =
        brideName.trim() && groomName.trim()
          ? `${brideName.trim()} & ${groomName.trim()}`
          : "the wedding celebration";
      const lines = [
        `RSVP for ${couple}`,
        `Name: ${trimmedName}`,
        `Response: ${attendance === "attending" ? `Attending (${guestCount} guest${guestCount > 1 ? "s" : ""})` : "Unable to attend"}`,
        ...(payload.message ? [`Message: ${payload.message}`] : []),
      ];
      const waUrl = `https://wa.me/${sanitizedWhatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
      setSubmission({ status: "whatsapp", url: waUrl });
      window.open(waUrl, "_blank", "noopener,noreferrer");
      return;
    }

    // Honest frontend-only preview when no backend endpoint or WhatsApp number is configured
    const summaryText =
      attendance === "attending"
        ? `${trimmedName} — Attending (${guestCount} guest${guestCount > 1 ? "s" : ""})`
        : `${trimmedName} — Unable to attend`;
    setSubmission({ status: "preview", summary: summaryText });
  };

  return (
    <section
      aria-labelledby="rsvp-heading"
      className="mx-auto max-w-2xl px-6 py-16"
    >
      <div className="relative border border-[#C6A15B]/25 bg-[#10172E]/50 px-6 py-12 sm:px-10 sm:py-14">
        <CornerFiligree position="top-left" />
        <CornerFiligree position="top-right" />
        <CornerFiligree position="bottom-left" />
        <CornerFiligree position="bottom-right" />

        <div className="text-center">
          <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
            Kindly Respond
          </p>
          <h2
            id="rsvp-heading"
            className="font-display mt-3 text-3xl font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-4xl"
          >
            RSVP
          </h2>
          <RoyalArchDivider className="mt-5 mb-8" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <div>
            <label
              htmlFor="rsvp-name"
              className="block text-[11px] tracking-[0.24em] text-[#C6A15B]/90 uppercase"
            >
              Guest Name
            </label>
            <input
              id="rsvp-name"
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your full name"
              className="mt-2 w-full rounded-sm border border-[#C6A15B]/30 bg-[#090C15]/75 px-4 py-3 text-sm text-[#E8D9B9] placeholder:text-[#E8D9B9]/35 focus:border-[#C6A15B] focus:outline-none"
            />
          </div>

          <fieldset>
            <legend className="block text-[11px] tracking-[0.24em] text-[#C6A15B]/90 uppercase">
              Attendance
            </legend>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAttendance("attending")}
                aria-pressed={attendance === "attending"}
                className={`min-h-[46px] cursor-pointer rounded-sm border px-4 py-2.5 text-xs tracking-[0.16em] uppercase transition-colors ${
                  attendance === "attending"
                    ? "border-[#C6A15B] bg-[#542E3D]/75 text-[#E8D9B9]"
                    : "border-[#C6A15B]/25 bg-[#090C15]/60 text-[#E8D9B9]/70 hover:border-[#C6A15B]/55"
                }`}
              >
                Joyfully Attending
              </button>
              <button
                type="button"
                onClick={() => setAttendance("unable")}
                aria-pressed={attendance === "unable"}
                className={`min-h-[46px] cursor-pointer rounded-sm border px-4 py-2.5 text-xs tracking-[0.16em] uppercase transition-colors ${
                  attendance === "unable"
                    ? "border-[#C6A15B] bg-[#542E3D]/75 text-[#E8D9B9]"
                    : "border-[#C6A15B]/25 bg-[#090C15]/60 text-[#E8D9B9]/70 hover:border-[#C6A15B]/55"
                }`}
              >
                Unable to Attend
              </button>
            </div>
          </fieldset>

          {attendance === "attending" && (
            <div>
              <label
                htmlFor="rsvp-guests"
                className="block text-[11px] tracking-[0.24em] text-[#C6A15B]/90 uppercase"
              >
                Number of Guests
              </label>
              <select
                id="rsvp-guests"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="mt-2 w-full rounded-sm border border-[#C6A15B]/30 bg-[#090C15]/75 px-4 py-3 text-sm text-[#E8D9B9] focus:border-[#C6A15B] focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n} className="bg-[#10172E] text-[#E8D9B9]">
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="rsvp-message"
              className="block text-[11px] tracking-[0.24em] text-[#C6A15B]/90 uppercase"
            >
              Warm Wishes or Notes (Optional)
            </label>
            <textarea
              id="rsvp-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share a blessing, arrival note, or dietary preference"
              className="mt-2 w-full rounded-sm border border-[#C6A15B]/30 bg-[#090C15]/75 px-4 py-3 text-sm text-[#E8D9B9] placeholder:text-[#E8D9B9]/35 focus:border-[#C6A15B] focus:outline-none"
            />
          </div>

          <div className="pt-2 text-center">
            <button
              type="submit"
              disabled={submission.status === "submitting"}
              className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-sm border border-[#C6A15B]/80 bg-[#542E3D]/75 px-8 py-3 text-xs font-medium tracking-[0.26em] text-[#E8D9B9] uppercase transition-all duration-300 hover:border-[#C6A15B] hover:bg-[#542E3D] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            >
              {submission.status === "submitting"
                ? "Sending..."
                : hasEndpoint
                  ? "Confirm RSVP"
                  : hasWhatsapp
                    ? "Send via WhatsApp"
                    : "Preview RSVP"}
            </button>
          </div>

          {!hasEndpoint && !hasWhatsapp && (
            <p className="text-center text-[11px] leading-relaxed text-[#E8D9B9]/55">
              Frontend preview mode: configure <code className="text-[#C6A15B]">rsvpUrl</code> or{" "}
              <code className="text-[#C6A15B]">whatsappRsvpNumber</code> in{" "}
              <code className="text-[#C6A15B]">config/invitation.config.ts</code> to enable live
              submissions.
            </p>
          )}
        </form>

        {submission.status === "submitted" && (
          <div
            role="status"
            className="mt-6 border border-[#C6A15B]/50 bg-[#090C15]/70 px-4 py-3 text-center text-sm text-[#E8D9B9]"
          >
            {submission.detail}
          </div>
        )}

        {submission.status === "whatsapp" && (
          <div
            role="status"
            className="mt-6 border border-[#C6A15B]/50 bg-[#090C15]/70 px-4 py-3 text-center text-xs leading-relaxed text-[#E8D9B9]"
          >
            WhatsApp message prepared. Complete sending in WhatsApp, or{" "}
            <a
              href={submission.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C6A15B] underline underline-offset-4"
            >
              click here to open WhatsApp
            </a>
            .
          </div>
        )}

        {submission.status === "preview" && (
          <div
            role="status"
            className="mt-6 border border-[#C6A15B]/35 bg-[#090C15]/70 px-4 py-3 text-center text-xs leading-relaxed text-[#E8D9B9]/85"
          >
            <strong className="font-medium text-[#C6A15B]">Preview Only (Not Saved):</strong>{" "}
            {submission.summary}. No backend endpoint or WhatsApp number is configured yet.
          </div>
        )}

        {submission.status === "error" && (
          <div
            role="alert"
            className="mt-6 border border-[#542E3D] bg-[#542E3D]/35 px-4 py-3 text-center text-xs text-[#E8D9B9]"
          >
            {submission.message}
          </div>
        )}
      </div>
    </section>
  );
}
