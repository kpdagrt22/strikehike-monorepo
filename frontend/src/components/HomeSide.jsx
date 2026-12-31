"use client";

import { useEffect, useRef } from "react";
import { upcomingOpened, viewOpened } from "@/lib/analytics/events";
import { useChronoStore } from "@/store/chronoStore";

const SIDE_TAB_KEY = "strikehike:home:side-tab";

export const SIDE_TABS = [
  { id: "alignment", label: "Alignment", controls: "chrono-alignment-sheet" },
  { id: "ladder", label: "Sky ladder", controls: "chrono-ladder-sheet" },
  { id: "upcoming", label: "Upcoming", controls: "chrono-ladder-sheet" },
  { id: "archive", label: "Archive", controls: "chrono-events-sheet" },
];

const IDS = new Set(SIDE_TABS.map((tab) => tab.id));
// The sky ladder leads: it is the reading's next step (dates ahead whose sky
// resembles a past event) and carries the geometry-match note.
export const DEFAULT_SIDE_TAB = "ladder";

/**
 * The home's secondary panels as one calm side card on desktop: the current
 * alignment, the sky ladder, upcoming dates and the event archive, one at a
 * time under a row of labelled switches, so the headline, its action and the
 * orrery with its reading lead the page. Below lg the card dissolves
 * (display: contents) and each panel is the phone sheet the dock opens.
 */
export function HomeSide({ children }) {
  const sideTab = useChronoStore((state) => state.sideTab);
  const setSideTab = useChronoStore((state) => state.setSideTab);
  const groupRef = useRef(null);

  // The last section a visitor chose comes back on their next visit.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDE_TAB_KEY);
      if (saved && IDS.has(saved) && saved !== DEFAULT_SIDE_TAB) {
        window.dispatchEvent(
          new CustomEvent("strikehike:ladder-view", {
            detail: saved === "upcoming" ? "upcoming" : "sky",
          }),
        );
        setSideTab(saved);
      }
    } catch {
      // Storage can be blocked; the default section stays.
    }
  }, [setSideTab]);

  const choose = (id, method) => {
    if (id === sideTab) return;
    if (id === "archive") viewOpened("archive", method);
    if (id === "upcoming") upcomingOpened("tab");
    // The ladder card holds both of its views; tell it which one.
    if (id === "ladder" || id === "upcoming") {
      window.dispatchEvent(
        new CustomEvent("strikehike:ladder-view", {
          detail: id === "upcoming" ? "upcoming" : "sky",
        }),
      );
    }
    setSideTab(id);
    try {
      window.localStorage.setItem(SIDE_TAB_KEY, id);
    } catch {
      // The choice still holds for this visit.
    }
  };

  // Arrow keys move along the row, as in a tab list.
  const onKeyDown = (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const buttons = [...(groupRef.current?.querySelectorAll("button") ?? [])];
    const index = buttons.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = buttons[(index + step + buttons.length) % buttons.length];
    next?.focus();
  };

  return (
    <section
      data-home-side
      aria-label="Sky details"
      className="contents lg:pointer-events-auto lg:fixed lg:bottom-[5.5rem] lg:right-5 lg:top-[6.75rem] lg:z-30 lg:flex lg:w-[18rem] xl:w-[20rem] lg:flex-col lg:overflow-hidden lg:rounded-2xl lg:border lg:border-black/10 lg:bg-white/45 lg:shadow-[0_18px_60px_rgba(20,18,26,0.12)] lg:backdrop-blur-xl lg:dark:border-white/10 lg:dark:bg-black/25 lg:dark:shadow-[0_18px_60px_rgba(0,0,0,0.5)]"
    >
      <div
        ref={groupRef}
        role="group"
        aria-label="Sky details to show"
        onKeyDown={onKeyDown}
        className="hidden shrink-0 items-center gap-0.5 border-b border-black/10 p-1.5 lg:flex dark:border-white/10"
      >
        {SIDE_TABS.map((tab) => {
          const active = tab.id === sideTab;
          return (
            <button
              key={tab.id}
              type="button"
              data-side-tab={tab.id}
              aria-pressed={active}
              aria-controls={tab.controls}
              onClick={(event) =>
                choose(tab.id, event.detail === 0 ? "keyboard" : "click")
              }
              className={`min-h-9 flex-1 whitespace-nowrap pointer-coarse:min-h-11 rounded-full px-1 text-micro xl:px-2 font-medium transition-colors duration-(--sh-dur-micro) ${
                active
                  ? "bg-black/[0.07] text-[#14121a] dark:bg-white/[0.08] dark:text-[#f2ede4]"
                  : "text-black/60 hover:bg-black/[0.04] hover:text-[#14121a] focus-visible:bg-black/[0.04] focus-visible:text-[#14121a] dark:text-white/60 dark:hover:bg-white/[0.06] dark:hover:text-[#f2ede4] dark:focus-visible:bg-white/[0.06] dark:focus-visible:text-[#f2ede4]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {children}
    </section>
  );
}
