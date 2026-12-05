"use client";

import {
  RECEPTION_BLOB_LIMITS,
  RECEPTION_CACHE_LIMITS,
  RECEPTION_FETCH_CONCURRENCY,
  RECEPTION_FIRST_FRAME,
  RECEPTION_KEYFRAME_STRIDE,
  RECEPTION_LAST_FRAME,
  RECEPTION_PREFETCH_WINDOWS,
  receptionFrameUrl,
} from "@/config/reception.config";
import {
  ReceptionFrameCache,
  isBitmap,
  type DecodedReceptionFrame,
} from "./ReceptionFrameCache";

interface ReceptionFrameLoaderOptions {
  mobile: boolean;
  onFrame: (frame: number, image: DecodedReceptionFrame) => void;
}

const FAILURE_COOLDOWN_MS = 5_000;

/**
 * Bounded LRU of compressed WebP Blobs in RAM (~159KB/frame).
 * Keeps recently visited frames decodable in <1ms without re-hitting network.
 */
class CompressedBlobCache {
  private blobs = new Map<number, Blob>();
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = Math.max(16, capacity);
  }

  get size() {
    return this.blobs.size;
  }

  has(frame: number) {
    return this.blobs.has(frame);
  }

  get(frame: number): Blob | null {
    const blob = this.blobs.get(frame);
    if (!blob) return null;
    this.blobs.delete(frame);
    this.blobs.set(frame, blob);
    return blob;
  }

  set(frame: number, blob: Blob) {
    if (this.blobs.has(frame)) {
      this.blobs.delete(frame);
    }
    this.blobs.set(frame, blob);
    while (this.blobs.size > this.capacity) {
      const oldest = this.blobs.keys().next().value;
      if (oldest === undefined) break;
      this.blobs.delete(oldest);
    }
  }

  setCapacity(capacity: number) {
    this.capacity = Math.max(16, capacity);
    while (this.blobs.size > this.capacity) {
      const oldest = this.blobs.keys().next().value;
      if (oldest === undefined) break;
      this.blobs.delete(oldest);
    }
  }

  clear() {
    this.blobs.clear();
  }
}

async function fetchBlob(url: string, signal: AbortSignal): Promise<Blob> {
  const response = await fetch(url, { signal, cache: "force-cache" });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.blob();
}

async function decodeFromBlobOrUrl(
  frame: number,
  cachedBlob: Blob | null,
  signal: AbortSignal,
): Promise<{ image: DecodedReceptionFrame; blob: Blob | null }> {
  if (typeof createImageBitmap === "function") {
    try {
      const blob =
        cachedBlob ?? (await fetchBlob(receptionFrameUrl(frame), signal));
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const bitmap = await createImageBitmap(blob);
      if (signal.aborted) {
        bitmap.close();
        throw new DOMException("Aborted", "AbortError");
      }
      return { image: bitmap, blob };
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }

  return new Promise<{ image: HTMLImageElement; blob: Blob | null }>(
    (resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      const onAbort = () => {
        img.onload = null;
        img.onerror = null;
        reject(new DOMException("Aborted", "AbortError"));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      img.onload = () => {
        signal.removeEventListener("abort", onAbort);
        if (typeof img.decode === "function") {
          img.decode().then(
            () => resolve({ image: img, blob: cachedBlob }),
            () => resolve({ image: img, blob: cachedBlob }),
          );
        } else {
          resolve({ image: img, blob: cachedBlob });
        }
      };
      img.onerror = () => {
        signal.removeEventListener("abort", onAbort);
        reject(new Error("Reception frame decode failed"));
      };
      img.src = receptionFrameUrl(frame);
    },
  );
}

/**
 * Studio-grade two-tier frame scheduler for 651-frame scroll scrubbing:
 *  - Tier 1: Compressed WebP Blob cache (zero re-download on reverse scroll)
 *  - Tier 2: Bounded decoded ImageBitmap LRU (explicit close() on eviction)
 *  - Directional priority window + quiet idle keyframe spine prefetcher
 */
export class ReceptionFrameLoader {
  private bitmaps: ReceptionFrameCache;
  private blobs: CompressedBlobCache;
  private mobile: boolean;
  private concurrency: number;
  private primaryWindow: number;
  private trailingWindow: number;
  private desired: number[] = [];
  private spineQueue: number[] = [];
  private inFlight = new Map<number, AbortController>();
  private failed = new Map<number, number>();
  private target = RECEPTION_FIRST_FRAME;
  private direction: 1 | -1 = 1;
  private disposed = false;
  private spineStarted = false;
  private readonly onFrame: (frame: number, image: DecodedReceptionFrame) => void;

  constructor({ mobile, onFrame }: ReceptionFrameLoaderOptions) {
    this.mobile = mobile;
    this.concurrency = mobile
      ? RECEPTION_FETCH_CONCURRENCY.mobile
      : RECEPTION_FETCH_CONCURRENCY.desktop;
    this.primaryWindow = mobile
      ? RECEPTION_PREFETCH_WINDOWS.mobile.primary
      : RECEPTION_PREFETCH_WINDOWS.desktop.primary;
    this.trailingWindow = mobile
      ? RECEPTION_PREFETCH_WINDOWS.mobile.trailing
      : RECEPTION_PREFETCH_WINDOWS.desktop.trailing;
    this.bitmaps = new FrameCacheWithAccess(
      mobile ? RECEPTION_CACHE_LIMITS.mobile : RECEPTION_CACHE_LIMITS.desktop,
    );
    this.blobs = new CompressedBlobCache(
      mobile ? RECEPTION_BLOB_LIMITS.mobile : RECEPTION_BLOB_LIMITS.desktop,
    );
    this.onFrame = onFrame;
  }

  setViewport(mobile: boolean) {
    if (mobile === this.mobile) return;
    this.mobile = mobile;
    this.concurrency = mobile
      ? RECEPTION_FETCH_CONCURRENCY.mobile
      : RECEPTION_FETCH_CONCURRENCY.desktop;
    this.primaryWindow = mobile
      ? RECEPTION_PREFETCH_WINDOWS.mobile.primary
      : RECEPTION_PREFETCH_WINDOWS.desktop.primary;
    this.trailingWindow = mobile
      ? RECEPTION_PREFETCH_WINDOWS.mobile.trailing
      : RECEPTION_PREFETCH_WINDOWS.desktop.trailing;
    this.bitmaps.setCapacity(
      mobile ? RECEPTION_CACHE_LIMITS.mobile : RECEPTION_CACHE_LIMITS.desktop,
    );
    this.blobs.setCapacity(
      mobile ? RECEPTION_BLOB_LIMITS.mobile : RECEPTION_BLOB_LIMITS.desktop,
    );
    this.requestWindow(this.target, this.direction);
  }

  get(frame: number): DecodedReceptionFrame | null {
    return this.bitmaps.get(frame);
  }

  /**
   * Finds the closest already-decoded frame strictly closer to `target` than
   * `displayed`, so rapid scrolling displays smooth live motion instead of
   * freezing until the exact final frame finishes fetching.
   */
  getClosestCachedBetween(
    target: number,
    displayed: number,
  ): { frame: number; image: DecodedReceptionFrame } | null {
    if (displayed <= 0) return null;
    const min = Math.min(target, displayed);
    const max = Math.max(target, displayed);
    const curDist = Math.abs(target - displayed);

    let bestFrame = 0;
    let bestDist = curDist;

    const dir = target >= displayed ? 1 : -1;
    // Scan from target outward toward displayed so closest match wins quickly
    for (let f = target; dir > 0 ? f > displayed : f < displayed; f -= dir) {
      if (f < min || f > max) continue;
      if (this.bitmaps.has(f)) {
        const d = Math.abs(target - f);
        if (d < bestDist) {
          bestDist = d;
          bestFrame = f;
          break;
        }
      }
    }

    if (bestFrame > 0) {
      const image = this.bitmaps.get(bestFrame);
      if (image) return { frame: bestFrame, image };
    }
    return null;
  }

  get size(): number {
    return this.bitmaps.size;
  }

  get blobCount(): number {
    return this.blobs.size;
  }

  setPinned(frames: Iterable<number>) {
    this.bitmaps.setPinned(frames);
  }

  /** Quietly queues every Nth anchor frame so far scrubs always have a local anchor. */
  warmKeyframeSpine() {
    if (this.disposed || this.spineStarted) return;
    this.spineStarted = true;
    const anchors: number[] = [];
    for (
      let f = RECEPTION_FIRST_FRAME;
      f <= RECEPTION_LAST_FRAME;
      f += RECEPTION_KEYFRAME_STRIDE
    ) {
      if (!this.blobs.has(f)) anchors.push(f);
    }
    if (!this.blobs.has(RECEPTION_LAST_FRAME)) {
      anchors.push(RECEPTION_LAST_FRAME);
    }
    this.spineQueue = anchors;
    this.pump();
  }

  requestWindow(frame: number, direction: 1 | -1 = 1) {
    if (this.disposed) return;
    const target = Math.min(
      RECEPTION_LAST_FRAME,
      Math.max(RECEPTION_FIRST_FRAME, Math.round(frame)),
    );
    this.target = target;
    this.direction = direction;

    const wanted: number[] = [target];
    for (let offset = 1; offset <= this.primaryWindow; offset += 1) {
      const lead = target + offset * direction;
      if (lead >= RECEPTION_FIRST_FRAME && lead <= RECEPTION_LAST_FRAME) {
        wanted.push(lead);
      }
    }
    for (let offset = 1; offset <= this.trailingWindow; offset += 1) {
      const trail = target - offset * direction;
      if (trail >= RECEPTION_FIRST_FRAME && trail <= RECEPTION_LAST_FRAME) {
        wanted.push(trail);
      }
    }

    const wantedSet = new Set(wanted);
    this.inFlight.forEach((controller, inFlightFrame) => {
      if (!wantedSet.has(inFlightFrame)) {
        controller.abort();
        this.inFlight.delete(inFlightFrame);
      }
    });

    const now = Date.now();
    this.desired = wanted.filter((candidate) => {
      if (this.bitmaps.has(candidate) || this.inFlight.has(candidate)) {
        return false;
      }
      const failedAt = this.failed.get(candidate);
      if (failedAt && now - failedAt < FAILURE_COOLDOWN_MS) return false;
      return true;
    });

    this.pump();
  }

  private pump() {
    if (this.disposed) return;

    // Prioritize active directional scroll window first
    while (
      !this.disposed &&
      this.inFlight.size < this.concurrency &&
      this.desired.length > 0
    ) {
      const next = this.desired.shift();
      if (next === undefined) break;
      if (next < RECEPTION_FIRST_FRAME || next > RECEPTION_LAST_FRAME) continue;
      if (this.bitmaps.has(next) || this.inFlight.has(next)) continue;
      this.start(next, false);
    }

    // Use at most 1 spare slot for background keyframe spine warmup when window is clear
    if (
      !this.disposed &&
      this.desired.length === 0 &&
      this.inFlight.size < Math.max(1, this.concurrency - 1) &&
      this.spineQueue.length > 0
    ) {
      while (this.spineQueue.length > 0) {
        const anchor = this.spineQueue.shift();
        if (anchor === undefined) break;
        if (!this.blobs.has(anchor) && !this.inFlight.has(anchor)) {
          this.start(anchor, true);
          break;
        }
      }
    }
  }

  private start(frame: number, blobOnly: boolean) {
    const controller = new AbortController();
    this.inFlight.set(frame, controller);
    const cachedBlob = this.blobs.get(frame);

    if (blobOnly) {
      void fetchBlob(receptionFrameUrl(frame), controller.signal)
        .then((blob) => {
          if (!this.disposed && !controller.signal.aborted) {
            this.blobs.set(frame, blob);
          }
        })
        .catch(() => {
          // Background warmups stay silent on transient failures.
        })
        .finally(() => {
          this.inFlight.delete(frame);
          if (!this.disposed) this.pump();
        });
      return;
    }

    void decodeFromBlobOrUrl(frame, cachedBlob, controller.signal)
      .then(({ image, blob }) => {
        if (this.disposed || controller.signal.aborted) {
          if (isBitmap(image)) image.close();
          return;
        }
        if (blob) this.blobs.set(frame, blob);
        this.bitmaps.set(frame, image);
        this.failed.delete(frame);
        this.onFrame(frame, image);
      })
      .catch(() => {
        if (!this.disposed && !controller.signal.aborted) {
          this.failed.set(frame, Date.now());
        }
      })
      .finally(() => {
        this.inFlight.delete(frame);
        if (!this.disposed) this.pump();
      });
  }

  dispose() {
    this.disposed = true;
    this.inFlight.forEach((controller) => controller.abort());
    this.inFlight.clear();
    this.desired = [];
    this.spineQueue = [];
    this.bitmaps.clear();
    this.blobs.clear();
  }
}

class FrameCacheWithAccess extends ReceptionFrameCache {}
