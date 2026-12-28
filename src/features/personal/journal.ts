import { confirmAction } from "../../core/language.ts";
import { history } from "./history.ts";
import { field, handle } from "./forms.ts";
import { localDay, measurement, type Entry } from "./metrics.ts";
import type { Session } from "./vault.ts";
export function journal(panel: HTMLElement, session?: Session) {
  panel.innerHTML = `<div class="journalHeading"><h1>Nhật ký sức khỏe</h1><a href="#bmi">Tính BMI ↗</a></div>`;
  if (!session) {
    panel.insertAdjacentHTML(
      "beforeend",
      `<section class="sheet trackerIntro">
 <h2>Theo dõi số đo theo ngày</h2>
 <p>Ghi lại cân nặng, huyết áp và nhịp tim. Xem thay đổi cân nặng qua biểu đồ của 30 lần đo gần nhất.</p>
 <div class="trackItems"><span data-icon="activity">Cân nặng</span><span data-icon="heart-pulse">Huyết áp</span><span data-icon="activity">Nhịp tim</span></div>
 <button type="button" id="invite" class="primary">Đăng nhập để mở nhật ký</button>
 <p class="fine">Nhật ký được mã hóa và chỉ lưu trên trình duyệt này.</p></section>`,
    );
    field(panel, "invite").onclick = () => {
      location.hash = "ho-so";
    };
    return;
  }
  panel.insertAdjacentHTML(
    "beforeend",
    `<div class="sheet"><h2>Số đo trong ngày</h2>
<form id="measure" autocomplete="off">
 <label>Ngày đo<input id="measureDay" type="date" min="1900-01-01" required></label> <div class="pair">
 <label>Chiều cao (cm)<input id="height" inputmode="decimal" maxlength="6" placeholder="Ví dụ 165" required></label>
 <label>Cân nặng (kg)<input id="weight" inputmode="decimal" maxlength="6" placeholder="Ví dụ 60" required></label>
 </div>

 <div class="pair"><label>Huyết áp tâm thu<input id="sys" inputmode="numeric" placeholder="mmHg" maxlength="3"></label>
 <label>Huyết áp tâm trương<input id="dia" inputmode="numeric" placeholder="mmHg" maxlength="3"></label></div>
 <label>Nhịp tim (nhịp/phút)<input id="pulse" inputmode="numeric" placeholder="Tùy chọn" maxlength="3"></label>
 <p class="fine">Huyết áp và nhịp tim là tùy chọn. Mỗi ngày lưu một lần đo. <a href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home" target="_blank" rel="noopener noreferrer">Cách đo huyết áp theo AHA ↗</a></p>
 <button class="primary" type="submit">Lưu số đo</button><div role="status"></div>
 </form></div><section class="sheet" id="history" hidden></section>`,
  );
  const height = field(panel, "height"),
    weight = field(panel, "weight"),
    form = field<HTMLFormElement>(panel, "measure");
  height.value = String(
    session.data.entries[0]?.height ?? session.data.height ?? "",
  );
  const day = field(panel, "measureDay"),
    records = field(panel, "history");
  day.value = day.max = localDay();
  records.hidden = false;
  history(records, session);
  handle(form, async () => {
    const h = measurement(height.value, 50, 280),
      w = measurement(weight.value, 10, 700);
    if (!h || !w)
      throw Error("Kiểm tra chiều cao (50–280 cm) và cân nặng (10–700 kg).");
    if (!day.value || day.value > localDay())
      throw Error("Hãy chọn ngày đo hợp lệ.");
    const optional = (id: string) => {
      const text = field(panel, id).value.trim();
      if (!text) return;
      const value = measurement(text, 1, 500, true);
      if (!value)
        throw Error(
          "Huyết áp và nhịp tim cần là số nguyên dương. Kiểm tra lại số đo.",
        );
      return value;
    };
    const systolic = optional("sys"),
      diastolic = optional("dia"),
      pulse = optional("pulse");
    if (
      Boolean(systolic) !== Boolean(diastolic) ||
      (systolic && diastolic && systolic <= diastolic)
    )
      throw Error(
        "Điền cả hai chỉ số huyết áp, tâm thu cao hơn tâm trương, hoặc để trống cả hai.",
      );
    const entry: Entry = {
      height: h,
      weight: w,
      day: day.value,
      systolic,
      diastolic,
      pulse,
    };
    const entries = session.data.entries.filter((e) => e.day !== entry.day);
    if (
      entries.length !== session.data.entries.length &&
      !confirmAction("Thay thế toàn bộ số đo đã lưu ngày này?")
    )
      throw Error("Đã giữ số đo cũ.");
    await session.save({
      ...session.data,
      entries: [entry, ...entries].sort((a, b) => b.day.localeCompare(a.day)),
    });
    history(records, session);
    form.querySelector<HTMLElement>("[role=status]")!.textContent =
      "Đã lưu số đo.";
  });
}
