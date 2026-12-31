"use client";

import { motion } from "framer-motion";
import { getRegimeToneLabel } from "@/lib/regimeTone";
import { viewOpened } from "@/lib/analytics/events";
import { useChronoStore } from "@/store/chronoStore";

// The two camera framings, shared by the desktop pill and the phone's View
// menu. The hint is a plain word for what each one shows.
export const VIEW_MODES = [
  {
    id: "orbital",
    label: "Orbital view",
    short: "Orbital",
    hint: "tilted",
    icon: (
      <>
        <ellipse cx="12" cy="12" rx="8.5" ry="4.2" transform="rotate(-24 12 12)" />
        <circle cx="17.5" cy="7.5" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="2.1" />
      </>
    ),
  },
  {
    id: "zenith",
    label: "Zenith view",
    short: "Zenith",
    hint: "from above",
    icon: (
      <>
        <circle cx="12" cy="12" r="7.5" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        <path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3" />
      </>
    ),
  },
];

const SELECTED =
  "bg-black/[0.07] text-[#14121a] dark:bg-white/[0.08] dark:text-[#f2ede4]";
const REST =
  "text-black/60 hover:bg-black/[0.04] hover:text-[#14121a] focus-visible:bg-black/[0.04] focus-visible:text-[#14121a] dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-[#f2ede4] dark:focus-visible:bg-white/[0.06] dark:focus-visible:text-[#f2ede4]";

/**
 * The regime-overlay toggle. The desktop pill shows it with its word; the
 * phone's View menu shows it as a full row with a line on what it does. Both
 * share the accessible name, aria-pressed state, title strings and tone dot,
 * and only one of them is ever visible.
 */
export function RegimeOverlayButton({ variant = "pill" }) {
  const regimeOverlay = useChronoStore((state) => state.regimeOverlay);
  const regimeTone = useChronoStore((state) => state.regimeTone);
  const regimeOverlayStatus = useChronoStore(
    (state) => state.regimeOverlayStatus,
  );
  const setRegimeOverlay = useChronoStore(
    (state) => state.setRegimeOverlay,
  );

  const dotClass = !regimeOverlay
    ? "bg-black/20 dark:bg-white/20"
    : regimeOverlayStatus === "loading"
      ? "bg-[#d8b47a] animate-pulse"
      : regimeTone === "favorable"
        ? "bg-[#0f766e] dark:bg-[#5eead4]"
        : regimeTone === "neutral"
          ? "bg-[#6b7280] dark:bg-[#9ca3af]"
          : regimeTone === "disruptive"
            ? "bg-[#c2410c] dark:bg-[#fb923c]"
            : "bg-black/20 dark:bg-white/20";

  const toneLabel = getRegimeToneLabel(regimeTone);
  const overlayTitle = !regimeOverlay
    ? "Regime overlay: tint orbit trails by the current macro regime"
    : regimeOverlayStatus === "loading"
      ? "Regime overlay: reading the macro archive"
      : regimeOverlayStatus === "unavailable"
        ? "Regime overlay: no full macro regime data for this date"
        : regimeOverlayStatus === "error"
          ? "Regime overlay: macro regime service unavailable"
          : toneLabel
            ? `Regime overlay: ${toneLabel}`
            : "Regime overlay";

  const onClick = (event) => {
    if (!regimeOverlay) {
      viewOpened("regime_overlay", event.detail === 0 ? "keyboard" : "click");
    }
    setRegimeOverlay(!regimeOverlay);
  };

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={regimeOverlay}
        aria-label="Toggle regime overlay"
        title={overlayTitle}
        className={`flex min-h-11 w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors duration-[140ms] ${
          regimeOverlay ? SELECTED : REST
        }`}
      >
        <span
          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2 text-meta font-medium">
            Regime tint
            <span className="text-micro font-normal uppercase tracking-[0.1em] text-black/60 dark:text-white/60">
              {regimeOverlay ? "On" : "Off"}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="mt-0.5 block text-micro font-normal leading-snug text-black/60 dark:text-white/60"
          >
            Tints the orbit trails by the macro regime on this date.
          </span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={regimeOverlay}
      aria-label="Toggle regime overlay"
      title={overlayTitle}
      className={`flex h-11 items-center gap-2 rounded-full border border-transparent px-3 text-micro font-medium uppercase tracking-[0.14em] transition-colors duration-[140ms] ${
        regimeOverlay ? SELECTED : REST
      }`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`}
        aria-hidden="true"
      />
      Regime
    </button>
  );
}

/**
 * Desktop: the camera framings and the regime tint, each with its word, in
 * the bottom bar beside the date. Hidden while the date tray is open, which
 * takes the bar's width.
 */
export function ViewControls() {
  const cameraView = useChronoStore((state) => state.cameraView);
  const setCameraView = useChronoStore((state) => state.setCameraView);
  const expanded = useChronoStore((state) => state.timeControlsExpanded);

  if (expanded) return null;

  return (
    <div
      data-hud="view-controls"
      className="pointer-events-auto hidden lg:block"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-black/10 bg-white/45 p-1 shadow-[0_16px_50px_rgba(20,18,26,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-black/30 dark:shadow-[0_16px_50px_rgba(0,0,0,0.45)]">
        {VIEW_MODES.map((view) => {
          const active = cameraView === view.id;

          return (
            <motion.button
              key={view.id}
              type="button"
              onClick={() => setCameraView(view.id)}
              aria-label={view.label}
              aria-pressed={active}
              title={`${view.label}: ${view.hint}`}
              whileTap={{ scale: 0.97 }}
              className={`relative flex h-11 items-center gap-2 rounded-full px-3 text-micro font-medium uppercase tracking-[0.14em] transition-colors duration-[140ms] ${
                active ? SELECTED : REST
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {view.icon}
              </svg>
              {view.short}
            </motion.button>
          );
        })}

        <span
          className="mx-0.5 h-6 w-px bg-black/10 dark:bg-white/10"
          aria-hidden="true"
        />

        <RegimeOverlayButton />
      </div>
    </div>
  );
}
