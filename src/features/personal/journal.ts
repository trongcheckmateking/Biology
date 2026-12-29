import { confirmAction } from "../../core/language.ts";
import { history } from "./history.ts";
import { field, handle } from "./forms.ts";
import { callHelp } from "../../core/urgent.ts";
import {
  localDay,
  localTime,
  sortLatest,
  veryHighPressure,
  checkUnits,
  measurement,
  type Entry,
} from "./metrics.ts";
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
 <div class="pair">
 <label>Ngày đo<input id="measureDay" type="date" min="1900-01-01" required></label>
 <label>Giờ đo<input id="measureTime" type="time" required></label></div>
 <p class="fine">Mỗi lần lưu tạo một bản ghi riêng. Bạn có thể chỉ ghi huyết áp hoặc nhịp tim.</p>
 <div class="pair">
 <label>Chiều cao (cm)<input id="height" inputmode="decimal" maxlength="6" placeholder="Ví dụ 165"></label>
 <label>Cân nặng (kg)<input id="weight" inputmode="decimal" maxlength="6" placeholder="Ví dụ 60"></label></div>
 <div class="pair">
 <label><span>Huyết áp tâm thu</span> (mmHg)<input id="sys" inputmode="numeric" maxlength="3"></label>
 <label><span>Huyết áp tâm trương</span> (mmHg)<input id="dia" inputmode="numeric" maxlength="3"></label></div>
 <label>Nhịp tim (nhịp/phút)<input id="pulse" inputmode="numeric" placeholder="Tùy chọn" maxlength="3"></label>
 <div class="medicalNotice urgent" id="pressureAlert" role="alert" hidden>
 <strong>Huyết áp rất cao</strong>
 <p>Nếu đang đau ngực, khó thở, đột ngột tê yếu, nhìn mờ hoặc nói khó, hãy gọi cấp cứu ngay. Đừng chờ đo lại.</p>
 <div class="callHelp">${callHelp}</div>
 <p>Người lớn không mang thai, không có triệu chứng mới đáng lo nên ngồi nghỉ, đợi ít nhất một phút rồi đo lại. Nếu vẫn rất cao, liên hệ nhân viên y tế ngay. Không tự đổi thuốc.</p>
 <div class="helpSources"><a href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure/" target="_blank" rel="noopener noreferrer">AHA · Huyết áp rất cao</a></div>
 </div>
 <label class="verifyReading" hidden><input id="verifyEntry" type="checkbox"><span>Số đo có thể bị nhập nhầm. Tôi đã kiểm tra lại số và đơn vị.</span></label>
 <p class="fine">Nhật ký chỉ ghi số đo. Không có cảnh báo không có nghĩa là an toàn. Trẻ em, người đang mang thai hoặc sau sinh cần hướng dẫn riêng.</p>
 <a class="fine" href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home" target="_blank" rel="noopener noreferrer">Cách đo huyết áp theo AHA ↗</a>
 <button class="primary" type="submit">Lưu số đo</button><button type="reset" class="plain">Lần đo mới</button><div role="status"></div>
 </form></div><section class="sheet" id="history" hidden></section>`,
  );
  const height = field(panel, "height"),
    weight = field(panel, "weight"),
    form = field<HTMLFormElement>(panel, "measure");
  height.value = String(
    session.data.entries.find((e) => e.height)?.height ??
      session.data.height ??
      "",
  );
  const day = field(panel, "measureDay"),
    records = field(panel, "history");
  const time = field(panel, "measureTime");
  const setNow = () => {
    day.defaultValue = day.max = localDay();
    time.defaultValue = localTime();
  };
  setNow();
  const verify = field(panel, "verifyEntry");
  const alertBox = field<HTMLElement>(panel, "pressureAlert");
  const status = form.querySelector<HTMLElement>("[role=status]")!;
  const updateAdvice = () => {
    const [sys, dia, pulse] = ["sys", "dia", "pulse"].map((id) =>
      measurement(field(panel, id).value, 1, 999, true),
    );
    alertBox.hidden = !veryHighPressure(sys, dia);
    verify.checked = false;
    verify.required = checkUnits(sys, dia, pulse);
    verify.parentElement!.hidden = !verify.required;
  };
  form.oninput = (e) => {
    status.textContent = "";
    if (["sys", "dia", "pulse"].includes((e.target as HTMLElement).id))
      updateAdvice();
  };
  // The browser restores defaultValue after dispatching reset.
  form.onreset = () => {
    setNow();
    alertBox.hidden = verify.parentElement!.hidden = true;
    verify.required = false;
    status.textContent = "";
  };
  records.hidden = false;
  history(records, session);
  handle(form, async () => {
    const h = measurement(height.value, 50, 280),
      w = measurement(weight.value, 10, 700);
    if ((height.value.trim() && !h) || (weight.value.trim() && !w))
      throw Error("Kiểm tra chiều cao (50–280 cm) và cân nặng (10–700 kg).");
    if (!day.value || !time.value || day.value > localDay())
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
    if (!w && !systolic && !pulse)
      throw Error("Nhập cân nặng, huyết áp hoặc nhịp tim để lưu.");
    if (checkUnits(systolic, diastolic, pulse) && !verify.checked)
      throw Error("Kiểm tra lại số đo và đơn vị.");
    const entry: Entry = {
      time: time.value,
      height: h,
      weight: w,
      day: day.value,
      systolic,
      diastolic,
      pulse,
    };
    const entries = session.data.entries;
    if (
      entries.some((e) => e.day === entry.day && e.time === entry.time) &&
      !confirmAction("Đã có số đo vào phút này. Lưu thêm một lần đo riêng?")
    )
      throw Error("Đã giữ số đo cũ.");
    await session.save({
      ...session.data,
      entries: [entry, ...entries].sort(sortLatest),
    });
    history(records, session);
    status.textContent = veryHighPressure(systolic, diastolic)
      ? "Đã lưu. Hãy xem hướng dẫn về huyết áp rất cao."
      : "Đã lưu số đo.";
    if (!alertBox.hidden) alertBox.scrollIntoView({ block: "nearest" });
  });
}
