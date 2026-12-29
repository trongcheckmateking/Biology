import { confirmAction } from "../../core/language.ts";
import { message } from "./forms.ts";
import { bmi, veryHighPressure, type Entry } from "./metrics.ts";
import type { Session } from "./vault.ts";

type Weighed = Entry & { weight: number };
const label = (e: Entry) =>
  e.day.split("-").reverse().join("/") + (e.time ? " · " + e.time : "");
function trend(entries: Weighed[]) {
  const data = entries.slice(0, 30).reverse();
  // Plot by measurement order if several readings share a minute.
  const times = data.map((e) =>
    Date.parse(e.day + "T" + (e.time ?? "00:00") + "Z"),
  );
  const weights = data.map((e) => e.weight);
  const high = Math.max(...weights),
    low = Math.min(...weights);
  const start = times[0],
    span = times.at(-1)! - start;
  const byTime = span > 0 && new Set(times).size === times.length;
  const ns = "http://www.w3.org/2000/svg";
  const plot = document.createElementNS(ns, "svg");
  plot.setAttribute("viewBox", "0 0 400 106");
  plot.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(ns, "polyline");
  line.setAttribute("fill", "none");
  line.setAttribute("stroke", "currentColor");
  line.setAttribute("stroke-width", "2.5");
  line.setAttribute("stroke-linejoin", "round");
  plot.append(line);
  const points = weights.map((w, i) => {
    const x =
      8 + 384 * (byTime ? (times[i] - start) / span : i / (data.length - 1));
    const y = high === low ? 53 : 10 + (86 * (high - w)) / (high - low);
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
    dot.setAttribute("r", "4");
    dot.setAttribute("fill", "currentColor");
    const title = document.createElementNS(ns, "title");
    title.textContent =
      label(data[i]) + " · " + w.toLocaleString("vi-VN") + " kg";
    dot.append(title);
    plot.append(dot);
    return x + "," + y;
  });
  line.setAttribute("points", points.join(" "));
  const fig = document.createElement("figure"),
    caption = document.createElement("figcaption");
  fig.className = "weightTrend";
  caption.textContent =
    "Cân nặng qua " +
    data.length +
    " lần đo gần đây · " +
    low.toLocaleString("vi-VN") +
    (low === high ? "" : " – " + high.toLocaleString("vi-VN")) +
    " kg";
  const axis = document.createElement("div");
  for (const entry of [data[0], data.at(-1)!]) {
    const tick = document.createElement("time");
    tick.dateTime = entry.day + (entry.time ? "T" + entry.time : "");
    tick.textContent = label(entry);
    axis.append(tick);
  }
  fig.append(caption, plot, axis);
  return fig;
}
export function history(panel: HTMLElement, session: Session) {
  const entries = session.data.entries;
  panel.innerHTML =
    '<h2>Nhật ký của tôi</h2><p role="status"></p><ol class="records"></ol>';
  const status = panel.querySelector("p")!;
  if (!entries.length) {
    status.textContent =
      "Chưa có số đo. Lưu lần đo đầu tiên để bắt đầu theo dõi.";
    return;
  }
  const list = panel.querySelector("ol")!;
  const weighed = entries.filter((e): e is Weighed => e.weight !== undefined);
  if (weighed.length > 1) {
    list.before(trend(weighed));
    const diff = weighed[0].weight - weighed[1].weight;
    status.replaceChildren(
      "So với lần trước, cân nặng ",
      diff === 0 ? "không đổi." : diff > 0 ? "tăng " : "giảm ",
      diff === 0 ? "" : Math.abs(diff).toLocaleString("vi-VN") + " kg.",
    );
  }
  for (const e of entries) {
    const item = document.createElement("li"),
      detail = document.createElement("div"),
      day = document.createElement("strong"),
      del = document.createElement("button");
    day.textContent = label(e);
    const numbers: string[] = [];
    if (e.weight) numbers.push(e.weight.toLocaleString("vi-VN") + " kg");
    if (e.height && e.weight)
      numbers.push(
        e.height.toLocaleString("vi-VN") + " cm",
        "BMI " + bmi(e.height, e.weight).display,
      );
    if (e.systolic) numbers.push(e.systolic + "/" + e.diastolic + " mmHg");
    if (e.pulse) numbers.push(e.pulse + " nhịp/phút");
    detail.append(day, document.createElement("br"), numbers.join(" · "));
    if (veryHighPressure(e.systolic, e.diastolic)) {
      const warning = document.createElement("strong");
      warning.className = "pressureFlag";
      warning.textContent = "Huyết áp rất cao";
      detail.append(document.createElement("br"), warning);
    }
    del.textContent = "Xóa";
    del.className = "danger";
    del.setAttribute("aria-label", "Xóa số đo ngày " + day.textContent);
    del.onclick = async () => {
      if (!confirmAction("Xóa số đo ngày " + day.textContent + "?")) return;
      try {
        await session.save({
          ...session.data,
          entries: session.data.entries.filter((r) => r !== e),
        });
        history(panel, session);
      } catch (e) {
        status.textContent = message(e);
      }
    };
    item.append(detail, del);
    list.append(item);
  }
}
