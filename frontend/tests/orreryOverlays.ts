// The home HUD blocks the orrery must stay clear of; shared by the live
// orrery checks and the poster-mode spec.
export const ORRERY_OVERLAYS: Array<[string, string]> = [
  ["intro", "[data-home-intro]"],
  ["change note", "[data-home-change-note]"],
  ["gauge", '[data-hud="gauge"]'],
  ["aura", ".sh-aura"],
  ["captions", "[data-gauge-captions]"],
  ["hint", "[data-home-hint]"],
  // From lg the secondary panels are one side card (display: contents, so
  // not measured, below lg, where its panels are sheets).
  ["side card", "[data-home-side]"],
  ["time controls", '[data-hud="timeline"]'],
  ["dock", '[data-hud="dock"]'],
  ["view controls", '[data-hud="view-controls"]'],
  ["feedback", "[data-home-feedback]"],
  ["sponsor", "[data-home-sponsor]"],
];
