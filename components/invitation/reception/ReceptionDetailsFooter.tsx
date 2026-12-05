import type { ReceptionConfig } from "@/config/reception.config";
import { ShareInvitation } from "./ShareInvitation";
import { WeddingLocationQr } from "./WeddingLocationQr";

interface ReceptionDetailsFooterProps {
  config: ReceptionConfig;
  onReplay?: () => void;
}

/**
 * Location-only QR finale anchored directly beneath the video scroll stage.
 * Avoids repeating text already shown inside the animated invitation panel,
 * focusing strictly on a customizable wedding location QR code and direct map CTA.
 */
export function ReceptionDetailsFooter({
  config,
  onReplay,
}: ReceptionDetailsFooterProps) {
  const initials = `${config.groomName.charAt(0)}&${config.brideName.charAt(0)}`;
  const mapUrl = config.directionsUrl.trim();

  return (
    <section
      id="reception-details"
      aria-label="Venue location QR and map directions"
      className="relative w-full border-t border-[#C5AD7D]/55 bg-[#f7efe4] px-6 py-14 text-center text-[#2A1C14] sm:px-10 sm:py-20"
    >
      <div className="mx-auto flex max-w-md flex-col items-center">
        <p className="font-cinzel text-[10px] font-bold tracking-[0.26em] text-[#7A5C32] uppercase">
          Venue Location
        </p>

        <h2 className="font-display mt-1 text-2xl font-bold text-[#2A1C14] sm:text-3xl">
          Scan for Directions
        </h2>

        <p className="font-display mt-1 text-sm font-semibold text-[#5E4735]">
          Rama Celebrations · Nagpur
        </p>

        <div className="mt-6">
          <WeddingLocationQr url={mapUrl} initials={initials} />
        </div>

        {/* Direct Get Location CTA right beneath the QR card */}
        <div className="mt-7 flex w-full max-w-[260px] flex-col items-center gap-3.5">
          {mapUrl && (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="get-location-btn"
              className="font-cinzel inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-[3px] border border-[#A58A58] bg-[#2A1C14] px-6 py-3 text-[11px] font-bold tracking-[0.2em] text-[#f9f1e4] uppercase shadow-[0_10px_26px_rgba(42,28,20,0.22)] transition-colors hover:bg-[#3f2b1f] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#A58A58]"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-[#E2C992]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Get Location</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}

          <ShareInvitation />

          {onReplay && (
            <button
              type="button"
              onClick={onReplay}
              className="font-cinzel inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#A58A58]/60 px-5 py-2 text-[10px] font-semibold tracking-[0.18em] text-[#49382D] uppercase transition-colors hover:bg-[#ecdfc9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#A58A58]"
            >
              <span aria-hidden="true">↑</span>
              <span>Replay Invitation</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
