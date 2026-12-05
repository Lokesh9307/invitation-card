import rawTimeline from "@/public/reception-frames/frame-timeline.json";

export interface ReceptionConfig {
  eyebrow: string;
  eventTitle: string;
  tagline: string;
  brideName: string;
  groomName: string;
  date: string;
  day: string;
  time: string;
  venueName: string;
  venueAddressLines: readonly string[];
  rsvpLabel: string;
  directionsUrl: string;
}

/**
 * Centralized editable reception details (matching prompt specification).
 * Does not invent unstated years, weekdays, or extraneous copy.
 */
export const receptionConfig: ReceptionConfig = {
  eyebrow: "Save The Date",
  eventTitle: "RECEPTION INVITATION",
  tagline: "Where forever begins",
  groomName: "Akshay",
  brideName: "Payal",
  date: "28th February",
  day: "",
  time: "7:30 PM onwards",
  venueName: "RAMA CELEBRATIONS",
  venueAddressLines: [
    "Rama Celebrations,",
    "Hudkeshwar Road,",
    "near New Outer Ring Road,",
    "Nagpur, Maharashtra 441204.",
  ],
  rsvpLabel: "",
  directionsUrl:
    "https://maps.google.com/?q=Rama+Celebrations+Hudkeshwar+Road+Nagpur+441204",
};

export interface ReceptionTimelineFrame {
  frame: number;
  timestampSeconds: number;
  phase: string;
  overlayRevealProgress: number;
  textFree: boolean;
  panelCleanedByProcessing: boolean;
}

export const RECEPTION_FIRST_FRAME = 1;
export const RECEPTION_LAST_FRAME = rawTimeline.sourceFrames; // 651
export const RECEPTION_FRAME_SPAN = RECEPTION_LAST_FRAME - RECEPTION_FIRST_FRAME; // 650
export const RECEPTION_SOURCE_WIDTH = rawTimeline.resolution.width; // 540
export const RECEPTION_SOURCE_HEIGHT = rawTimeline.resolution.height; // 960
export const RECEPTION_FRAME_DIRECTORY = "/reception-frames";
export const RECEPTION_FRAME_CACHE_VERSION = "parchment-v2";

export const RECEPTION_SCROLL_RUNWAY_DVH = 1100;
export const RECEPTION_MOBILE_SCROLL_RUNWAY_DVH = 480;

export const RECEPTION_PANEL_BOUNDS = {
  leftPercent: rawTimeline.textPanel.leftPercent, // 33.8889 (x = 183px)
  widthPercent: rawTimeline.textPanel.widthPercent, // 32.2222 (w = 174px)
  topPercent: rawTimeline.textPanel.topPercent, // 33.3333 (y = 320px)
  heightPercent: rawTimeline.textPanel.heightPercent, // 48.9583 (h = 470px)
} as const;

export const RECEPTION_REVEAL_THRESHOLDS = {
  coupleNames: 0.14, // Group 1 (post-car): Akshay & Payal
  time: 0.44, // Group 2 (post-car): TIME / 28th February / 6 PM onwards
  venueAddress: 0.64, // Group 3 (post-car): VENUE / full Nagpur address
} as const;

export const RECEPTION_CACHE_LIMITS = { mobile: 28, desktop: 48 } as const;
export const RECEPTION_BLOB_LIMITS = { mobile: 200, desktop: 360 } as const;
export const RECEPTION_PREFETCH_WINDOWS = {
  mobile: { primary: 14, trailing: 5 },
  desktop: { primary: 16, trailing: 7 },
} as const;
export const RECEPTION_FETCH_CONCURRENCY = { mobile: 4, desktop: 4 } as const;
export const RECEPTION_KEYFRAME_STRIDE = 16;

export const RECEPTION_TIMELINE_FRAMES: readonly ReceptionTimelineFrame[] =
  rawTimeline.frames;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function receptionFrameUrl(frame: number): string {
  const safe = clamp(
    Math.round(frame),
    RECEPTION_FIRST_FRAME,
    RECEPTION_LAST_FRAME,
  );
  return `${RECEPTION_FRAME_DIRECTORY}/${String(safe).padStart(4, "0")}.webp?v=${RECEPTION_FRAME_CACHE_VERSION}`;
}

export function progressToReceptionFrame(progress: number): number {
  return clamp(
    RECEPTION_FIRST_FRAME +
    Math.round(clamp(progress, 0, 1) * RECEPTION_FRAME_SPAN),
    RECEPTION_FIRST_FRAME,
    RECEPTION_LAST_FRAME,
  );
}

export function getReceptionFrameMeta(frame: number): ReceptionTimelineFrame {
  const safe = clamp(
    Math.round(frame),
    RECEPTION_FIRST_FRAME,
    RECEPTION_LAST_FRAME,
  );
  return (
    RECEPTION_TIMELINE_FRAMES[safe - 1] ??
    RECEPTION_TIMELINE_FRAMES[RECEPTION_TIMELINE_FRAMES.length - 1]
  );
}

/**
 * Computes the pre-car full-carpet "Save The Date" banner mask across frames `1..651`:
 *  - Fades in cleanly across the entire central carpet once the envelope opens (~194..263)
 *  - Wipes cleanly top-to-bottom right ahead of the descending car's front bumper (`264..432`)
 *  - Remains permanently hidden (`opacity: 0`) once the vehicle passes (`432..651`), so ONLY
 *    Name, Time, and Venue remain visible after the car passes.
 */
export function computeHeadingMask(
  framePos: number,
  _revealProgress: number,
): { opacity: number; topClipPercent: number; bottomClipPercent: number } {
  void _revealProgress;
  if (framePos < 194) {
    return { opacity: 0, topClipPercent: 0, bottomClipPercent: 100 };
  }
  if (framePos <= 264) {
    const fade = clamp((framePos - 194) / 14, 0, 1);
    return { opacity: fade, topClipPercent: 0, bottomClipPercent: 0 };
  }
  if (framePos < 432) {
    // Car front chrome bumper travels cleanly from y=320px (frame 264) to y=790px (frame 432)
    const wiped = clamp((framePos - 264) / 168, 0, 1);
    return {
      opacity: wiped >= 1 ? 0 : 1,
      topClipPercent: wiped * 100,
      bottomClipPercent: 0,
    };
  }

  return { opacity: 0, topClipPercent: 100, bottomClipPercent: 0 };
}
