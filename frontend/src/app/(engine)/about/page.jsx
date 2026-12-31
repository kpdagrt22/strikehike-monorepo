import Link from "next/link";
import { MeasurementToggle } from "@/components/analytics/MeasurementToggle";
import { PageShell } from "@/components/PageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { SiteColophon } from "@/components/seo/SiteColophon";
import { Fold } from "@/components/ui/Fold";
import { CONTACT_URL } from "@/lib/contact";
import { ABOUT_FAQ, ABOUT_TERMS } from "@/lib/seo/faq";
import { aboutGraph } from "@/lib/seo/graphs";
import { PERSON_URL } from "@/lib/seo/site";

export const metadata = {
  title: { absolute: "About StrikeHike" },
  description:
    "What StrikeHike is and is not: descriptive historical research, not advice and not a forecast. How it works, where the data come from, who builds it, and how visits are counted.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    alternateLocale: ["en_US"],
    siteName: "StrikeHike",
    url: "https://strikehike.com/about",
    title: "About StrikeHike",
    description:
      "What StrikeHike is and is not: descriptive historical research, not advice and not a forecast. How it works, where the data come from, who builds it, and how visits are counted.",
  },
  twitter: {
    card: "summary_large_image",
    title: "About StrikeHike",
    description:
      "What StrikeHike is and is not: descriptive historical research, not advice and not a forecast.",
  },
};

// A plain, server-rendered account of the site: what it is and is not, how the
// numbers are made, where the data come from, who builds it and how visits are
// counted. Every sentence is composed from what the other views already say, so
// nothing here is a new claim. The short answer to each heading is in view; the
// detail sits in a fold under it, still in the page. A server component:
// static, no motion.

const LINK =
  "underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#14121a] focus-visible:text-[#14121a] hover:decoration-[#f05d49] focus-visible:decoration-[#f05d49] dark:decoration-white/20 dark:hover:text-[#f2ede4] dark:focus-visible:text-[#f2ede4] dark:hover:decoration-[#ff8b77] dark:focus-visible:decoration-[#ff8b77]";

const SECTION =
  "mt-6 max-w-xl space-y-4 border-t border-(--sh-line-1) pt-5 text-body leading-relaxed text-pretty text-black/70 dark:text-white/70 sm:text-strong";

const HEADING =
  "text-strong font-semibold tracking-[-0.02em] text-black/80 dark:text-white/80";

const TERM = "font-medium text-black/80 dark:text-white/80";

export default function AboutPage() {
  return (
    <PageShell>
      <header>
        <p className="text-micro uppercase tracking-[0.2em] text-[#a83a27] dark:text-[#ff8b77]">
          About the engine
        </p>
        <h1 className="mt-2 text-[2rem] font-semibold leading-[0.98] tracking-[-0.05em] text-[#14121a] dark:text-[#f2ede4] sm:text-5xl">
          About StrikeHike
        </h1>
      </header>

      <section className={SECTION} aria-labelledby="about-what-heading">
        <h2 id="about-what-heading" className={HEADING}>
          What StrikeHike is, and what it is not
        </h2>
        <p>
          StrikeHike is one person&apos;s public research project. It sets the US
          macro record and market history beside the planetary sky, date by
          date, so patterns can be examined without mistaking correlation for
          certainty. It is descriptive historical research: it is not
          investment advice and not a forecast. The Core Index, its warnings and
          the pattern comparisons all describe history, and they can be wrong.
          The full statement, with the limits of each series, is on{" "}
          <Link href="/disclaimer" className={LINK}>
            Disclaimer
          </Link>
          .
        </p>
      </section>

      <section className={SECTION} aria-labelledby="about-how-heading">
        <h2 id="about-how-heading" className={HEADING}>
          How it works
        </h2>
        <p>
          Two records sit side by side: the market, as a weekly Core Index from
          December 1928 on a −50 to +50 scale, and the sky, as sidereal
          planetary positions for any date from 13 July 1906 to 31 December
          2027, computed with the Swiss Ephemeris.
        </p>
        <ul className="space-y-1.5">
          <li>
            <Link href="/regime" className={LINK}>
              Regime
            </Link>
            : every NBER recession since 1854 beside the market series.
          </li>
          <li>
            <Link href="/convergence" className={LINK}>
              Convergence
            </Link>
            : any two market declines since 1871, side by side.
          </li>
          <li>
            <Link href="/patterns" className={LINK}>
              Study of Patterns
            </Link>
            : today&apos;s market beside its closest past setups.
          </li>
        </ul>
        <p>
          Sky activity and the geometry match describe the sky, not markets,
          and neither says anything about what will happen.
        </p>
        <Fold summary="How the numbers are made">
          <p>
            The Core Index is decided at the Friday close. It reads the
            S&amp;P 500&apos;s trend and volatility with credit spreads,
            unemployment and the yield curve. Each page carries its own{" "}
            <em>Method &amp; limits</em> note that explains the rule behind the
            numbers and how the figures are worked out.
          </p>
          <p>
            The sky number, &ldquo;sky activity&rdquo;, ranks the day&apos;s
            planetary geometry against the past events in StrikeHike&apos;s own
            catalogue: 50 means busier than half of them, 99 busier than almost
            all. The geometry match finds past dates whose planetary positions
            are closest to a chosen date.
          </p>
        </Fold>
      </section>

      <section id="faq" className={SECTION} aria-labelledby="about-faq-heading">
        <h2 id="about-faq-heading" className={HEADING}>
          Questions and definitions
        </h2>
        <Fold summary="Common questions">
          <dl className="space-y-4">
            {ABOUT_FAQ.map((item) => (
              <div key={item.question}>
                <dt className={TERM}>{item.question}</dt>
                <dd className="mt-1">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </Fold>
        <Fold summary="Terms">
          <dl className="space-y-2">
            {ABOUT_TERMS.map((term) => (
              <div key={term.name}>
                <dt className={TERM}>{term.name}</dt>
                <dd className="mt-0.5">{term.description}</dd>
              </div>
            ))}
          </dl>
        </Fold>
      </section>

      <section className={SECTION} aria-labelledby="about-data-heading">
        <h2 id="about-data-heading" className={HEADING}>
          Data sources
        </h2>
        <p>
          Market and macro data come from FRED, the World Bank, Blockchain.com
          and Yahoo Finance. Planetary positions are Swiss Ephemeris
          calculations in the Lahiri sidereal frame.
        </p>
        <Fold summary="Series, gaps and the event list">
          <p>
            Each source has its own limits; NBER recession windows are
            month-precise and dated after the fact. The{" "}
            <Link href="/disclaimer" className={LINK}>
              Disclaimer
            </Link>{" "}
            page names the exact series and their known gaps;{" "}
            <Link href="/upcoming" className={LINK}>
              Upcoming dates
            </Link>{" "}
            lists scheduled releases, decisions, eclipses and festivals from
            official calendars, with a source link on every event.
          </p>
          <p>
            The historical events used for the geometry comparisons are a
            curated list kept in the project&apos;s own repository, not a live
            feed.
          </p>
        </Fold>
      </section>

      <section className={SECTION} aria-labelledby="about-who-heading">
        <h2 id="about-who-heading" className={HEADING}>
          Who builds it
        </h2>
        <p>
          StrikeHike is built and run by Prakash Kantumutchu (KP). His other
          work lives at{" "}
          <a href={PERSON_URL} rel="author" className={LINK}>
            thisiskp.in
          </a>
          ; the source for this site is on{" "}
          <a
            href="https://github.com/kpdagrt22/strikehike-monorepo"
            className={LINK}
          >
            GitHub
          </a>
          . There is no team and no sponsor: the data, the ephemeris and the
          small server are paid for by the{" "}
          <a href={CONTACT_URL} className={LINK}>
            support
          </a>{" "}
          linked at the foot of every page.
        </p>
      </section>

      <section className={SECTION} aria-labelledby="about-privacy-heading">
        <h2 id="about-privacy-heading" className={HEADING}>
          Privacy
        </h2>
        <p>
          StrikeHike counts visits with its own measurement, on its own server.
          Nothing is sent to another company, and there are no tracking cookies
          and no ads. The switch below stops the counting on this browser.
        </p>
        <MeasurementToggle embedded />
        <Fold summary="Weekly email">
          <p>
            If you subscribe, we store the email address, its status (pending,
            active or unsubscribed) and the timestamps for those changes so we
            can send the weekly roundup and honour unsubscribe requests. Resend
            sends the email for us. We do not share the list or use it for
            anything else. Every email has a one-click unsubscribe link, and
            you can ask for the address to be deleted through the contact link
            below.
          </p>
        </Fold>
      </section>

      <section className={SECTION} aria-labelledby="about-contact-heading">
        <h2 id="about-contact-heading" className={HEADING}>
          Contact
        </h2>
        <p>
          Questions, corrections and feedback all help. The feedback route is
          the enquiry form on thisiskp.in:{" "}
          <a
            href={CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 ${LINK}`}
          >
            Write to KP
            <svg
              viewBox="0 0 16 16"
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5.5 10.5l5-5M6.5 5.5h4v4" />
            </svg>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </section>

      <SiteColophon current="/about" />
      <JsonLd data={aboutGraph()} />
    </PageShell>
  );
}
