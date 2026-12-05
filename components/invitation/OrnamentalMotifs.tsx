import React from "react";

export function RoyalArchDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C6A15B]/60 sm:w-20" />
      <svg
        width="36"
        height="22"
        viewBox="0 0 36 22"
        fill="none"
        className="text-[#C6A15B]/85"
      >
        <path
          d="M18 2C14.5 6.5 9.5 8 4 11C9.5 14 14.5 15.5 18 20C21.5 15.5 26.5 14 32 11C26.5 8 21.5 6.5 18 2Z"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="18" cy="11" r="2.2" stroke="currentColor" strokeWidth="0.9" />
      </svg>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C6A15B]/60 sm:w-20" />
    </div>
  );
}

export function LotusCrest({ className = "" }: { className?: string }) {
  return (
    <svg
      width="44"
      height="32"
      viewBox="0 0 44 32"
      fill="none"
      className={`text-[#C6A15B] ${className}`}
      aria-hidden="true"
    >
      <path
        d="M22 4C19.2 10.5 19.2 18.5 22 25C24.8 18.5 24.8 10.5 22 4Z"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M22 25C16.5 22 12.5 17 11.5 10.5C15.8 12.5 19.5 17 22 25Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M22 25C27.5 22 31.5 17 32.5 10.5C28.2 12.5 24.5 17 22 25Z"
        stroke="currentColor"
        strokeWidth="0.95"
      />
      <path
        d="M22 25C14.5 24.5 8.5 22 5.5 17C10.5 17.5 16.5 20.2 22 25Z"
        stroke="currentColor"
        strokeWidth="0.85"
      />
      <path
        d="M22 25C29.5 24.5 35.5 22 38.5 17C33.5 17.5 27.5 20.2 22 25Z"
        stroke="currentColor"
        strokeWidth="0.85"
      />
      <path d="M12 28.5H32" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.65" />
    </svg>
  );
}

export function CornerFiligree({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const rotation = {
    "top-left": "",
    "top-right": "scale-x-[-1]",
    "bottom-left": "scale-y-[-1]",
    "bottom-right": "scale-[-1]",
  }[position];

  const placement = {
    "top-left": "top-3 left-3",
    "top-right": "top-3 right-3",
    "bottom-left": "bottom-3 left-3",
    "bottom-right": "bottom-3 right-3",
  }[position];

  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${placement} ${rotation} text-[#C6A15B]/55`}
    >
      <path d="M1 18V4C1 2.34315 2.34315 1 4 1H18" stroke="currentColor" strokeWidth="0.9" />
      <path d="M5 12V6C5 5.44772 5.44772 5 6 5H12" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="5" cy="5" r="1.1" fill="currentColor" />
    </svg>
  );
}
