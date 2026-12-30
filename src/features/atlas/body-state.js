import { physiology } from "../../ui/physiology.js";

// Integer cycles keep the periodic animation continuous. These counts describe
// a teaching loop, not measured rates or a prediction for a particular person.
export const states = {
  run: { beats: 24, breaths: 6, excursion: 1, strides: 15 },
  rest: { beats: 12, breaths: 3, excursion: 0.56, strides: 0 },
  sleep: { beats: 10, breaths: 2, excursion: 0.46, strides: 0 },
  stress: { beats: 18, breaths: 5, excursion: 0.62, strides: 0 },
};
export function signals(state, t, out = {}) {
  const config = states[state];
  const pulse = (t * config.beats) % 1;
  const respiration = (t * config.breaths) % 1;
  const rise = respiration < 0.41;
  const angle = rise ? respiration / 0.41 : (1 - respiration) / 0.59;
  out.breath = config.excursion * (0.5 - 0.5 * Math.cos(Math.PI * angle));
  out.inhaling = rise;
  out.heart ??= [0, 0];
  physiology.cycles.heart.weights(out.heart, pulse);
  out.beat = out.heart[1];
  out.stride = (t * config.strides) % 1;
  return out;
}

// One stride from foot strike through support, push-off, flight and recovery.
// Angles are absolute in the sagittal plane. Each leg is offset by half a cycle.
const poses = [
  [-29, -8, -5],
  [-25, 4, 1],
  [-17, 21, 2],
  [-4, 26, 2],
  [9, 32, 7],
  [16, 43, 19],
  [17, 62, 32],
  [10, 84, 43],
  [-2, 91, 44],
  [-16, 84, 34],
  [-31, 66, 21],
  [-43, 43, 10],
  [-46, 23, 0],
  [-40, 4, -7],
  [-34, -8, -9],
];
export function angleAt(phase, axis) {
  const n = poses.length;
  const frame = phase * n;
  const i = Math.floor(frame);
  const u = frame - i;
  const a = poses[(i + n - 1) % n][axis],
    b = poses[i % n][axis],
    c = poses[(i + 1) % n][axis],
    d = poses[(i + 2) % n][axis];
  return (
    ((b +
      0.5 *
        u *
        (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))) *
      Math.PI) /
    180
  );
}
