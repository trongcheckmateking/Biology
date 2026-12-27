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
    icon($("play"), "play", "Mô phỏng");
    $("play").setAttribute("aria-pressed", "false");
  }
  let clock = 0;
  function play() {
    if (animation !== null) return stop();
    const cycle = [1, 3, 4].includes(topic);
    const period =
      topic === 4 ? 5000 : topic === 10 && !alternate ? 12000 : 6500;
    let last = performance.now();
    if (clock >= 1) clock = 0;
    icon($("play"), "pause", "Tạm dừng");
    $("play").setAttribute("aria-pressed", "true");
    function frame(time) {
      const elapsed = time - last;
      if (elapsed >= 1000 / 36) {
        last = time;
        clock += elapsed / period;
        if (lab.animate) {
          clock %= 1;
          const label = lab.animate(clock);
          if ($("readout").textContent !== label)
            $("readout").textContent = label;
          draw();
        } else {
          clock = cycle ? clock % 1 : Math.min(1, clock);
          const value =
            topic === 4
              ? physiology.breath(clock)
              : cycle
                ? (1 - Math.cos(2 * Math.PI * clock)) / 2
                : clock;
          $("amount").value = Math.round(value * 100);
          adjust(elapsed);
          if (!cycle && clock === 1) return stop();
        }
      }
      animation = requestAnimationFrame(frame);
    }
    animation = requestAnimationFrame(frame);
  }
  function syncClock() {
    const t = Number($("amount").value) / 100;
    if (lab.animate) return;
    if (topic === 4) {
      // Invert the inhalation curve so that playback resumes at the chosen lung volume.
      let a = 0,
        b = 0.4;
      for (let i = 0; i < 14; i++) {
        const middle = (a + b) * 0.5;
        if (physiology.breath(middle) < t) a = middle;
        else b = middle;
      }
      clock = (a + b) / 2;
    } else
      clock = [1, 3].includes(topic) ? Math.acos(1 - 2 * t) / (2 * Math.PI) : t;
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
  let isolatedPart = null;
  function showPart(i) {
    isolatedPart = i;
    lab.isolate(i);
    icon(
      $("partFocus"),
      i === null ? "focus" : "layers",
      i === null ? "Tách phần đã chọn" : "Ghép lại",
    );
    $("partFocus").setAttribute("aria-pressed", i !== null);
    draw();
  }
  function togglePart(i) {
    showPart(isolatedPart === i ? null : i);
  }
  document.getElementById("partFocus").onclick = () => togglePart(selected);
  function selectPart(i) {
    if (isolatedPart !== null && isolatedPart !== i) showPart(null);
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
      el.hidden =
        (isolatedPart !== null && i !== isolatedPart) ||
        x < 11 ||
        x > w - 11 ||
        y < 11 ||
        y > h - 11;
      el.style.transform =
        "translate(" + Math.round(x - 13) + "px," + Math.round(y - 13) + "px)";
    });
  }
  function adjust(dt = 0) {
    const label = lab.adjust(Number($("amount").value) / 100, dt);
    if ($("readout").textContent !== label) $("readout").textContent = label;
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
    showPart(null);
    $("diagramName").textContent = diagram.lab ?? lesson.lab;
    $("play").hidden = topic === 11 && level > 0;
    clock = 0;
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
    syncClock();
    lab.animate?.(0);
    $("amount").oninput = () => {
      stop();
      syncClock();
      adjust();
    };
    selectPart(level);
    adjust();
    const observation = $("observation");
    observation.open = false;
    observation.hidden = $("play").hidden;
    observation.querySelector("p").textContent = alternate
      ? "Mốc sáng chỉ đường từ mào tinh tới ống dẫn tinh. Đây là đường đi được rút gọn, không phải vận tốc bơi của một tinh trùng."
      : observations[topic];
    home();
  }
  function quiz(step) {
    const { question, answers, why } = step;
    const id = topic * 3 + level;
    $("question").textContent = question;
    $("feedback").textContent = done.has(id)
      ? "Đã trả lời đúng · Có thể làm lại để ôn tập."
      : "";
    const choices = shuffled(answers);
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
    $("readingSources").replaceChildren();
    if (topic !== 11 || level === 0)
      $("readingSources").append(
        sourcePanel(sheets.forTopic(topic, alternate)),
      );
    const related = keys.filter((k) => catalog[k][0] === topic);
    $("courseSheet").hidden = !sheets.forTopic(topic);
    $("courseSheet").onclick = () =>
      sheets.open(sheets.forTopic(topic, alternate));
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
      icon(link, "arrow-up-right", "Tim & hồng cầu", true);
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
    togglePart,
    // The breathing and hormonal feedback diagrams reuse atlas geometry.
    get requiredMeshes() {
      if (topic === 4) return ["Trachea", "bronchi", "lung", "diaphragm"];
      if (topic === 8) return ["brain", "pituitary", "Thyroid gland"];
      return [];
    },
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
