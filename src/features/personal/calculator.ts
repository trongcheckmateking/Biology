import { field } from "./forms.ts";
import { bmi, measurement } from "./metrics.ts";
export function calculator(panel: HTMLElement) {
  panel.innerHTML = `<div class="sheet">
 <div class="eyebrow">Người từ 20 tuổi</div>
 <h1>Chỉ số khối cơ thể (BMI)</h1>
 <p>Nhập chiều cao và cân nặng để xem kết quả ngay.</p>
 <form id="calculate" autocomplete="off">
 <div class="pair">
 <label>Chiều cao (cm)<input id="bmiHeight" inputmode="decimal" maxlength="6" placeholder="Ví dụ 165" required></label>
 <label>Cân nặng (kg)<input id="bmiWeight" inputmode="decimal" maxlength="6" placeholder="Ví dụ 60" required></label>
 </div>
 <label class="verifyReading"><input id="bmiAdult" type="checkbox"><span>Tôi từ 20 tuổi và không mang thai. Hiện phân loại BMI theo CDC.</span></label>
 <a class="fine" target="_blank" rel="noopener noreferrer" href="https://www.cdc.gov/bmi/child-teen-calculator/bmi-categories.html">BMI theo tuổi và giới cho trẻ 2–19 tuổi ↗</a>
 <div class="result"><output id="bmi" for="bmiHeight bmiWeight"></output>
 <div class="scale" aria-hidden="true"><i hidden></i></div><div class="ticks" aria-hidden="true"><span>18,5</span><span>25</span><span>30</span></div></div>
 <p class="fine">BMI = cân nặng (kg) / chiều cao² (m²). Đây là chỉ số sàng lọc, không chẩn đoán bệnh. Không dùng bảng này cho người mang thai. <a href="https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" target="_blank" rel="noopener noreferrer">Phân loại BMI của CDC ↗</a></p>
<button class="plain" type="reset">Xóa số đo</button></form></div>`;
  const height = field(panel, "bmiHeight"),
    weight = field(panel, "bmiWeight"),
    adult = field(panel, "bmiAdult"),
    form = field<HTMLFormElement>(panel, "calculate");
  function compute() {
    const h = measurement(height.value, 50, 280),
      w = measurement(weight.value, 10, 700);
    const output = field(panel, "bmi"),
      mark = panel.querySelector<HTMLElement>(".scale i")!;
    mark.hidden = true;
    for (const bar of panel.querySelectorAll<HTMLElement>(".scale, .ticks"))
      bar.hidden = !adult.checked;
    if (!h || !w) {
      output.textContent =
        height.value && weight.value
          ? "Kiểm tra đơn vị cm và kg, nhập tối đa 2 chữ số thập phân."
          : "Chờ nhập số đo";
      return;
    }
    const { label, score, display } = bmi(h, w);
    output.textContent = display + " kg/m²";
    if (!adult.checked) return;
    output.append(" · CDC · ", label);
    mark.hidden = false;
    mark.style.left =
      Math.min(99, Math.max(1, ((score - 10) * 100) / 30)) + "%";
  }
  height.oninput = weight.oninput = adult.onchange = compute;
  compute();
  form.onsubmit = (event) => event.preventDefault();
  form.onreset = () => window.setTimeout(compute, 0);
}
