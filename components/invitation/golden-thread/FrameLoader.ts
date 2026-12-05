"use client";

import {
  CACHE_LIMITS,
  FIRST_FRAME,
  FETCH_CONCURRENCY,
  LAST_FRAME,
  PREFETCH_WINDOWS,
  framePath,
} from "@/config/goldenThread.config";
import { FrameCache, isImageBitmap, type DecodedFrame } from "./FrameCache";

export interface FrameLoaderStats {
  cacheSize: number;
  inFlight: number;
  queued: number;
  loading: boolean;
  lastDecodeMs: number;
  lastDecodedFrame: number | null;
  failureCount: number;
}

interface FrameLoaderOptions {
  mobile: boolean;
  onFrame: (frame: number, image: DecodedFrame) => void;
}

const FAILURE_COOLDOWN_MS = 5_000;

async function fetchAndDecode(url: string, signal: AbortSignal): Promise<DecodedFrame> {
  if (typeof createImageBitmap === "function") {
    try {
      const response = await fetch(url, { signal, cache: "force-cache" });
      if (!response.ok) {
        throw new Error(`Frame request failed: ${response.status}`);
      }
      const blob = await response.blob();
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const bitmap = await createImageBitmap(blob);
      if (signal.aborted) {
        bitmap.close();
        throw new DOMException("Aborted", "AbortError");
      }
      return bitmap;
    } catch (error) {
      if (signal.aborted) throw error;
      // Fall through to the HTMLImageElement path for browsers or responses
      // where createImageBitmap is unavailable.
    }
  }

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    const onAbort = () => {
      image.onload = null;
      image.onerror = null;
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    image.onload = () => {
      signal.removeEventListener("abort", onAbort);
      if (typeof image.decode === "function") {
        image.decode().then(
          () => resolve(image),
          () => resolve(image),
        );
      } else {
        resolve(image);
      }
    };
    image.onerror = () => {
      signal.removeEventListener("abort", onAbort);
      reject(new Error("Frame image could not be decoded"));
    };
    image.src = url;
  });
}

/**
 * Priority frame loader.
 *
 * Only a small window around the requested frame is queued, at most 3 (mobile)
 * or 4 (desktop) requests are in flight, and each new scroll position replaces
 * the queue so obsolete requests are never played back. Decoded results are
 * cached in a bounded LRU; the target and the frame currently on screen are
 * pinned so they cannot be closed underneath the renderer.
 */
export class FrameLoader {
  private cache: FrameCache;
  private mobile: boolean;
  private concurrency: number;
  private ahead: number;
  private behind: number;
  private desired: number[] = [];
  private inFlight = new Map<number, AbortController>();
  private failed = new Map<number, number>();
  private target: number = FIRST_FRAME;
  private disposed = false;
  private lastDecodeMs = 0;
  private lastDecodedFrame: number | null = null;
  private readonly onFrame: (frame: number, image: DecodedFrame) => void;

  constructor({ mobile, onFrame }: FrameLoaderOptions) {
    this.mobile = mobile;
    this.concurrency = mobile ? FETCH_CONCURRENCY.mobile : FETCH_CONCURRENCY.desktop;
    this.ahead = mobile ? PREFETCH_WINDOWS.mobile.ahead : PREFETCH_WINDOWS.desktop.ahead;
    this.behind = mobile ? PREFETCH_WINDOWS.mobile.behind : PREFETCH_WINDOWS.desktop.behind;
    this.cache = new FrameCache(mobile ? CACHE_LIMITS.mobile : CACHE_LIMITS.desktop);
    this.onFrame = onFrame;
  }

  setViewport(mobile: boolean) {
    if (mobile === this.mobile) return;
    this.mobile = mobile;
    this.concurrency = mobile ? FETCH_CONCURRENCY.mobile : FETCH_CONCURRENCY.desktop;
    this.ahead = mobile ? PREFETCH_WINDOWS.mobile.ahead : PREFETCH_WINDOWS.desktop.ahead;
    this.behind = mobile ? PREFETCH_WINDOWS.mobile.behind : PREFETCH_WINDOWS.desktop.behind;
    this.cache.setCapacity(mobile ? CACHE_LIMITS.mobile : CACHE_LIMITS.desktop);
    this.requestWindow(this.target);
  }

  get(frame: number): DecodedFrame | null {
    return this.cache.get(frame);
  }

  has(frame: number): boolean {
    return this.cache.has(frame);
  }

  setPinned(frames: Iterable<number>) {
    this.cache.setPinned(frames);
  }

  requestWindow(frame: number) {
    if (this.disposed) return;
    const target = Math.min(LAST_FRAME, Math.max(FIRST_FRAME, Math.round(frame)));
    this.target = target;

    const wanted: number[] = [target];
    for (let offset = 1; offset <= this.ahead; offset += 1) {
      const next = target + offset;
      if (next <= LAST_FRAME) wanted.push(next);
    }
    for (let offset = 1; offset <= this.behind; offset += 1) {
      const previous = target - offset;
      if (previous >= FIRST_FRAME) wanted.push(previous);
    }

    const wantedSet = new Set(wanted);

    // Abort stale in-flight fetches outside the active window so fast scrolling
    // never saturates mobile/desktop fetch concurrency with obsolete frames.
    this.inFlight.forEach((controller, inFlightFrame) => {
      if (!wantedSet.has(inFlightFrame)) {
        controller.abort();
        this.inFlight.delete(inFlightFrame);
      }
    });

    const now = Date.now();
    this.desired = wanted.filter((candidate) => {
      if (this.cache.has(candidate) || this.inFlight.has(candidate)) return false;
      const failedAt = this.failed.get(candidate);
      if (failedAt && now - failedAt < FAILURE_COOLDOWN_MS) return false;
      return true;
    });

    this.pump();
  }

  getStats(): FrameLoaderStats {
    return {
      cacheSize: this.cache.size,
      inFlight: this.inFlight.size,
      queued: this.desired.length,
      loading: this.inFlight.size > 0 || this.desired.length > 0,
      lastDecodeMs: Math.round(this.lastDecodeMs * 10) / 10,
      lastDecodedFrame: this.lastDecodedFrame,
      failureCount: this.failed.size,
    };
  }

  private pump() {
    if (this.disposed) return;
    while (
      !this.disposed &&
      this.inFlight.size < this.concurrency &&
      this.desired.length > 0
    ) {
      const frame = this.desired.shift();
      if (frame === undefined) break;
      if (frame < FIRST_FRAME || frame > LAST_FRAME) continue;
      if (this.cache.has(frame) || this.inFlight.has(frame)) continue;
      this.start(frame);
    }
  }

  private start(frame: number) {
    const controller = new AbortController();
    this.inFlight.set(frame, controller);
    const started = performance.now();

    void fetchAndDecode(framePath(frame), controller.signal)
      .then((image) => {
        if (this.disposed || controller.signal.aborted) {
          if (isImageBitmap(image)) image.close();
          return;
        }
        this.cache.set(frame, image);
        this.lastDecodeMs = performance.now() - started;
        this.lastDecodedFrame = frame;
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
    this.cache.clear();
  }
}
