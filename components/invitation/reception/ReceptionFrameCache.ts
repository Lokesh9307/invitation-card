export type DecodedReceptionFrame = ImageBitmap | HTMLImageElement;

export function isBitmap(image: DecodedReceptionFrame): image is ImageBitmap {
  return typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap;
}

function disposeResource(image: DecodedReceptionFrame) {
  if (isBitmap(image)) {
    image.close();
  }
}

/**
 * Bounded LRU cache for decoded 540×960 reception frames.
 * Active pinned frames (displayed and current scroll target) are protected from
 * eviction, and evicted ImageBitmaps are explicitly closed to release memory.
 */
export class ReceptionFrameCache {
  private entries = new Map<number, DecodedReceptionFrame>();
  private pinned = new Set<number>();
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = Math.max(4, capacity);
  }

  get size() {
    return this.entries.size;
  }

  has(frame: number) {
    return this.entries.has(frame);
  }

  get(frame: number): DecodedReceptionFrame | null {
    const resource = this.entries.get(frame);
    if (!resource) return null;
    this.entries.delete(frame);
    this.entries.set(frame, resource);
    return resource;
  }

  set(frame: number, image: DecodedReceptionFrame) {
    if (this.entries.has(frame)) {
      if (isBitmap(image)) image.close();
      return;
    }
    this.entries.set(frame, image);
    this.evict();
  }

  setCapacity(capacity: number) {
    this.capacity = Math.max(4, capacity);
    this.evict();
  }

  setPinned(frames: Iterable<number>) {
    this.pinned = new Set(Array.from(frames).filter((f) => this.entries.has(f)));
    this.evict();
  }

  private evict() {
    while (this.entries.size > this.capacity) {
      let evicted = false;
      for (const [frame, resource] of this.entries) {
        if (this.pinned.has(frame)) continue;
        this.entries.delete(frame);
        disposeResource(resource);
        evicted = true;
        break;
      }
      if (!evicted) break;
    }
  }

  clear() {
    this.entries.forEach(disposeResource);
    this.entries.clear();
    this.pinned.clear();
  }
}
