/**
 * ROYAL FLORAL ARCH — 110 crisp continuous frames (0001.webp–0110.webp)
 * extracted cleanly from `klickpin_text_free_scroll_frames.zip` (720×1280 @ 30 FPS).
 *
 * Source frames 0111–0125 were defocused blur backgrounds ahead of the source
 * video's baked text card and are intentionally excluded here while all 126 files
 * remain untouched in `/assets/klickpin/frames` so the scroll finale holds on the
 * sharpest architectural sunset composition (`0110.webp`).
 */

export const FIRST_FRAME = 1;
export const LAST_FRAME = 110;
export const FRAME_COUNT = 110;
export const FRAME_SPAN = LAST_FRAME - FIRST_FRAME; // 109
export const FRAME_DIRECTORY = "/assets/klickpin/frames";

export const REFERENCE_FPS = 30;
export const REFERENCE_DURATION_SECONDS = 3.67;

/**
 * 800dvh runway (700dvh scroll travel = ~15.6 frames per viewport height)
 * gives each beat (seal release, flap opening, archway glide, couple sunset
 * settle) measured, responsive control on trackpad, wheel, and mobile touch.
 */
export const SCROLL_RUNWAY_DVH = 800;

export interface SceneRange {
  start: number;
  end: number;
  segment: string;
  description: string;
  startTimeSeconds: number;
}

export const SCENE_RANGES: readonly SceneRange[] = [
  {
    start: 1,
    end: 5,
    segment: "01_closed_envelope",
    description: "Rose-ivory floral embossed envelope sealed with a sculpted lotus wax crest",
    startTimeSeconds: 0,
  },
  {
    start: 6,
    end: 30,
    segment: "02_envelope_unseals",
    description: "Gold-rimmed floral wax seal lifts as the embossed flap swings upward",
    startTimeSeconds: 0.167,
  },
  {
    start: 31,
    end: 50,
    segment: "03_portal_emerges",
    description: "Envelope throat opens onto the glowing chandeliered scalloped archway",
    startTimeSeconds: 1.0,
  },
  {
    start: 51,
    end: 80,
    segment: "04_arch_entry",
    description: "Camera sweeps past floral garlands into the sunlit sandstone veranda",
    startTimeSeconds: 1.667,
  },
  {
    start: 81,
    end: 100,
    segment: "05_couple_terrace",
    description: "Rear-view bride and groom seated together facing the reflecting pool sunset",
    startTimeSeconds: 2.667,
  },
  {
    start: 101,
    end: 110,
    segment: "06_final_sunset_hero",
    description: "Complete chandeliered palace arch and sunset courtyard finale in peak focus",
    startTimeSeconds: 3.333,
  },
] as const;

export const CACHE_LIMITS = { mobile: 10, desktop: 20 } as const;
export const PREFETCH_WINDOWS = {
  mobile: { ahead: 8, behind: 4 },
  desktop: { ahead: 14, behind: 7 },
} as const;
export const FETCH_CONCURRENCY = { mobile: 3, desktop: 4 } as const;

/** Key visual transitions validated in headless E2E tests. */
export const SCENE_BOUNDARY_FRAMES = [
  1, 6, 15, 31, 42, 51, 60, 81, 85, 101, 110,
] as const;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function framePath(frame: number): string {
  const safe = clamp(Math.round(frame), FIRST_FRAME, LAST_FRAME);
  return `${FRAME_DIRECTORY}/${String(safe).padStart(4, "0")}.webp`;
}

/** Exact linear mapping across frames 1..110 (0 -> 1, 0.5 -> 56, 1 -> 110). */
export function progressToFrame(progress: number): number {
  return clamp(FIRST_FRAME + Math.round(clamp(progress, 0, 1) * FRAME_SPAN), FIRST_FRAME, LAST_FRAME);
}

export function frameToProgress(frame: number): number {
  return clamp((clamp(Math.round(frame), FIRST_FRAME, LAST_FRAME) - FIRST_FRAME) / FRAME_SPAN, 0, 1);
}

export function sceneForFrame(frame: number): SceneRange {
  const safe = clamp(Math.round(frame), FIRST_FRAME, LAST_FRAME);
  return (
    SCENE_RANGES.find((range) => safe >= range.start && safe <= range.end) ??
    SCENE_RANGES[SCENE_RANGES.length - 1]
  );
}

export const POSTER_FRAME = FIRST_FRAME;
export const FINAL_HERO_FRAME = LAST_FRAME;
export const OPENING_BUTTON_LABEL = "Open Your Invitation";
