export type DecodedFrame = ImageBitmap | HTMLImageElement;

export function isImageBitmap(image: DecodedFrame): image is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap;
}

function release(image: DecodedFrame) {
  if (isImageBitmap(image)) {
    image.close();
  }
}

/**
 * Small LRU of decoded frames. Frames pinned by the renderer (the target and
 * the frame currently on screen) are never evicted while in use. ImageBitmaps
 * are closed when evicted so their GPU/CPU memory is actually released.
 */
export class FrameCache {
  private entries = new Map<number, DecodedFrame>();
  private pinned = new Set<number>();
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = Math.max(3, capacity);
  }

  get size() {
    return this.entries.size;
  }

  has(frame: number) {
    return this.entries.has(frame);
  }

  get(frame: number): DecodedFrame | null {
    const image = this.entries.get(frame);
    if (!image) return null;
    // Refresh LRU order.
    this.entries.delete(frame);
    this.entries.set(frame, image);
    return image;
  }

  set(frame: number, image: DecodedFrame) {
    if (this.entries.has(frame)) {
      // A duplicate decode is not useful; release only bitmaps.
      if (isImageBitmap(image)) image.close();
      return;
    }
    this.entries.set(frame, image);
    this.evict();
  }

  setCapacity(capacity: number) {
    this.capacity = Math.max(3, capacity);
    this.evict();
  }

  /** Renderer-owned frames that must survive eviction. */
  setPinned(frames: Iterable<number>) {
    this.pinned = new Set(Array.from(frames).filter((frame) => this.entries.has(frame)));
    this.evict();
  }

  private evict() {
    while (this.entries.size > this.capacity) {
      let evicted = false;
      for (const [frame, image] of this.entries) {
        if (this.pinned.has(frame)) continue;
        this.entries.delete(frame);
        release(image);
        evicted = true;
        break;
      }
      if (!evicted) break;
    }
  }

  clear() {
    this.entries.forEach(release);
    this.entries.clear();
    this.pinned.clear();
  }
}
