"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import type { DecodedFrame } from "./FrameCache";

export interface FrameRendererHandle {
  drawFrame: (frame: number, image: DecodedFrame) => void;
  redraw: () => void;
}

interface FrameRendererProps {
  className?: string;
}

const WARM_SURFACE = "#f2e5d8";

/**
 * Draws exactly one decoded source frame. The image is fitted with `contain`
 * (the canvas equivalent) so the complete 9:16 composition is always visible,
 * never cropped or stretched. There is no second image, zoom, pan, filter or
 * blur layered on top of the supplied sequence.
 */
export const FrameRenderer = forwardRef<FrameRendererHandle, FrameRendererProps>(
  function FrameRenderer({ className = "" }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const lastDrawnRef = useRef<{ frame: number; image: DecodedFrame } | null>(null);
    const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });

    const resizeCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      sizeRef.current = { width, height, dpr };
    }, []);

    const drawFrame = useCallback(
      (frame: number, image: DecodedFrame) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) return;

        resizeCanvas();
        const { width, height } = sizeRef.current;
        if (!width || !height) return;

        const imageWidth =
          "naturalWidth" in image ? image.naturalWidth : image.width;
        const imageHeight =
          "naturalHeight" in image ? image.naturalHeight : image.height;
        if (!imageWidth || !imageHeight) return;
        if ("complete" in image && !image.complete) return;

        const scale = Math.min(width / imageWidth, height / imageHeight);
        const drawWidth = imageWidth * scale;
        const drawHeight = imageHeight * scale;
        const x = (width - drawWidth) / 2;
        const y = (height - drawHeight) / 2;

        // Draw to an intact surface; never clear the canvas if drawImage throws
        // (e.g., on a closed ImageBitmap during rapid eviction/unmount).
        try {
          context.setTransform(1, 0, 0, 1, 0, 0);
          context.imageSmoothingEnabled = true;
          context.imageSmoothingQuality = "high";
          context.fillStyle = WARM_SURFACE;
          context.fillRect(0, 0, width, height);
          context.drawImage(image, x, y, drawWidth, drawHeight);
          canvas.dataset.frame = String(frame);
          lastDrawnRef.current = { frame, image };
        } catch {
          // Retain previous rendered pixels rather than exposing a blank canvas.
        }
      },
      [resizeCanvas],
    );

    const redraw = useCallback(() => {
      const last = lastDrawnRef.current;
      if (!last) {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d", { alpha: false });
        if (canvas && context) {
          resizeCanvas();
          const { width, height } = sizeRef.current;
          context.fillStyle = WARM_SURFACE;
          context.fillRect(0, 0, width, height);
        }
        return;
      }
      drawFrame(last.frame, last.image);
    }, [drawFrame, resizeCanvas]);

    useImperativeHandle(ref, () => ({ drawFrame, redraw }), [drawFrame, redraw]);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      resizeCanvas();
      redraw();

      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => redraw())
          : null;
      observer?.observe(canvas);

      const onResize = () => redraw();
      window.addEventListener("resize", onResize, { passive: true });

      return () => {
        observer?.disconnect();
        window.removeEventListener("resize", onResize);
      };
    }, [redraw, resizeCanvas]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-frame="0"
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  },
);
