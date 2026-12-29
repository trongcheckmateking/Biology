export type Entry = {
  day: string;
  // Untimed records from previous releases keep their original dates.
  time?: string;
  height?: number;
  weight?: number;
  systolic?: number;
  diastolic?: number;
  pulse?: number;
};
export function localDay(now = new Date()) {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function measurement(
  text: string,
  min: number,
  max: number,
  integer = false,
) {
  const clean = text.trim().replace(",", ".");
  const n = Number(clean);
  if (
    !/^\d+(\.\d{1,2})?$/.test(clean) ||
    n < min ||
    n > max ||
    (integer && !Number.isInteger(n))
  )
    return undefined;
  return n;
}
export function bmi(height: number, weight: number) {
  const score = (weight * 10000) / (height * height);
  // Compare before formatting. Keep values on their side of a cutoff when displaying rounded results.
  const label =
    score < 18.5
      ? "Thiếu cân"
      : score < 25
        ? "Cân nặng khỏe mạnh"
        : score < 30
          ? "Thừa cân"
          : "Béo phì";
  const near = [18.5, 25, 30].find(
    (n) => score < n && Number(score.toFixed(1)) === n,
  );
  return {
    label,
    score,
    display: near
      ? "< " + String(near).replace(".", ",")
      : score.toFixed(1).replace(".", ","),
  };
}

export function localTime(now = new Date()) {
  return [now.getHours(), now.getMinutes()]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function sortLatest(a: Entry, b: Entry) {
  return (
    b.day.localeCompare(a.day) || (b.time ?? "").localeCompare(a.time ?? "")
  );
}
export function veryHighPressure(sys?: number, dia?: number) {
  // Inclusive reminder boundary. Other values are not an "all clear".
  return (sys ?? 0) >= 180 || (dia ?? 0) >= 120;
}
export function checkUnits(sys?: number, dia?: number, pulse?: number) {
  // Extra confirmation for likely typing errors, not clinical reference ranges.
  return [sys, dia, pulse].some((n) => n !== undefined && (n < 10 || n >= 300));
}
