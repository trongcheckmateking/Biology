import { atlas } from "./atlas.js";
import { attachGestures, offsetAtPointer } from "./gestures.js";
import { tissue } from "./tissue.js";
import { createPlayback, redCellGeometry } from "./physiology.js";
import { lightScene } from "./ui.js";
import * as THREE from "three";
const legend = document.getElementById("legend"),
  info = document.getElementById("info"),
  heart = document.getElementById("heart"),
  cell = document.getElementById("cell"),
  reset = document.getElementById("reset"),
  save = document.getElementById("save"),
  notes = document.getElementById("notes");

const T = THREE,
  c = document.querySelector("canvas"),
  r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true }),
  s = new T.Scene(),
  cam = new T.PerspectiveCamera(36, 1, 0.1, 100),
  g = new T.Group();
s.add(g);
lightScene(s);
let heartMesh,
  redCell,
  mode,
  i,
  zoom = 10;
function frame(area) {
  const box = area?.box ?? heartMesh.geometry.boundingBox;
  const size = box.getSize(new T.Vector3());
  const scale = 4.75 / Math.max(size.x, size.y, size.z);
  heartMesh.scale.setScalar(scale);
  box.getCenter(heartMesh.position).multiplyScalar(-scale);
  heartMesh.geometry.setDrawRange(area?.start ?? 0, area?.count ?? Infinity);
}
function draw() {
  cam.position.z = zoom * Math.max(1, 0.94 / cam.aspect);
  r.render(s, cam);
}
const motion = createPlayback(document.getElementById("cycle"), draw);
function home() {
  zoom = 10;
  g.position.set(0, 0, 0);
  g.rotation.set(mode ? 0.38 : 0, 0, 0);
  draw();
}
new ResizeObserver(() => {
  cam.aspect = c.clientWidth / c.clientHeight;
  cam.updateProjectionMatrix();
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.setSize(c.clientWidth, c.clientHeight, false);
  draw();
}).observe(c);
const data = [
  [
    "Tâm nhĩ phải",
    "Máu nghèo oxy từ cơ thể theo các tĩnh mạch chủ về đây.",
    "Qua van ba lá → tâm thất phải",
  ],
  [
    "Tâm thất phải",
    "Buồng này bơm máu qua van động mạch phổi đến phổi. Tại phổi, máu nhận oxy và thải CO₂.",
    "Phổi → tĩnh mạch phổi → tâm nhĩ trái",
  ],
  [
    "Tâm nhĩ trái",
    "Các tĩnh mạch phổi đưa máu giàu oxy từ phổi về buồng này.",
    "Qua van hai lá → tâm thất trái",
  ],
  [
    "Tâm thất trái",
    "Thành cơ dày giúp tạo áp lực để đẩy máu qua van động mạch chủ đi nuôi cơ thể.",
    "Cơ thể → tĩnh mạch chủ → tâm nhĩ phải",
  ],
];
info.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset;
  if ("lesson" in action) lesson(Number(action.lesson));
  else if ("answer" in action) answer(Number(action.answer));
  else if ("review" in action) lesson(i);
  else if ("quiz" in action || action.next === "quiz") quiz();
  else if (action.next === "lesson") lesson(i + 1);
});
function lesson(n, orient = true) {
  i = n;
  if (!mode) {
    const chamber = heartMesh.userData.sections.find(
      (a) => a.name === data[n][0],
    );
    heartMesh.material.userData.partIndex.value = chamber.index;
    frame();
    if (orient) {
      g.position.set(0, 0, 0);
      g.rotation.set(0, [0.35, 0, Math.PI, -0.68][n], 0);
      zoom = 10;
    }
    legend.textContent =
      "Vàng · " + chamber.name + "　 ·　Chạm để chọn buồng tim";
  }
  draw();
  info.innerHTML = mode
    ? "<small>VI THỂ / 02</small><h2>Hồng cầu</h2><p>Hồng cầu trưởng thành ở người có dạng đĩa lõm hai mặt. Hemoglobin bên trong tế bào gắn oxy ở phổi và giải phóng oxy tại mô.</p><aside>Kéo theo chiều dọc để nhìn cạnh đĩa. So sánh độ dày ở tâm và vành ngoài.</aside><button data-quiz>Tự kiểm tra →</button>"
    : "<small>BUỒNG TIM　0" +
      (i + 1) +
      " / 04</small><h2>" +
      data[i][0] +
      "</h2><p>" +
      data[i][1] +
      "</p><aside><strong>ĐƯỜNG ĐI TIẾP THEO</strong><br>" +
      data[i][2] +
      "</aside><nav>" +
      data
        .map(
          (d, j) =>
            '<button class="' +
            (j === i ? "on" : "") +
            '" data-lesson="' +
            j +
            '">' +
            d[0] +
            "</button>",
        )
        .join("") +
      '</nav><p>Nhĩ trái nằm phía sau nên góc nhìn sẽ đổi khi chuyển buồng. Màu đánh dấu vùng đang học. Mẫu chỉ có một phần lá van và mạch lớn.</p><button id="chamber" aria-pressed="false">Tách buồng</button> <button class=on data-next="' +
      (i === 3 ? "quiz" : "lesson") +
      '">' +
      (i === 3 ? "Tự kiểm tra" : "Bước tiếp") +
      " →</button>";
  if (!mode) {
    const toggle = document.getElementById("chamber");
    toggle.onclick = () => {
      const split = toggle.getAttribute("aria-pressed") === "false";
      toggle.setAttribute("aria-pressed", split);
      toggle.textContent = split ? "Ghép lại" : "Tách buồng";
      const params = heartMesh.material.userData;
      const area = heartMesh.userData.sections.find(
        (a) => a.name === data[i][0],
      );
      params.partIndex.value = split ? -1 : area.index;
      g.position.set(0, 0, 0);
      frame(split ? area : null);
      legend.textContent = split
        ? "Đã tách · " + area.name
        : "Vàng · " + area.name;
      zoom = 10;
      draw();
    };
  }
}
function quiz() {
  info.innerHTML =
    "<small>TỰ KIỂM TRA</small><h2>" +
    (mode ? "Phần nào của hồng cầu mỏng hơn?" : "Buồng nào bơm máu đến phổi?") +
    "</h2>" +
    (mode ? ["Vành ngoài", "Vùng tâm"] : data.map((d) => d[0]))
      .map((d, j) => '<button data-answer="' + j + '">' + d + "</button> ")
      .join("") +
    "<p id=result></p><button data-review>← Xem lại</button>";
}
function answer(j) {
  document.getElementById("result").textContent =
    j === 1
      ? mode
        ? "Đúng! Hai mặt lõm khiến vùng tâm mỏng hơn vành."
        : "Đúng! Tâm thất phải bơm máu vào động mạch phổi."
      : "Thử lại nhé. " +
        (mode
          ? "Quan sát chỗ lõm ở giữa."
          : "Hãy tìm tâm thất chứa máu nghèo oxy.");
}
function start(m) {
  mode = m;
  motion.show(m ? null : heartMesh);
  heart.className = m ? "" : "on";
  cell.className = m ? "on" : "";
  g.clear();
  if (!m) {
    g.add(heartMesh);
  } else {
    if (!redCell) {
      redCell = new T.Mesh(
        redCellGeometry(),
        tissue.coat(
          new T.MeshStandardMaterial({
            color: 0xb42236,
            roughness: 0.37,
            side: T.DoubleSide,
          }),
          "blood",
          0.016,
        ),
      );
    }
    g.add(redCell);
    legend.textContent = "Hồng cầu người · Minh họa phóng đại";
  }
  home();
  lesson(0);
}
heart.onclick = () => start(0);
cell.onclick = () => start(1);
reset.onclick = home;
attachGestures(c, {
  reset: home,
  rotate(x, y) {
    g.rotation.y += x * 0.01;
    g.rotation.x += y * 0.01;
    draw();
  },
  transform(factor, dx, dy, x, y) {
    const old = zoom;
    zoom = Math.min(22, Math.max(3.8, zoom / factor));
    const units =
      (2 *
        zoom *
        Math.max(1, 0.94 / cam.aspect) *
        Math.tan((cam.fov * Math.PI) / 360)) /
      c.clientHeight;
    offsetAtPointer(c, g.position, units, old / zoom, dx, dy, x, y);
    draw();
  },
  tap(e, twice) {
    let b = c.getBoundingClientRect(),
      q = new T.Raycaster();
    q.setFromCamera(
      {
        x: (2 * (e.clientX - b.left)) / b.width - 1,
        y: 1 - (2 * (e.clientY - b.top)) / b.height,
      },
      cam,
    );
    if (mode || !heartMesh) {
      if (twice) home();
      return;
    }
    const hit = q.intersectObject(heartMesh)[0];
    if (!hit) {
      if (twice) home();
      return;
    }
    const region = atlas.regionAt(hit);
    const index = data.findIndex((d) => d[0] === region.name);
    if (index >= 0 && index !== i) lesson(index, false);
    else if (index < 0)
      legend.textContent =
        "Đã chạm · " + region.name + "　 ·　Vàng · " + data[i][0];
    if (twice && index >= 0) document.getElementById("chamber")?.click();
  },
});
save.onclick = () => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([notes.value], { type: "text/plain" }));
  a.download = "BioRoots.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
atlas
  .mesh("heart")
  .then((m) => {
    heartMesh = m;
    heart.disabled = cell.disabled = false;
    start(0);
  })
  .catch((e) => {
    cell.disabled = false;
    legend.textContent =
      "Không tải được dữ liệu tim. Hãy kiểm tra thư mục src/geometry và tải lại.";
    console.error(e);
  });

document.addEventListener("bioroots-hide", () =>
  document.querySelector('.run[aria-pressed="true"]')?.click(),
);

if (import.meta.env.MODE === "test")
  Object.defineProperties((window.__test ??= {}), {
    heartMesh: { get: () => heartMesh },
    data: { get: () => data },
  });
