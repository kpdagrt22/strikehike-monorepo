// A quiet fold for detail a reader can open when they want it: the same "+"
// summary as the Method & limits notes, at a 44 px touch height. A server
// component (a native <details>): no script, and the text stays in the page.
export function Fold({ summary, children, id, className = "" }) {
  return (
    <details
      id={id}
      className={`group rounded-2xl border border-(--sh-line-1) bg-white/45 px-4 dark:bg-black/25 ${className}`}
    >
      <summary className="-mx-2 flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-2 py-2 text-meta font-medium text-black/80 transition-colors hover:text-[#14121a] focus-visible:text-[#14121a] [&::-webkit-details-marker]:hidden dark:text-white/80 dark:hover:text-[#f2ede4] dark:focus-visible:text-[#f2ede4]">
        {summary}
        <span
          aria-hidden="true"
          className="text-base font-normal leading-none text-black/60 transition-transform duration-(--sh-dur-micro) group-open:rotate-45 motion-reduce:transition-none dark:text-white/60"
        >
          +
        </span>
      </summary>
      <div className="space-y-3 pb-4 pt-1">{children}</div>
    </details>
  );
}
