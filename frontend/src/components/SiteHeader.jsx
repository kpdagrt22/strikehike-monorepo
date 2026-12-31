"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { viewOpened } from "@/lib/analytics/events";
import {
  ModeSwitch,
  SiteMenuLinks,
  viewForPath,
} from "@/components/ModeSwitch";
import { SoundToggle } from "@/components/SoundToggle";
import { useDismissable } from "@/hooks/useDismissable";
import { useChronoStore } from "@/store/chronoStore";

const NAKSHATRA_SPAN = 360 / 27;

// 27 hairline ticks around the logo, laid out like the orrery's Nakshatra
// ring (0° at three o'clock, every third tick long). 96-unit box, 0.5 px grid.
const HALO_TICKS = Array.from({ length: 27 }, (_, index) => {
  const angle = (index / 27) * Math.PI * 2;
  const inner = index % 3 === 0 ? 35 : 37.5;
  const point = (radius) =>
    `${Math.round(48 + Math.cos(angle) * radius)} ${Math.round(48 + Math.sin(angle) * radius)}`;
  return `M${point(inner)}L${point(42.5)}`;
});

// Easter egg: while the menu is open, the brand mark reads the sky. The tick
// for the Moon's nakshatra lights once home has loaded positions.
function NakshatraHalo() {
  const moonLon = useChronoStore((state) => state.positions?.Moon?.lon);
  const lon = Number(moonLon);
  const lit =
    moonLon != null && Number.isFinite(lon)
      ? Math.floor(lon / NAKSHATRA_SPAN) % 27
      : -1;

  return (
    <svg
      aria-hidden="true"
      data-egg="nakshatra-halo"
      viewBox="0 0 96 96"
      stroke="currentColor"
      strokeWidth="1.5"
      className="sh-halo sh-halo-in text-(--sh-text-4)"
    >
      {HALO_TICKS.map((d, index) =>
        index === lit ? (
          <path
            key={d}
            d={d}
            data-lit=""
            stroke="var(--sh-signal)"
            strokeWidth="3"
          />
        ) : (
          <path key={d} d={d} />
        ),
      )}
    </svg>
  );
}

const GLASS =
  "border-black/10 bg-white/45 shadow-(--sh-shadow-float) backdrop-blur-2xl dark:border-white/10 dark:bg-black/40";

// On the home page the info button takes the top-right corner, so the sound
// and menu buttons start further left and, on phones, the brand pill stops
// where they start; when a reader's wider text spacing (WCAG 1.4.12) needs
// more room, ".com" wraps under the name instead of sliding beneath the
// buttons. At normal spacing the pill is narrower than the cap and nothing
// changes.
function Brand({ halo, home }) {
  return (
    <Link
      href="/"
      prefetch={false}
      aria-label="strikehike.com - home"
      data-shell="brand"
      className={`pointer-events-auto absolute left-3 top-3 inline-flex h-12 items-center rounded-full border pr-4 max-[360px]:pr-3 ${home ? "min-[380px]:max-md:max-w-[calc(100vw-13.75rem)] max-[379px]:max-w-[calc(100vw-10.75rem)]" : "max-md:max-w-[calc(100vw-10.5rem)]"} text-[#14121a] transition-[background-color,border-color,scale] duration-(--sh-dur-micro) hover:border-[#f05d49]/35 hover:bg-white/65 focus-visible:border-[#f05d49]/35 focus-visible:bg-white/65 active:scale-[0.97] sm:left-5 sm:top-5 dark:text-[#f2ede4] dark:hover:border-[#ff8b77]/30 dark:hover:bg-black/55 dark:focus-visible:border-[#ff8b77]/30 dark:focus-visible:bg-black/55 ${GLASS}`}
    >
      <span className="relative grid h-[46px] w-[46px] shrink-0 place-items-center">
        <Image
          src="/icon.png"
          alt=""
          width={32}
          height={32}
          aria-hidden="true"
          draggable={false}
          className="h-8 w-8 rounded-full object-cover ring-1 ring-black/10 shadow-[0_0_16px_rgba(216,180,122,0.28)] dark:ring-white/10"
        />
        {halo ? <NakshatraHalo /> : null}
      </span>
      <span className="ml-0.5 inline-flex flex-wrap items-baseline">
        <span className="text-strong font-semibold tracking-[-0.03em] max-[360px]:text-body">
          strikehike
        </span>
        <span className="text-micro font-medium tracking-[0.02em] text-[#c0442f] dark:text-[#ff8b77]">
          .com
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const view = viewForPath(pathname);
  const home = view.href === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [gutter, setGutter] = useState(0);
  const [scrollPath, setScrollPath] = useState(pathname);
  const triggerRef = useRef(null);
  const containerRef = useRef(null);
  const navTracked = useRef(false);

  useEffect(() => {
    navTracked.current = false;
  }, [pathname]);

  useDismissable(open, {
    onClose: () => setOpen(false),
    triggerRef,
    containerRef,
    closeOnOutside: true,
  });

  if (scrollPath !== pathname) {
    setScrollPath(pathname);
    setScrolled(false);
  }

  useEffect(() => {
    const handleScroll = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.tagName !== "MAIN") return;
      setScrolled(target.scrollTop > 4);
      setGutter(target.offsetWidth - target.clientWidth);
    };
    const options = { capture: true, passive: true };
    document.addEventListener("scroll", handleScroll, options);
    return () => document.removeEventListener("scroll", handleScroll, options);
  }, []);

  const handleNavClick = (event) => {
    if (!navTracked.current) {
      navTracked.current = true;
      viewOpened("nav", event.detail === 0 ? "keyboard" : "click");
    }
    setOpen(false);
  };

  // The home page's feedback and support panels have no corner buttons on
  // phones (the dock is the one bottom bar there); the menu opens them.
  const openHomePanel = (panel) => {
    setOpen(false);
    window.dispatchEvent(
      new CustomEvent("strikehike:open-panel", { detail: panel }),
    );
  };

  const menuRight = home
    ? "right-[4.5rem] sm:right-[4.75rem] min-[90rem]:right-[8.25rem]"
    : "right-3 sm:right-5";

  return (
    <header
      aria-label="StrikeHike"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70]"
    >
      {scrolled && !home ? (
        <div
          aria-hidden="true"
          data-shell="scrim"
          className="sh-scrim absolute left-0 top-0 h-(--sh-header-clear)"
          style={{ right: gutter }}
        />
      ) : null}

      <Brand halo={open} home={home} />

      {/* From lg: the main views, always present, centred on the page
          between the brand and the menu. Below lg they are in the menu. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[4.5rem] items-start justify-center px-[11rem] pt-3 lg:flex">
        <div
          data-shell="nav-pill"
          className="pointer-events-auto rounded-full border border-(--sh-line-1) bg-(--sh-surface-float) p-1 shadow-(--sh-shadow-float) backdrop-blur-xl"
        >
          <ModeSwitch onNavigate={handleNavClick} />
        </div>
      </div>

      <div
        className={`pointer-events-auto absolute top-3 flex items-start gap-2 sm:top-5 ${menuRight}`}
      >
        <SoundToggle />
        <div ref={containerRef} className="relative">
          {/* Named by its visible word: "Menu" on phones and tablets, where it
              holds the whole site, and "More" from lg, beside the views. On
              the narrowest phones the word is kept for screen readers only. */}
          <button
            ref={triggerRef}
            type="button"
            data-shell="menu"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={open ? "site-nav-menu" : undefined}
            title="All pages"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-(--sh-line-1) bg-(--sh-surface-float) px-3.5 text-(--sh-text-2) shadow-(--sh-shadow-float) backdrop-blur-xl transition-colors hover:bg-(--sh-hover) hover:text-(--sh-text-1) focus-visible:bg-(--sh-hover) focus-visible:text-(--sh-text-1) max-[379px]:px-0 lg:px-4"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span className="text-micro font-medium uppercase tracking-[0.1em] max-[379px]:sr-only lg:hidden">
              Menu
            </span>
            <span className="hidden text-micro font-medium uppercase tracking-[0.1em] lg:inline">
              More
            </span>
          </button>

          {open ? (
            <div
              id="site-nav-menu"
              data-shell="menu-panel"
              className="fixed inset-x-3 top-[4.25rem] max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-2xl border border-(--sh-line-1) bg-(--sh-surface-overlay) p-1.5 shadow-(--sh-shadow-overlay) backdrop-blur-xl sm:inset-x-5 sm:top-[4.75rem] lg:absolute lg:inset-x-auto lg:right-0 lg:top-full lg:mt-2 lg:w-[14rem] lg:max-h-none lg:overflow-visible"
            >
              <div className="lg:hidden">
                <SiteMenuLinks phone onNavigate={handleNavClick} />
                {home ? (
                  <div className="sm:hidden">
                    <span aria-hidden="true" className="my-1 block h-px bg-(--sh-line-1)" />
                    <div className="grid grid-cols-2 gap-0.5">
                      <button
                        type="button"
                        onClick={() => openHomePanel("feedback")}
                        className="flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-micro font-medium uppercase tracking-[0.1em] text-(--sh-text-2) transition-colors hover:bg-(--sh-hover) hover:text-(--sh-text-1) focus-visible:bg-(--sh-hover) focus-visible:text-(--sh-text-1)"
                      >
                        <FeedbackGlyph />
                        Feedback
                      </button>
                      <button
                        type="button"
                        onClick={() => openHomePanel("support")}
                        className="flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-micro font-medium uppercase tracking-[0.1em] text-[#c0442f] transition-colors hover:bg-(--sh-hover) focus-visible:bg-(--sh-hover) dark:text-[#ff8b77]"
                      >
                        <SupportGlyph />
                        Support
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className="hidden lg:block">
                <SiteMenuLinks onNavigate={handleNavClick} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function FeedbackGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 5.5h14v10H10l-4 3v-3H5z" />
      <path d="M8.5 9.5h7M8.5 12.5h4" />
    </svg>
  );
}

function SupportGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}
