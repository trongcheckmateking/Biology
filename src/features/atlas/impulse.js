// Normalized teaching timeline, shared by the local traces and 3D markers.
// Depolarization is regenerated at successive sites, not moved as a particle.
export const arrivals = [0.2, 0.4, 0.51, 0.62, 0.74];

export const riseTime = 0.042;

export function response(time, site) {
  const t = time - arrivals[site];
  if (t < 0 || t >= 0.19) return 0;
  if (t < riseTime) return (1 - Math.cos((Math.PI * t) / riseTime)) / 2;
  if (t < 0.12)
    return 0.44 + 0.56 * Math.cos((Math.PI * (t - riseTime)) / 0.078);
  return -0.06 * (1 + Math.cos((Math.PI * (t - 0.12)) / 0.07));
}
