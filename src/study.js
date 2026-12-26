// Study diagrams share the atlas renderer. Keep at most one diagram in memory.
const study = (() => {
  const storageKey = "bioroots.study.v1";
  const done = new Set();
  const count = courses.length * 3;
  let persistent = true,
    topic = 0,
    level = 0,
    lab = null,
    alternate = false,
    selected = 0;
  const vector = new THREE.Vector3();
  const titles = ["Cơ bản", "Cấu tạo", "Nâng cao"];
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored))
      for (const id of stored)
        if (Number.isInteger(id) && id >= 0 && id < count) done.add(id);
  } catch {
    persistent = false;
  }

  function progress() {
    $("count").textContent =
      done.size +
      " / " +
      count +
      " bài đã trả lời đúng" +
      (persistent ? "" : " · phiên này");
    $("progress").querySelector("progress").value = done.size;
    Array.from($("topics").children).forEach((button, i) => {
      const n = [0, 1, 2].filter((j) => done.has(3 * i + j)).length;
      button.classList.toggle("complete", n === 3);
      button.title = n + "/3 bài đã trả lời đúng";
    });
  }
  function mark(id) {
    done.add(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...done]));
    } catch {
      persistent = false;
    }
    progress();
    $("levels").children[level].classList.add("complete");
  }
  let animation = null;
  function stop() {
    cancelAnimationFrame(animation);
    animation = null;
    $("play").textContent = "▶ Mô phỏng";
    $("play").setAttribute("aria-pressed", "false");
  }
  function play() {
    if (animation !== null) return stop();
    const slider = $("amount"),
      cycle = [1, 3, 4].includes(topic);
    const period = topic === 4 ? 5000 : 6500;
    const start = performance.now();
    const initial = Number(slider.value) / 100;
    const offset = cycle
      ? Math.acos(1 - 2 * initial) / (2 * Math.PI)
      : initial === 1
        ? 0
        : initial;
    $("play").textContent = "Ⅱ Tạm dừng";
    $("play").setAttribute("aria-pressed", "true");
    function frame(time) {
      const phase = offset + Math.max(time - start, 0) / period;
      const next = Math.round(
        100 *
          (cycle
            ? (1 - Math.cos(phase * 2 * Math.PI)) / 2
            : Math.min(1, phase)),
      );
      if (Number(slider.value) !== next) {
        slider.value = next;
        adjust();
      }
      if (!cycle && phase >= 1) return stop();
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  function diagramForLevel() {
    const course = courses[topic];
    return alternate
      ? course.alternate
      : (course.diagrams?.[level - 1] ?? course);
  }
  function destroy() {
    stop();
    lab?.dispose();
    lab = null;
    $("pins").replaceChildren();
    body.visible = true;
  }
  function selectPart(i) {
    selected = i;
    $("labelInfo").textContent = diagramForLevel().labels[i];
    for (const id of ["pins", "parts"])
      Array.from($(id).children).forEach((b, j) => {
        b.classList.toggle("active", j === i);
        b.setAttribute("aria-pressed", j === i);
      });
    lab.highlight(i);
    draw();
  }
  function project() {
    if (!lab) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      placed = [];
    lab.anchors.forEach((mesh, i) => {
      lab.anchor(i, vector).project(camera);
      const x = ((vector.x + 1) * w) / 2;
      let y = ((1 - vector.y) * h) / 2;
      for (const point of placed)
        if (Math.hypot(point.x - x, point.y - y) < 29) y = point.y + 31;
      placed.push({ x, y });
      const el = $("pins").children[i];
      el.hidden = x < 11 || x > w - 11 || y < 11 || y > h - 11;
      el.style.transform =
        "translate(" + Math.round(x - 13) + "px," + Math.round(y - 13) + "px)";
    });
  }
  function adjust() {
    $("readout").textContent = lab.adjust(Number($("amount").value) / 100);
    lab.highlight(selected);
    draw();
  }
  function build() {
    destroy();
    body.visible = false;
    const lesson = courses[topic],
      diagram = diagramForLevel();
    lab = createLab(topic, alternate, level);
    pivot.add(lab.root);
    $("diagramName").textContent = diagram.lab ?? lesson.lab;
    $("play").hidden = ![1, 3, 4, 6, 7, 9].includes(topic) && !alternate;
    $("play").onclick = play;
    $("variants").replaceChildren();
    if (topic === 10)
      buttons(
        "variants",
        ["Tử cung & buồng trứng", "Tinh hoàn & đường dẫn"],
        (i) => i === Number(alternate),
        (i) => {
          alternate = i === 1;
          build();
        },
      );
    buttons(
      "parts",
      diagram.parts.map((name, i) => i + 1 + " · " + name),
      () => false,
      selectPart,
    );
    buttons("pins", ["1", "2", "3"], () => false, selectPart);
    diagram.parts.forEach((name, i) => {
      $("pins").children[i].setAttribute("aria-label", name);
      $("pins").children[i].title = name;
    });
    diagram.control.forEach(
      (text, i) => ($("rangeLabels").children[i].textContent = text),
    );
    $("amount").setAttribute("aria-label", diagram.control.join(" → "));
    $("amount").value = [50, 40, 10, 75, 55, 93, 5, 20, 50, 5, 30, 50][topic];
    $("amount").oninput = () => {
      stop();
      adjust();
    };
    selectPart(level);
    adjust();
    home();
  }
  function quiz(step) {
    const { question, answers, why } = step;
    const id = topic * 3 + level;
    $("question").textContent = question;
    $("feedback").textContent = done.has(id)
      ? "Đã trả lời đúng · Có thể làm lại để ôn tập."
      : "";
    const choices = answers.slice();
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[j], choices[i]] = [choices[i], choices[j]];
    }
    buttons(
      "options",
      choices,
      () => false,
      (i) => {
        const correct = choices[i] === answers[0];
        const b = $("options").children[i];
        b.classList.add(correct ? "right" : "wrong");
        b.disabled = true;
        $("feedback").textContent = correct
          ? "Đúng rồi. " + why
          : "Chưa đúng. Hãy đối chiếu với phần thực hành rồi thử lại.";
        if (correct) {
          mark(id);
          for (const btn of $("options").children) btn.disabled = true;
          if (done.size === count)
            $("feedback").textContent +=
              " Bạn đã trả lời đúng cả " + count + " bài.";
        }
      },
    );
  }
  function connect(course) {
    const { target, prompt, explanation } = course.connection;
    const panel = $("connection");
    panel.hidden = level !== 2;
    if (panel.hidden) return;
    $("scenario").textContent = prompt;
    $("solution").textContent = explanation;
    panel.querySelector("details").open = false;
    const button = $("linkedTopic");
    button.textContent = "Đối chiếu với " + topics[target] + " →";
    button.onclick = () => openCourse(target, 2);
  }
  function page() {
    const course = courses[topic],
      step = course.steps[level],
      { heading, paragraphs, task } = step;
    $("courseTitle").textContent = course.title;
    buttons("levels", titles, (i) => level === i, goLevel);
    titles.forEach((_, j) =>
      $("levels").children[j].classList.toggle(
        "complete",
        done.has(3 * topic + j),
      ),
    );
    $("reading").replaceChildren();
    for (const [i, str] of [heading, ...paragraphs].entries()) {
      const node = document.createElement(i ? "p" : "h1");
      node.textContent = str;
      $("reading").append(node);
    }
    $("task").textContent = task;
    $("look").onclick = () =>
      document.querySelector("section").scrollIntoView({ block: "start" });
    quiz(step);
    connect(course);
    $("previous").disabled = !topic && !level;
    $("previous").onclick = () =>
      level ? goLevel(level - 1) : openCourse(topic - 1, 2);
    const last = level === 2 && topic === courses.length - 1;
    $("forward").textContent =
      level < 2 ? "Bài tiếp →" : last ? "Về bài đầu ↺" : "Hệ tiếp theo →";
    $("forward").onclick = () =>
      level < 2 ? goLevel(level + 1) : openCourse((topic + 1) % courses.length);
    $("references").textContent = "Đọc thêm · OpenStax ";
    for (const ref of step.sources) $("references").append(readingLink(ref));
    const related = keys.filter((k) => catalog[k][0] === topic);
    $("atlasLinks").replaceChildren();
    if (related.length) {
      const heading = document.createElement("h3");
      heading.textContent = "Xem trên atlas";
      buttons(
        "atlasLinks",
        related.map((k) => catalog[k][1]),
        () => false,
        (i) => {
          mode = 0;
          choose(related[i], true);
          window.scrollTo(0, 0);
        },
      );
      $("atlasLinks").prepend(heading);
    }
    if (topic === 3) {
      const link = document.createElement("a");
      link.href = "circulation.html";
      link.textContent = "Tim & hồng cầu ↗";
      $("atlasLinks").append(link);
    }
  }
  function goLevel(i) {
    level = i;
    if (courses[topic].diagrams || (alternate && i === 1)) {
      alternate = false;
      build();
    }
    selectPart(i);
    page();
    window.scrollTo(0, 0);
  }
  function openCourse(i, start = 0) {
    topic = i;
    level = start;
    alternate = false;
    mode = 1;
    closeMenu();
    update();
    window.scrollTo(0, 0);
  }
  function enter() {
    build();
    page();
  }
  return {
    openCourse,
    stop,
    enter,
    destroy,
    project,
    progress,
    selectPart,
    get topic() {
      return topic;
    },
    get level() {
      return level;
    },
    get model() {
      return lab?.root;
    },
  };
})();

function readingLink(ref) {
  const link = document.createElement("a");
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "§" + ref;
  link.title = "OpenStax · Anatomy and Physiology 2e";
  link.href =
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/" +
    readings[ref];
  return link;
}
