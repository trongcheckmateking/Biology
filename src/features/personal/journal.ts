import { history } from "./history.ts";
import { field, handle } from "./forms.ts";
import { bmi, localDay, measurement, type Entry } from "./metrics.ts";
import type { Session } from "./vault.ts";
export function journal(panel: HTMLElement, session?: Session) {
  panel.innerHTML = `<div class="sheet">
 <div class="eyebrow">Người từ 20 tuổi</div>
 <h2>Chỉ số khối cơ thể (BMI)</h2>
 <p>Nhập chiều cao và cân nặng để xem kết quả ngay.</p>
 <form id="measure" autocomplete="off">
 <div class="pair">
 <label>Chiều cao (cm)<input id="height" inputmode="decimal" maxlength="6" placeholder="Ví dụ 165" required></label>
 <label>Cân nặng (kg)<input id="weight" inputmode="decimal" maxlength="6" placeholder="Ví dụ 60" required></label>
 </div>
 <div class="result"><output id="bmi" for="height weight"></output>
 <div class="scale" aria-hidden="true"><i hidden></i></div><div class="ticks" aria-hidden="true"><span>18,5</span><span>25</span><span>30</span></div></div>
 <p class="fine">BMI = cân nặng (kg) / chiều cao² (m²). Đây là chỉ số sàng lọc, không chẩn đoán bệnh. Không dùng bảng này cho người mang thai. <a href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank" rel="noopener noreferrer">Phân loại BMI của CDC ↗</a></p>
 ${
   session
     ? `<h2>Số đo trong ngày</h2>
 <label>Ngày đo<input id="measureDay" type="date" min="1900-01-01" required></label>
 <div class="pair"><label>Huyết áp tâm thu<input id="sys" inputmode="numeric" placeholder="mmHg" maxlength="3"></label>
 <label>Huyết áp tâm trương<input id="dia" inputmode="numeric" placeholder="mmHg" maxlength="3"></label></div>
 <label>Nhịp tim (nhịp/phút)<input id="pulse" inputmode="numeric" placeholder="Tùy chọn" maxlength="3"></label>
 <p class="fine">Huyết áp và nhịp tim là tùy chọn. Mỗi ngày lưu một lần đo. <a href="https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/monitoring-your-blood-pressure-at-home" target="_blank" rel="noopener noreferrer">Cách đo huyết áp theo AHA ↗</a></p>
 <button class="primary" type="submit">Lưu số đo</button><div role="status"></div>`
     : '<button class="primary" id="invite" type="button">Đăng nhập để lưu nhật ký</button><p class="fine">Bạn có thể tính BMI mà không cần tài khoản. Số đo chỉ được lưu khi bạn chọn Lưu số đo.</p>'
 }
 </form></div><section class="sheet" id="history" hidden></section>`;
  const height = field(panel, "height"),
    weight = field(panel, "weight"),
    form = field<HTMLFormElement>(panel, "measure");
  function compute() {
    const h = measurement(height.value, 50, 280),
      w = measurement(weight.value, 10, 700);
    const output = field(panel, "bmi"),
      mark = panel.querySelector<HTMLElement>(".scale i")!;
    mark.hidden = true;
    if (!h || !w) {
      output.textContent =
        height.value && weight.value
          ? "Kiểm tra đơn vị cm và kg, nhập tối đa 2 chữ số thập phân."
          : "Chờ nhập số đo";
      return;
    }
    const { label, score, display } = bmi(h, w);
    output.textContent = display + " kg/m² · " + label;
    mark.hidden = false;
    mark.style.left =
      Math.min(99, Math.max(1, ((score - 10) * 100) / 30)) + "%";
    return { height: h, weight: w };
  }
  height.oninput = weight.oninput = compute;
  compute();
  if (!session) {
    form.onsubmit = (e) => e.preventDefault();
    field(panel, "invite").onclick = () => {
      location.hash = "ho-so";
      requestAnimationFrame(() =>
        document.querySelector<HTMLInputElement>("#email,#username")?.focus(),
      );
    };
    return;
  }
  const day = field(panel, "measureDay"),
    records = field(panel, "history");
  day.value = day.max = localDay();
  records.hidden = false;
  history(records, session);
  handle(form, async () => {
    const result = compute();
    if (!result)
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
      ...result,
      day: day.value,
      systolic,
      diastolic,
      pulse,
    };
    const entries = session.data.entries.filter((e) => e.day !== entry.day);
    if (
      entries.length !== session.data.entries.length &&
      !confirm("Thay thế toàn bộ số đo đã lưu ngày này?")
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
