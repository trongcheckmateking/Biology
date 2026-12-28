import { keys, readLocal, saveLocal } from "../../core/storage.ts";
import content1 from "../../../content/atlas/catalog.json";
import content2 from "../../../content/courses/lessons.json";
import { sourcePanel } from "../../ui/sources.js";
import { readingLink } from "../../ui/reading.js";
const { topics, catalog } = content1;
import { icon } from "../../ui/icons.js";
const { courses } = content2;
export function createLessonPanel(ctx, goLevel, openCourse) {
  const storageKey = keys.study;
  const done = new Set();
  const count = courses.length * 3;
  let persistent = true;
  const titles = ["Cơ bản", "Cấu tạo", "Nâng cao"];
  try {
    const stored = readLocal(storageKey);
    if (Array.isArray(stored))
      for (const id of stored)
        if (Number.isInteger(id) && id >= 0 && id < count) done.add(id);
  } catch {
    persistent = false;
  }

  function progress() {
    ctx
      .$("count")
      .replaceChildren(
        done.size + " / " + count,
        " bài đã trả lời đúng",
        persistent ? "" : " · phiên này",
      );
    ctx.$("progress").querySelector("progress").value = done.size;
    Array.from(ctx.$("topics").children).forEach((button, i) => {
      const n = [0, 1, 2].filter((j) => done.has(3 * i + j)).length;
      button.classList.toggle("complete", n === 3);
      button.title = n + "/3 bài đã trả lời đúng";
    });
  }
  function mark(id, level) {
    done.add(id);
    try {
      saveLocal(storageKey, [...done]);
    } catch {
      persistent = false;
    }
    progress();
    ctx.$("levels").children[level].classList.add("complete");
  }
  function quiz(step, topic, level) {
    const { question, answers, why } = step;
    const id = topic * 3 + level;
    ctx.$("question").textContent = question;
    ctx.$("feedback").textContent = done.has(id)
      ? "Đã trả lời đúng · Có thể làm lại để ôn tập."
      : "";
    const choices = ctx.shuffled(answers);
    ctx.buttons(
      "options",
      choices,
      () => false,
      (i) => {
        const correct = choices[i] === answers[0];
        const b = ctx.$("options").children[i];
        b.classList.add(correct ? "right" : "wrong");
        b.disabled = true;
        const feedback = ctx.$("feedback");
        if (!correct) {
          feedback.textContent =
            "Chưa đúng. Hãy đối chiếu với phần thực hành rồi thử lại.";
          return;
        }
        feedback.replaceChildren("Đúng rồi. ", why);
        mark(id, level);
        for (const btn of ctx.$("options").children) btn.disabled = true;
        if (done.size === count)
          feedback.append(" Bạn đã trả lời đúng cả ", String(count), " bài.");
      },
    );
  }
  function connect(course, level) {
    const { target, prompt, explanation } = course.connection;
    const panel = ctx.$("connection");
    panel.hidden = level !== 2;
    if (panel.hidden) return;
    ctx.$("scenario").textContent = prompt;
    ctx.$("solution").textContent = explanation;
    panel.querySelector("details").open = false;
    const button = ctx.$("linkedTopic");
    button.replaceChildren("Đối chiếu với ", topics[target], " →");
    button.onclick = () => openCourse(target, 2);
  }
  function showSheet(topic, level, alternate) {
    ctx.$("courseSheet").hidden = !ctx.sheets.forTopic(topic);
    ctx.$("courseSheet").onclick = () =>
      ctx.sheets.open(ctx.sheets.forTopic(topic, alternate));
    ctx.$("readingSources").replaceChildren();
    if (topic !== 11 || level === 0)
      ctx
        .$("readingSources")
        .append(sourcePanel(ctx.sheets.forTopic(topic, alternate)));
  }
  function page(topic, level, alternate) {
    const course = courses[topic],
      step = course.steps[level],
      { heading, paragraphs, task } = step;
    ctx.$("courseTitle").textContent = course.title;
    ctx.buttons("levels", titles, (i) => level === i, goLevel);
    titles.forEach((_, j) =>
      ctx
        .$("levels")
        .children[j].classList.toggle("complete", done.has(3 * topic + j)),
    );
    ctx.$("reading").replaceChildren();
    for (const [i, str] of [heading, ...paragraphs].entries()) {
      const node = document.createElement(i ? "p" : "h1");
      node.textContent = str;
      ctx.$("reading").append(node);
    }
    ctx.$("task").textContent = task;
    ctx.$("look").onclick = () =>
      document.querySelector("section").scrollIntoView({ block: "start" });
    quiz(step, topic, level);
    connect(course, level);
    ctx.$("previous").disabled = !topic && !level;
    ctx.$("previous").onclick = () =>
      level ? goLevel(level - 1) : openCourse(topic - 1, 2);
    const last = level === 2 && topic === courses.length - 1;
    ctx.$("forward").textContent =
      level < 2 ? "Bài tiếp →" : last ? "Về bài đầu ↺" : "Hệ tiếp theo →";
    ctx.$("forward").onclick = () =>
      level < 2 ? goLevel(level + 1) : openCourse((topic + 1) % courses.length);
    ctx.$("references").textContent = "Đọc thêm · OpenStax ";
    for (const ref of step.sources)
      ctx.$("references").append(readingLink(ref));
    showSheet(topic, level, alternate);
    const related = ctx.keys.filter((k) => catalog[k][0] === topic);
    ctx.$("atlasLinks").replaceChildren();
    if (related.length) {
      const heading = document.createElement("h3");
      heading.textContent = "Xem trên atlas";
      ctx.buttons(
        "atlasLinks",
        related.map((k) => catalog[k][1]),
        () => false,
        (i) => {
          ctx.mode = 0;
          ctx.choose(related[i], true);
          window.scrollTo(0, 0);
        },
      );
      ctx.$("atlasLinks").prepend(heading);
    }
    if (topic === 3) {
      const link = document.createElement("a");
      link.href = "circulation.html";
      icon(link, "arrow-up-right", "Tim & hồng cầu", true);
      ctx.$("atlasLinks").append(link);
    }
  }
  return { progress, page, showSheet };
}
