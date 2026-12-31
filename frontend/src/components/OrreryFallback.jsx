import { EARTH_RADIUS, PLANETS } from "@/lib/orreryData";

// A static, server-safe orrery for browsers without WebGL, and the phone
// poster. It uses the same positions already in the store: the Sun, every
// planet and Earth's orbit. Given the measured stage (the free area between
// the HUD, useOrreryStage), it draws inside it, so the gauge, the intro and
// the bottom bar never sit on the orbit; without one it centres on the page.
/**
 * @param {{
 *   positions: any,
 *   stage?: { left: number, top: number, right: number, bottom: number } | null,
 *   note?: boolean,
 *   children?: import("react").ReactNode,
 * }} props
 */
export function OrreryFallback({ positions, stage = null, note = true, children = null }) {
  const centre = 300;
  const scale = 250 / 3.42;
  const lon = (name) => Number(positions?.[name]?.lon ?? 0);
  const point = (angle, radius) => ({
    x: centre + Math.cos((angle * Math.PI) / 180) * radius * scale,
    y: centre + Math.sin((angle * Math.PI) / 180) * radius * scale,
  });
  const sun = { x: centre, y: centre };
  const earthAngle = (lon("Sun") + 180) % 360;
  const earth = point(earthAngle, EARTH_RADIUS);

  const box = stage
    ? {
        left: stage.left,
        top: stage.top,
        width: Math.max(0, stage.right - stage.left),
        height: Math.max(0, stage.bottom - stage.top),
      }
    : null;

  return (
    <div
      data-orrery-fallback=""
      className={`pointer-events-none flex flex-col items-center justify-center gap-3 text-(--sh-text-2) ${
        box ? "absolute" : "absolute inset-0"
      }`}
      style={box ?? undefined}
    >
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <svg
          // Cropped to the outer ring and the bodies on it, so the drawing
          // uses the stage rather than empty margin.
          viewBox="34 34 532 532"
          className={
            box
              ? "h-full w-full text-(--sh-text-3)"
              : "h-[min(82vw,62vh)] w-[min(82vw,62vh)] text-(--sh-text-3)"
          }
          role="img"
          aria-label="Static orrery: the Sun, planets and Earth's orbit at today's positions"
        >
          <circle
            cx={centre}
            cy={centre}
            r={3.42 * scale}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.55"
          />
          <circle cx={sun.x} cy={sun.y} r={0.27 * scale} fill="var(--sh-gold)" />
          {PLANETS.filter((planet) => planet.radius > 0).map((planet) => {
            const position = point(lon(planet.name), planet.radius);
            return (
              <circle
                key={planet.name}
                cx={position.x}
                cy={position.y}
                r={Math.max(2.2, planet.size * scale)}
                fill={planet.color}
              />
            );
          })}
          <circle cx={earth.x} cy={earth.y} r={Math.max(2, 0.09 * scale)} fill="var(--sh-signal-ink)" />
        </svg>
      </div>
      {children}
      {note ? (
        <p
          className={`text-center text-meta leading-relaxed text-(--sh-text-2) ${
            box
              ? "shrink-0 px-2"
              : "absolute bottom-24 left-1/2 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2"
          }`}
        >
          3D view isn&apos;t available in this browser.
        </p>
      ) : null}
    </div>
  );
}
