import React from "react";
import type { GalleryPhoto } from "@/config/invitation.config";
import { RoyalArchDivider } from "./OrnamentalMotifs";

interface PhotoGalleryProps {
  gallery: GalleryPhoto[];
}

export function PhotoGallery({ gallery }: PhotoGalleryProps) {
  return (
    <section
      aria-labelledby="gallery-heading"
      className="mx-auto max-w-4xl px-6 py-16 text-center"
    >
      <p className="text-[10px] font-medium tracking-[0.34em] text-[#C6A15B] uppercase sm:text-[11px]">
        Cherished Portraits
      </p>
      <h2
        id="gallery-heading"
        className="font-display mt-3 text-3xl font-normal tracking-[0.04em] text-[#E8D9B9] sm:text-4xl"
      >
        Photo Memories
      </h2>

      <RoyalArchDivider className="mt-5 mb-10" />

      {gallery.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((photo) => {
            const aspectClass =
              photo.aspect === "landscape"
                ? "aspect-[4/3]"
                : photo.aspect === "square"
                  ? "aspect-square"
                  : "aspect-[3/4]";

            return (
              <figure
                key={photo.id}
                className="overflow-hidden border border-[#C6A15B]/25 bg-[#10172E]/40 p-2"
              >
                <div className={`${aspectClass} w-full overflow-hidden bg-[#090C15]`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                {photo.caption?.trim() && (
                  <figcaption className="px-2 pt-3 pb-1 text-xs font-light tracking-wide text-[#E8D9B9]/80">
                    {photo.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="mx-auto max-w-xl border border-dashed border-[#C6A15B]/30 bg-[#10172E]/25 px-6 py-12">
          <p className="font-display text-xl text-[#E8D9B9]/85">
            Couple Photographs Ready to Be Added
          </p>
          <p className="mt-2.5 text-xs leading-relaxed font-light text-[#E8D9B9]/60">
            No personal couple portraits are invented or synthesized. Supply your own images
            in <code className="text-[#C6A15B]">invitationConfig.gallery</code> inside{" "}
            <code className="text-[#C6A15B]">config/invitation.config.ts</code> to display them
            here.
          </p>
        </div>
      )}
    </section>
  );
}
