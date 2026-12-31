"use client";

import { OrreryFallback } from "@/components/OrreryFallback";
import { useChronoStore } from "@/store/chronoStore";

type Stage = { left: number; top: number; right: number; bottom: number } | null;

// The phone poster: the static orrery at the current positions, drawn inside
// the measured stage (so the gauge and its reading keep their own band above
// it), with one button under the orbit that starts the WebGL scene. Used only
// when NEXT_PUBLIC_ORRERY_PHONE is "poster"; the default build keeps the live
// scene on phones.
export function OrreryPoster({
  onStart,
  stage,
}: {
  onStart: () => void;
  stage: Stage;
}) {
  const positions = useChronoStore((state) => state.positions);
  return (
    <div data-orrery-poster="" className="absolute inset-0 z-0">
      {stage ? (
        <OrreryFallback positions={positions} stage={stage} note={false}>
          <button
            type="button"
            onClick={onStart}
            className="pointer-events-auto inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#f05d49] px-5 text-meta font-semibold text-[#14121a] shadow-(--sh-shadow-float) transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f05d49]"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <ellipse cx="8" cy="8" rx="6" ry="2.8" transform="rotate(-24 8 8)" />
              <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
            </svg>
            Start the 3D view
          </button>
        </OrreryFallback>
      ) : null}
    </div>
  );
}
