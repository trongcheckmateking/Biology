// Normalised teaching sequence. The amount and timing of each effect are
// chosen for legibility, not estimates of autonomic tone or physiological rates.
export const firstTarget = 6;
export const responseTime = 0.75;
export const relayStart = 0.2,
  relayEnd = 0.36,
  targetTime = 0.54,
  adrenalTime = 0.61;
const recoveryTime = 0.85;
const rise = 1 - recoveryTime;

function ease(x) {
  x = Math.max(0, Math.min(1, x));
  return x * x * (3 - 2 * x);
}

// Integral of the smooth ramp. This makes the pulse phase continuous when
// its frequency changes, including when scrubbing backwards across a relay.
function ramp(x) {
  if (x <= 0) return 0;
  if (x >= 1) return x - 0.5;
  return x ** 3 * (1 - x / 2);
}

export function autonomicState(branch, t, out = {}) {
  const drive =
    branch === "sympathetic" ? 1 : branch === "parasympathetic" ? -1 : 0;
  const a = (t - targetTime) / rise;
  const b = (t - recoveryTime) / rise;
  out.tone = drive * (ease(a) - ease(b));
  // The adrenal signal takes a separate path through the circulation.
  out.airway = drive > 0 ? ease((t - adrenalTime) / 0.09) - ease(b) : out.tone;
  // One additional or one fewer beat over a complete demonstration.
  const cycles =
    5 * t + (drive * (ramp(a) - ramp(b)) * rise) / (recoveryTime - targetTime);
  out.beat = Math.sin(Math.PI * (cycles % 1)) ** 6;
  out.wave = (t * 2) % 1;
  out.motility = 0.23 - 0.16 * out.tone;
  return out;
}
