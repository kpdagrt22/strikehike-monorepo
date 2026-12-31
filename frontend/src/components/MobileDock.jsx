"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { viewOpened } from "@/lib/analytics/events";
import { useDismissable } from "@/hooks/useDismissable";
import { RegimeOverlayButton, VIEW_MODES } from "@/components/ViewControls";
import { useChronoStore } from "@/store/chronoStore";

const SELECTED =
  "bg-black/[0.07] text-[#14121a] dark:bg-white/[0.08] dark:text-[#f2ede4]";
const REST =
  "text-black/65 hover:bg-black/[0.04] focus-visible:bg-black/[0.04] dark:text-white/65 dark:hover:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]";

const PANEL_BUTTONS = [
  {
    id: "archive",
    label: "Events",
    controls: "chrono-events-sheet chrono-ladder-sheet",
    icon: <path d="M4 7.5h16M6.5 12h11M9 16.5h6" />,
  },
  {
    id: "alignment",
    label: "Data",
    controls: "chrono-alignment-sheet",
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 8.5h8M8 12h8M8 15.5h5" />
      </>
    ),
  },
];

const ICON =
  "hidden h-4 w-4 shrink-0 sm:block";

/**
 * The phone and tablet controls: the two panels and the view options, every
 * one a word. It shares one bottom row with the date (HomeClient's bar), so
 * the screen has a single control bar. The camera and regime choices live in
 * a small View menu rather than three unlabelled icons.
 */
export function MobileDock() {
  const mobileSheet = useChronoStore((state) => state.mobileSheet);
  const setMobileSheet = useChronoStore((state) => state.setMobileSheet);
  const timeControlsExpanded = useChronoStore(
    (state) => state.timeControlsExpanded,
  );
  const cameraView = useChronoStore((state) => state.cameraView);
  const setCameraView = useChronoStore((state) => state.setCameraView);
  const regimeOverlay = useChronoStore((state) => state.regimeOverlay);
  const [viewOpen, setViewOpen] = useState(false);
  const viewTriggerRef = useRef(null);
  const viewPanelRef = useRef(null);

  // A tap anywhere else (a sheet's button, the date) puts the menu away.
  useDismissable(viewOpen, {
    onClose: () => setViewOpen(false),
    triggerRef: viewTriggerRef,
    containerRef: viewPanelRef,
    closeOnOutside: true,
  });

  if (timeControlsExpanded) return null;

  const isPanelActive = (id) =>
    id === "archive"
      ? mobileSheet === "archive" || mobileSheet === "future"
      : mobileSheet === id;

  return (
    <div
      data-hud="dock"
      className="pointer-events-auto relative lg:hidden"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-black/10 bg-white/60 p-1 shadow-[0_16px_50px_rgba(20,18,26,0.16)] backdrop-blur-xl dark:border-white/10 dark:bg-black/55 dark:shadow-[0_16px_50px_rgba(0,0,0,0.55)]">
        {PANEL_BUTTONS.map((button) => {
          const active = isPanelActive(button.id);

          return (
            <motion.button
              key={button.id}
              id={`chrono-dock-${button.id}`}
              type="button"
              onClick={(event) => {
                if (!active) {
                  viewOpened(
                    button.id === "archive" ? "mobile_events" : "mobile_data",
                    event.detail === 0 ? "keyboard" : "tap",
                  );
                }
                setMobileSheet(active ? null : button.id);
              }}
              aria-controls={button.controls}
              aria-expanded={active}
              whileTap={{ scale: 0.97 }}
              className={`relative flex h-11 items-center gap-1.5 rounded-full px-3 text-meta font-medium transition-colors duration-[140ms] ${
                active ? SELECTED : REST
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={ICON}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {button.icon}
              </svg>
              {button.label}
              {active ? (
                <span
                  className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current"
                  aria-hidden="true"
                />
              ) : null}
            </motion.button>
          );
        })}

        <span
          className="mx-0.5 h-6 w-px bg-black/10 dark:bg-white/10"
          aria-hidden="true"
        />

        <motion.button
          ref={viewTriggerRef}
          id="chrono-dock-view"
          type="button"
          onClick={() => {
            if (!viewOpen) setMobileSheet(null);
            setViewOpen((value) => !value);
          }}
          aria-expanded={viewOpen}
          aria-controls={viewOpen ? "chrono-view-menu" : undefined}
          whileTap={{ scale: 0.97 }}
          className={`relative flex h-11 items-center gap-1.5 rounded-full px-3 text-meta font-medium transition-colors duration-[140ms] ${
            viewOpen ? SELECTED : REST
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className={ICON}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <ellipse cx="12" cy="12" rx="8" ry="4" transform="rotate(-24 12 12)" />
            <circle cx="12" cy="12" r="1.8" />
          </svg>
          View
          {regimeOverlay ? (
            <span
              className="absolute right-1.5 top-2 h-1.5 w-1.5 rounded-full bg-current opacity-60"
              aria-hidden="true"
            />
          ) : null}
        </motion.button>
      </div>

      {viewOpen ? (
        <div
          ref={viewPanelRef}
          id="chrono-view-menu"
          role="group"
          aria-label="View"
          className="animate-sheet-up absolute bottom-full left-0 mb-2 w-[min(16rem,calc(100vw-1.5rem))] rounded-2xl border border-black/10 bg-white/92 p-1.5 shadow-[0_18px_60px_rgba(20,18,26,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-[rgb(11_11_18/0.92)] dark:shadow-[0_18px_60px_rgba(0,0,0,0.5)]"
        >
          <p className="px-2.5 pb-1 pt-1.5 text-micro font-medium uppercase tracking-[0.14em] text-black/60 dark:text-white/60">
            Camera
          </p>
          {VIEW_MODES.map((mode) => {
            const active = cameraView === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setCameraView(mode.id)}
                aria-pressed={active}
                className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-meta font-medium transition-colors duration-[140ms] ${
                  active ? SELECTED : REST
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  {mode.icon}
                </svg>
                <span className="min-w-0 flex-1">{mode.label}</span>
                <span
                  aria-hidden="true"
                  className="text-micro font-normal text-black/60 dark:text-white/60"
                >
                  {mode.hint}
                </span>
              </button>
            );
          })}
          <span
            aria-hidden="true"
            className="my-1 block h-px bg-black/10 dark:bg-white/10"
          />
          <RegimeOverlayButton variant="row" />
        </div>
      ) : null}
    </div>
  );
}
