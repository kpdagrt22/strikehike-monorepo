"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dateTravelled, upcomingOpened } from "@/lib/analytics/events";
import { categoryTone } from "@/lib/categoryTone";
import { useDismissable } from "@/hooks/useDismissable";
import { useChronoStore } from "@/store/chronoStore";
import { UpcomingEvents } from "@/components/UpcomingEvents";
import {
  GEOMETRY_MATCH_FOOTNOTE,
  SKY_LADDER_DEFINITION,
} from "@/lib/astro/definitions";
import { InfoTip } from "@/components/ui/InfoTip";

const getEventsDockButton = () =>
  document.getElementById("chrono-dock-archive");

const subscribeToLocation = (onStoreChange) => {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
};
const getLocationSearch = () => window.location.search;
const getServerSearch = () => "";

function hasThemeFilter(search) {
  const value = new URLSearchParams(search).get("themes");
  return Boolean(
    value &&
      value
        .split(",")
        .map((part) => part.trim())
        .some(Boolean),
  );
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function isoParts(value) {
  const match = typeof value === "string" ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null;
  return match
    ? { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
    : null;
}

/** "23 Apr 2027" */
function formatLadderDate(value) {
  const parts = isoParts(value);
  return parts
    ? `${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}`
    : "—";
}

/** The past event's four-digit year, always shown on a card. */
function pastYear(value) {
  return isoParts(value)?.year ?? null;
}

function formatMatch(value) {
  return Number.isFinite(Number(value)) ? `${Number(value).toFixed(1)}%` : "—";
}

export function FutureLadder() {
  const [reloadKey, setReloadKey] = useState(0);
  const [viewChoice, setViewChoice] = useState(null);
  const locationSearch = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerSearch,
  );
  // A shared ?themes= link opens Upcoming after hydration. The server render
  // uses the empty server snapshot, so it still emits the default Sky ladder;
  // the no-JS page keeps that default too.
  const deepLinked = hasThemeFilter(locationSearch);
  const view = viewChoice ?? (deepLinked ? "upcoming" : "sky");
  const announcedDeepLink = useRef(false);
  const mobileSheet = useChronoStore((state) => state.mobileSheet);
  const sideTab = useChronoStore((state) => state.sideTab);
  const setSideTab = useChronoStore((state) => state.setSideTab);
  const sheetOpen = mobileSheet === "future";
  const selectView = (next) => {
    if (next === "upcoming" && view !== "upcoming") {
      upcomingOpened(sheetOpen ? "mobile_sheet" : "tab");
    }
    setViewChoice(next);
  };

  useEffect(() => {
    if (view !== "upcoming" || announcedDeepLink.current) return;
    announcedDeepLink.current = true;
    if (deepLinked) upcomingOpened("deep_link");
  }, [deepLinked, view]);

  // A shared ?themes= link opens Upcoming; on desktop its switch follows.
  useEffect(() => {
    if (deepLinked) setSideTab("upcoming");
  }, [deepLinked, setSideTab]);

  // The archive sheet's "Upcoming" button, and on desktop the side card's
  // Sky ladder and Upcoming switches (its own toggle is the phone sheet's).
  useEffect(() => {
    const selectUpcoming = (event) => {
      if (event.detail === "upcoming") setViewChoice("upcoming");
      if (event.detail === "sky") setViewChoice("sky");
    };
    window.addEventListener("strikehike:ladder-view", selectUpcoming);
    return () =>
      window.removeEventListener("strikehike:ladder-view", selectUpcoming);
  }, []);
  const sheetRef = useRef(null);
  const setMobileSheet = useChronoStore((state) => state.setMobileSheet);
  const setFocusedDate = useChronoStore((state) => state.setFocusedDate);
  const ladderMatches = useChronoStore((state) => state.ladderMatches);
  const ladderStatus = useChronoStore((state) => state.ladderStatus);
  const setLadder = useChronoStore((state) => state.setLadder);
  const dismissSheet = useDismissable(sheetOpen, {
    onClose: () => setMobileSheet(null),
    triggerRef: getEventsDockButton,
    containerRef: sheetRef,
  });

  const showArchive = () => {
    setMobileSheet("archive");
    // Focus follows the swap to the archive sheet's matching control.
    requestAnimationFrame(() =>
      document.getElementById("chrono-archive-to-ladder")?.focus(),
    );
  };

  // "See the sky" on a home Upcoming card: stay on the home page, move the
  // orrery to that date and put the sheet away.
  const travelToUpcomingEvent = (date) => {
    dateTravelled("archive_event", date);
    setFocusedDate(date);
    if (sheetOpen) dismissSheet({ restoreFocus: true });
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadLadder() {
      setLadder({ status: "loading", matches: [] });

      try {
        const response = await fetch("/api/forecast-ladder", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setLadder({
          status: "ready",
          matches: payload.matches ?? [],
        });
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setLadder({ status: "error", matches: [] });
        }
      }
    }

    loadLadder();
    return () => controller.abort();
  }, [setLadder, reloadKey]);

  const matches = ladderMatches;
  const error = ladderStatus === "error";
  const loading = ladderStatus === "idle" || ladderStatus === "loading";

  return (
    <div
      ref={sheetRef}
      className={`${
        mobileSheet === "future"
          ? "animate-sheet-up fixed inset-x-3 bottom-[4.5rem] z-50 block max-h-[70dvh] overflow-y-auto"
          : "hidden"
      } pointer-events-auto lg:static lg:z-auto ${
        sideTab === "ladder" || sideTab === "upcoming" ? "lg:flex" : "lg:hidden"
      } lg:min-h-0 lg:flex-1 lg:flex-col lg:w-full lg:max-h-none lg:overflow-hidden`}
    >
      <div
        id="chrono-ladder-sheet"
        data-home-ladder
        className="overflow-hidden rounded-2xl border border-black/10 bg-white/92 shadow-[0_18px_60px_rgba(20,18,26,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-[rgb(11_11_18/0.92)] dark:shadow-[0_18px_60px_rgba(0,0,0,0.5)] lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:rounded-none lg:border-0 lg:bg-transparent lg:shadow-none lg:backdrop-blur-none lg:dark:bg-transparent lg:dark:shadow-none"
      >
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-black/10 px-4 py-3.5 dark:border-white/10">
          <div>
            <div className="flex items-center gap-1.5">
              <h2
                id="chrono-ladder-title"
                tabIndex={-1}
                className="text-micro font-medium uppercase tracking-[0.14em] text-black/60 focus:outline-none dark:text-white/60"
              >
                {view === "sky" ? "Sky ladder" : "Upcoming"}
              </h2>
              {view === "sky" ? (
                <InfoTip
                  label="What the sky ladder shows"
                  description={SKY_LADDER_DEFINITION}
                  align="start"
                />
              ) : null}
            </div>
            <p className="mt-1 text-meta text-black/60 dark:text-white/60 lg:text-[11px] lg:leading-snug">
              {view === "sky"
                ? "Dates ahead whose sky resembles a past event"
                : "Real scheduled events · next 12 months"}
            </p>
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <button
              id="chrono-ladder-to-archive"
              type="button"
              onClick={showArchive}
              className="h-11 rounded-full border border-black/10 px-3 text-micro font-medium uppercase tracking-[0.1em] text-black/60 dark:border-white/10 dark:text-white/60"
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => dismissSheet({ restoreFocus: true })}
              aria-label="Close sky ladder"
              className="grid h-11 w-11 place-items-center rounded-full border border-black/10 text-black/60 dark:border-white/10 dark:text-white/60"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Events view"
          className="flex shrink-0 items-center gap-1 border-b border-black/10 px-3 py-2 lg:hidden dark:border-white/10"
        >
          <button
            type="button"
            aria-pressed={view === "sky"}
            aria-controls="chrono-ladder-content"
            onClick={() => selectView("sky")}
            className={`min-h-11 rounded-full px-3 text-micro font-medium transition-colors duration-[140ms] ${
              view === "sky"
                ? "bg-black/[0.07] text-[#14121a] dark:bg-white/[0.08] dark:text-[#f2ede4]"
                : "text-black/60 hover:bg-black/[0.04] focus-visible:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]"
            }`}
          >
            Sky ladder
          </button>
          <button
            type="button"
            aria-pressed={view === "upcoming"}
            aria-controls="chrono-ladder-content"
            onClick={() => selectView("upcoming")}
            className={`min-h-11 rounded-full px-3 text-micro font-medium transition-colors duration-[140ms] ${
              view === "upcoming"
                ? "bg-black/[0.07] text-[#14121a] dark:bg-white/[0.08] dark:text-[#f2ede4]"
                : "text-black/60 hover:bg-black/[0.04] focus-visible:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]"
            }`}
          >
            Upcoming
          </button>
        </div>

        <div
          id="chrono-ladder-content"
          className="max-h-[min(24rem,55dvh)] overflow-y-auto px-1.5 pt-1.5 pb-5 [mask-image:linear-gradient(to_bottom,#000_calc(100%_-_1.25rem),transparent)] [scrollbar-width:thin] lg:max-h-none lg:min-h-0 lg:flex-1 lg:pt-0 lg:pb-0"
        >
          {view === "upcoming" ? (
            <UpcomingEvents onSeeSky={travelToUpcomingEvent} />
          ) : (
            <>
              {error ? (
            <p className="px-2 py-3 text-meta text-black/80 dark:text-white/80">
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#f05d49] align-middle"
                aria-hidden="true"
              />
              {"Sky ladder unavailable · "}
              <button
                type="button"
                onClick={() => {
                  // Retry unmounts with the error line: keep focus on the
                  // panel heading.
                  document
                    .getElementById("chrono-ladder-title")
                    ?.focus({ preventScroll: true });
                  setReloadKey((key) => key + 1);
                }}
                className="-my-3 inline-block py-3 font-medium underline decoration-current/40 underline-offset-2 transition-colors hover:decoration-current lg:-my-1 lg:py-1"
              >
                Retry
              </button>
            </p>
          ) : null}

          {!error && loading ? (
            <p className="px-2 py-3 text-meta text-black/60 dark:text-white/60">
              Reading the next sky…
            </p>
          ) : null}

          {!error && !loading && matches.length === 0 ? (
            <p className="px-2 py-3 text-meta leading-relaxed text-black/60 dark:text-white/60">
              No date in the next 180 days resembles a past event&apos;s sky by
              75% or more.
            </p>
          ) : null}

          {matches.map((match) => {
            const tone = categoryTone(match.event.category);
            const year = pastYear(match.event.date);

            // One button per card: its text is its accessible name. The match
            // is defined once, in the always-visible note under the list.
            return (
              <button
                key={`${match.date}-${match.event.name}`}
                type="button"
                onClick={() => {
                  dateTravelled("sky_ladder", match.date);
                  setFocusedDate(match.date);
                  if (sheetOpen) dismissSheet({ restoreFocus: true });
                }}
                className="group flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors duration-[140ms] hover:bg-black/[0.04] focus-visible:bg-black/[0.04] dark:hover:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]"
              >
                <span
                  className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: tone.color }}
                />
                <span className="min-w-0">
                  <span className="block text-micro font-medium uppercase tracking-[0.14em] text-black/60 tabular-nums dark:text-white/60">
                    {formatLadderDate(match.date)} · {match.event.category}
                  </span>
                  <span className="mt-0.5 block text-body leading-snug text-black/75 group-hover:text-[#14121a] dark:text-white/70 dark:group-hover:text-white">
                    {year ? `Sky resembles ${year} · ` : "Sky resembles "}
                    {match.event.name}
                  </span>
                  <span className="mt-0.5 block text-micro tabular-nums text-black/60 dark:text-white/60">
                    Geometry match {formatMatch(match.similarity_percent)}
                  </span>
                </span>
              </button>
            );
              })}
            </>
          )}
        </div>

        {/* The definition stays visible: an explanation of what a number
            means is never hidden behind a gesture. */}
        {view === "sky" && !error && matches.length > 0 ? (
          <p
            data-ladder-footnote
            className="shrink-0 border-t border-(--sh-line-1) px-4 pt-2.5 pb-3 text-micro leading-relaxed text-(--sh-text-3)"
          >
            {GEOMETRY_MATCH_FOOTNOTE}
          </p>
        ) : null}
      </div>
    </div>
  );
}
