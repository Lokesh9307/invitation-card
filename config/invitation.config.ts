export interface WeddingEventItem {
  id: string;
  eventTitle: string;
  date: string;
  day: string;
  time: string;
  venueName: string;
  venueAddress: string;
  attireNote?: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  aspect?: "portrait" | "landscape" | "square";
}

export interface InvitationConfig {
  brideName: string;
  groomName: string;
  familyName: string;
  brideParents: string;
  groomParents: string;
  coupleIntro: string;
  invitationGreeting: string;
  invitationMessage: string;
  eventTitle: string;
  date: string;
  day: string;
  time: string;
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  rsvpUrl: string;
  whatsappRsvpNumber: string;
  coverTitle: string;
  coverSubtitle: string;
  openingButtonText: string;
  replayButtonText: string;
  thankYouHeading: string;
  thankYouMessage: string;
  events: WeddingEventItem[];
  gallery: GalleryPhoto[];
}

export const ARTWORK_PLATES = {
  envelope: "/assets/royal-invitation/artwork/01_envelope_cover.png",
  palaceCard: "/assets/royal-invitation/artwork/05_embossed_palace_card.jpg",
  palaceDoors: "/assets/royal-invitation/artwork/04_couple_palace_hero_variant.png",
  palaceDusk: "/assets/royal-invitation/artwork/03_couple_palace_dusk.png",
  courtyardNight: "/assets/royal-invitation/artwork/02_couple_palace_night.png",
} as const;

export const ARTWORK_PRELOAD_ORDER: readonly string[] = [
  ARTWORK_PLATES.envelope,
  ARTWORK_PLATES.palaceCard,
  ARTWORK_PLATES.palaceDoors,
  ARTWORK_PLATES.palaceDusk,
  ARTWORK_PLATES.courtyardNight,
];

/**
 * Centralized wedding configuration.
 * Replace empty strings with your personal wedding details, Google Maps link,
 * RSVP endpoint (or WhatsApp number), and photo paths without modifying any UI or animation code.
 */
export const invitationConfig: InvitationConfig = {
  brideName: "",
  groomName: "",
  familyName: "",
  brideParents: "",
  groomParents: "",
  coupleIntro:
    "Two families, one cherished journey—entering a new chapter together under the timeless warmth of royal Indian heritage.",
  invitationGreeting: "With the blessings of our elders and loved ones",
  invitationMessage:
    "Together with our families, we joyfully invite you to grace our wedding celebration with your presence, blessings, and warmth as we begin our life together.",
  eventTitle: "",
  date: "",
  day: "",
  time: "",
  venueName: "",
  venueAddress: "",
  googleMapsUrl: "",
  rsvpUrl: "",
  whatsappRsvpNumber: "",
  coverTitle: "The Royal Invitation",
  coverSubtitle: "A Wedding Invitation",
  openingButtonText: "Open Your Invitation",
  replayButtonText: "Replay the Invitation",
  thankYouHeading: "With Gratitude & Warmth",
  thankYouMessage:
    "Your presence and blessings mean everything to our families. We look forward to welcoming you into the courtyard and celebrating together.",
  events: [],
  gallery: [],
};
