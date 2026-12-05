"use client";

import { useEffect, useState } from "react";

export interface SequenceDiagnostics {
  progress: number;
  targetFrame: number;
  displayedFrame: number;
  segment: string;
  decodedFrame: number | null;
  cacheSize: number;
  inFlight: number;
  queued: number;
  loading: boolean;
  lastDecodeMs: number;
  failureCount: number;
}

interface DiagnosticsPanelProps {
  getStats: () => SequenceDiagnostics;
}

/**
 * Development-only diagnostics. The parent conditionally renders this only in
 * development, and the component itself also returns null outside development.
 * It is never visible in a production build.
 */
export function DiagnosticsPanel({ getStats }: DiagnosticsPanelProps) {
  const isDevelopment = process.env.NODE_ENV === "development";
  const [stats, setStats] = useState<SequenceDiagnostics | null>(null);

  useEffect(() => {
    if (!isDevelopment) return;
    const timer = window.setInterval(() => setStats(getStats()), 200);
    setStats(getStats());
    return () => window.clearInterval(timer);
  }, [getStats, isDevelopment]);

  if (!isDevelopment || !stats) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-3 left-3 z-[100] w-[245px] rounded-[2px] border border-[#a9803f]/40 bg-[#24170f]/92 p-3 font-mono text-[10px] leading-relaxed text-[#f4e6d2] shadow-lg backdrop-blur-sm"
    >
      <p className="mb-1.5 font-sans text-[8px] tracking-[0.24em] text-[#d8b77d] uppercase">
        Golden Thread · Dev
      </p>
      <div className="grid grid-cols-2 gap-x-2">
        <span className="text-[#c9a668]">progress</span>
        <span>{stats.progress.toFixed(4)}</span>
        <span className="text-[#c9a668]">target</span>
        <span>{String(stats.targetFrame).padStart(4, "0")}</span>
        <span className="text-[#c9a668]">displayed</span>
        <span>{stats.displayedFrame ? String(stats.displayedFrame).padStart(4, "0") : "—"}</span>
        <span className="text-[#c9a668]">decoded</span>
        <span>{stats.decodedFrame ? String(stats.decodedFrame).padStart(4, "0") : "—"}</span>
        <span className="text-[#c9a668]">cache</span>
        <span>{stats.cacheSize}</span>
        <span className="text-[#c9a668]">in flight</span>
        <span>{stats.inFlight}</span>
        <span className="text-[#c9a668]">queued</span>
        <span>{stats.queued}</span>
        <span className="text-[#c9a668]">decode</span>
        <span>{stats.lastDecodeMs.toFixed(1)} ms</span>
        <span className="text-[#c9a668]">loading</span>
        <span>{stats.loading ? "yes" : "idle"}</span>
        <span className="text-[#c9a668]">failures</span>
        <span>{stats.failureCount}</span>
      </div>
      <p className="mt-1.5 truncate text-[#d8b77d]">{stats.segment}</p>
    </div>
  );
}
