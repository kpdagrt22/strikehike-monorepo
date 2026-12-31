"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMounted } from "@/hooks/useMounted";
import { useChronoStore } from "@/store/chronoStore";

// The main views in nav order. Tested is the record's own check on popular
// sky claims, so it sits in the main row. The weekly roundup carries the gold
// weekly mark; in the desktop pill it appears from xl, where the labels still
// clear the brand and the header buttons (below xl it stays in the More menu).
export const VIEWS = [
  { href: "/", label: "Orrery", prefetch: false },
  { href: "/regime", label: "Regime" },
  { href: "/convergence", label: "Convergence" },
  { href: "/patterns", label: "Patterns" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/tested", label: "Tested", prefetch: false },
  { href: "/this-week", label: "This week", prefetch: false, weekly: true },
];

// The rest of the site: the More menu on desktops, the lower group of the
// phone and tablet menu.
export const MORE = [
  { href: "/ledger", label: "Ledger" },
  { href: "/recessions", label: "Recessions" },
  { href: "/declines", label: "20% falls" },
  { href: "/about", label: "About" },
  { href: "/disclaimer", label: "Disclaimer" },
];

// A page that belongs to no view: no tab is marked current, and the header
// lays out as on any scrolling page.
export const NO_VIEW = { href: null, label: null };

const startsAt = (pathname, href) =>
  pathname === href || pathname.startsWith(`${href}/`);

// The view (or More page) a pathname belongs to. Only "/" itself is the Orrery.
export function viewForPath(pathname) {
  if (!pathname || pathname === "/") return VIEWS[0];
  // The event, theme and year pages belong to the Upcoming view.
  if (pathname.startsWith("/events/") || pathname.startsWith("/dates/")) {
    return VIEWS.find((view) => view.href === "/upcoming") ?? NO_VIEW;
  }
  // Every week, the ledger and the email pages belong to the weekly roundup.
  if (pathname.startsWith("/ledger") || pathname.startsWith("/digest/")) {
    return VIEWS.find((view) => view.href === "/this-week") ?? NO_VIEW;
  }
  return (
    [...VIEWS, ...MORE].find(
      (view) => view.href !== "/" && startsAt(pathname, view.href),
    ) ?? NO_VIEW
  );
}

// The More page a pathname is on (the ledger is also the roundup's view).
function morePageFor(pathname) {
  if (!pathname) return null;
  return MORE.find((page) => startsAt(pathname, page.href)) ?? null;
}

const LAYOUT = {
  row: {
    nav: "flex items-center gap-0.5",
    // The full labels share the top line with the brand and the header
    // buttons. Below xl they step down one size so 1024 px still clears both.
    tab: "inline-flex min-h-11 items-center rounded-full px-2 text-[0.6875rem] tracking-[0.06em] xl:px-3 xl:text-micro xl:tracking-[0.1em]",
  },
  list: {
    nav: "flex flex-col gap-0.5",
    tab: "flex min-h-11 items-center gap-2.5 rounded-xl px-3.5 text-micro tracking-[0.1em]",
  },
};

function tabClass(active, layout, weekly = false) {
  const base = LAYOUT[layout]?.tab ?? LAYOUT.list.tab;
  return [
    // The pill keeps the weekly tab for xl and up; one display utility only.
    weekly && layout === "row"
      ? base.replace("inline-flex", "hidden xl:inline-flex") + " xl:gap-2"
      : base,
    "font-medium uppercase transition-colors duration-(--sh-dur-micro)",
    active
      ? "bg-(--sh-selected) text-(--sh-text-1)"
      : "text-(--sh-text-2) hover:bg-(--sh-hover) hover:text-(--sh-text-1) focus-visible:bg-(--sh-hover) focus-visible:text-(--sh-text-1)",
  ].join(" ");
}

function useDateQuery() {
  const focusedDate = useChronoStore((state) => state.focusedDate);
  const mounted = useMounted();
  return mounted && focusedDate ? `?d=${encodeURIComponent(focusedDate)}` : "";
}

function Dot({ active, weekly }) {
  if (weekly) return <span className="sh-weekly-dot" aria-hidden="true" />;
  return (
    <span
      className={`h-1 w-1 shrink-0 rounded-full ${
        active ? "bg-current" : "bg-(--sh-text-4)"
      }`}
      aria-hidden="true"
    />
  );
}

/** The desktop pill: the main views in one row. */
export function ModeSwitch({ onNavigate }) {
  const pathname = usePathname();
  const dateQuery = useDateQuery();
  const current = viewForPath(pathname);

  return (
    <nav aria-label="Engine views" className={LAYOUT.row.nav}>
      {VIEWS.map((view) => {
        const active = view === current;
        return (
          <Link
            key={view.href}
            href={`${view.href}${dateQuery}`}
            prefetch={view.prefetch}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            data-weekly-nav={view.weekly ? "" : undefined}
            className={tabClass(active, "row", view.weekly)}
          >
            {view.weekly ? <Dot weekly /> : null}
            {view.label}
          </Link>
        );
      })}
    </nav>
  );
}

const GROUP_LABEL =
  "px-3.5 pb-1 pt-2 text-micro font-medium uppercase tracking-[0.14em] text-(--sh-text-3)";

/**
 * The menu's links. On phones and tablets it is the whole site in two
 * labelled groups (the views, then More); from lg the views live in the pill,
 * so the menu carries only what the pill leaves out: This week below xl, then
 * More.
 */
export function SiteMenuLinks({ onNavigate, phone = false }) {
  const pathname = usePathname();
  const dateQuery = useDateQuery();
  const current = viewForPath(pathname);
  const morePage = morePageFor(pathname);
  const views = phone ? VIEWS : VIEWS.filter((view) => view.weekly);

  return (
    <>
      <nav
        aria-label={phone ? "Views" : "This week"}
        className={phone ? undefined : "xl:hidden"}
      >
        {phone ? (
          <p className={GROUP_LABEL} aria-hidden="true">
            Views
          </p>
        ) : null}
        <ul
          className={
            phone
              ? "grid grid-cols-2 gap-0.5"
              : "flex flex-col gap-0.5"
          }
        >
          {views.map((view) => {
            const active = view === current;
            return (
              <li key={view.href}>
                <Link
                  href={`${view.href}${dateQuery}`}
                  prefetch={false}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  data-weekly-nav={view.weekly ? "" : undefined}
                  className={tabClass(active, "list")}
                >
                  <Dot active={active} weekly={view.weekly} />
                  {view.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <span
        aria-hidden="true"
        className={`my-1 block h-px bg-(--sh-line-1) ${phone ? "" : "xl:hidden"}`}
      />
      <nav aria-label="More pages">
        <p className={GROUP_LABEL} aria-hidden="true">
          More
        </p>
        <ul className={phone ? "grid grid-cols-2 gap-0.5" : "flex flex-col gap-0.5"}>
          {MORE.map((page) => {
            const active = page === morePage;
            return (
              <li key={page.href}>
                <Link
                  href={`${page.href}${dateQuery}`}
                  prefetch={false}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={tabClass(active, "list")}
                >
                  <Dot active={active} />
                  {page.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
