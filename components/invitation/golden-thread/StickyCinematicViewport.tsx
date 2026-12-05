import type { ReactNode, RefObject } from "react";

interface StickyCinematicViewportProps {
  children: ReactNode;
  stageRef?: RefObject<HTMLDivElement | null>;
}

/**
 * Full-screen sticky stage. The canvas inside draws the 9:16 source with
 * `contain`, so the portrait frame is never stretched or cropped. The warm
 * paper surround is the letterbox surface on every screen size.
 */
export function StickyCinematicViewport({
  children,
  stageRef,
}: StickyCinematicViewportProps) {
  return (
    <div
      ref={stageRef}
      className="sticky top-0 h-dvh w-full overflow-hidden bg-[#f2e5d8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#f9f1e7_0%,#f2e5d8_56%,#e6d4c2_100%)]"
      />
      {children}
    </div>
  );
}
