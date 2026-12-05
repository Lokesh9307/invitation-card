export const SITE_URL = "https://invitation-card-ap.vercel.app";
export const SITE_TITLE = "Akshay & Payal | Reception Invitation";
export const SITE_NAME = "Akshay & Payal";
export const SITE_DESCRIPTION =
  "Where forever begins. Join Akshay & Payal for their reception on 28 February, from 6 PM onwards, at Rama Celebrations, Nagpur.";

/**
 * Versioned on purpose: WhatsApp caches link previews aggressively and ignores
 * query-string cache busters alone. When the artwork changes, ship a new
 * filename (e.g. `-v3.jpg`) and point `OG_IMAGE_PATH` at it.
 */
export const OG_IMAGE_PATH = "/og/reception-whatsapp-v2.jpg";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;
export const OG_IMAGE_ALT =
  "Akshay and Payal — Elegant Indian Reception Invitation.";

/**
 * Short personal WhatsApp invitation message encoded strictly once in UTF-8.
 * Uses `\u2764\uFE0F` escape so Windows editors/build layers never corrupt the emoji.
 * Event details live in the rich Open Graph preview card attached below the link.
 */
export const WHATSAPP_SHARE_MESSAGE = [
  "You are cordially invited! \u2764\uFE0F",
  "",
  "We'd love to have you celebrate this beautiful occasion with us.",
  "",
  "Open your special invitation below.",
  "",
  `${SITE_URL}/`,
].join("\n");

/**
 * Emoji-free plain ASCII fallback used to isolate Unicode client issues if needed.
 */
export const WHATSAPP_SHARE_MESSAGE_PLAIN = [
  "You are cordially invited!",
  "",
  "We'd love to have you celebrate this beautiful occasion with us.",
  "",
  "Open your special invitation below.",
  "",
  `${SITE_URL}/`,
].join("\n");

export function buildWhatsAppShareUrl(plain = false): string {
  const message = plain ? WHATSAPP_SHARE_MESSAGE_PLAIN : WHATSAPP_SHARE_MESSAGE;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
