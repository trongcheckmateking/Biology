import { firstTarget, responseTime } from "./autonomic-state.js";

// These are qualitative trends during a response, never patient measurements.
// Follow the front view: eye and heart above intestine and airway.
const targetsInView = [0, 1, 3, 2].map((i) => firstTarget + i);
const trends = {
  sympathetic: ["Giãn ra", "Nhanh hơn", "Mở rộng", "Yếu hơn"],
  baseline: ["Mức nền", "Mức nền", "Mức nền", "Mức nền"],
  parasympathetic: ["Co nhỏ", "Chậm hơn", "Thu hẹp", "Mạnh hơn"],
};
const notes = {
  sympathetic:
    "Đường cam. Adrenaline theo máu đến đường thở. Chọn một cơ quan để xem cơ chế.",
  baseline:
    "Mốc so sánh. Tim vẫn phát nhịp và ruột vẫn co bóp. Hai nhánh có thể hoạt động đồng thời.",
  parasympathetic:
    "Đường xanh. Dây III dẫn tín hiệu tới mắt. Dây X đi tới tim, đường thở và ruột non.",
};

export function autonomicGuide($, seek, select) {
  const lab = $("autonomicLab"),
    stages = $("neuralStages");
  const modes = [...$("autonomicModes").children];
  const targets = [...$("autonomicTargets").children];
  let scenario;
  function render(branch) {
    scenario.branch = branch;
    lab.dataset.branch = branch;
    stages.hidden = branch === "baseline";
    for (const button of modes)
      button.setAttribute("aria-pressed", button.dataset.branch === branch);
    targets.forEach((button, i) => {
      button.lastElementChild.textContent =
        trends[branch][targetsInView[i] - firstTarget];
    });
    $("autonomicNote").textContent = notes[branch];
  }
  for (const button of modes) {
    button.onclick = () => {
      render(button.dataset.branch);
      seek(responseTime);
    };
  }
  targets.forEach((button, i) => {
    button.onclick = () => {
      select(targetsInView[i]);
      $("sectionInfo").scrollIntoView({ block: "nearest" });
    };
  });
  return {
    show(id, options, branch) {
      lab.hidden = id !== "autonomic";
      if (lab.hidden) return;
      scenario = options;
      render(branch ?? scenario.branch);
    },
    sync(index) {
      targets.forEach((button, i) =>
        button.setAttribute("aria-pressed", targetsInView[i] === index),
      );
    },
  };
}
