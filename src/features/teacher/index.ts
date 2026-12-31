import lessons from "../../../content/courses/lessons.json";
const levels = ["Cơ bản", "Cấu tạo", "Nâng cao"];
function field<T extends HTMLElement>(id: string) {
  const el = document.getElementById(id);
  if (!el) throw Error("Missing field " + id);
  return el as T;
}
export function mountTeacher() {
  const course = field<HTMLSelectElement>("course"),
    level = field<HTMLSelectElement>("level");
  const link = field<HTMLInputElement>("share"),
    open = field<HTMLAnchorElement>("openLesson"),
    feedback = field("feedback");
  const base =
    import.meta.env.MODE === "portable"
      ? "https://trongcheckmateking.github.io/Biology/"
      : document.baseURI;
  function view() {
    const i = course.selectedIndex,
      j = level.selectedIndex,
      c = lessons.courses[i],
      step = c.steps[j];
    const path = "atlas.html?part=" + i + "&view=" + j;
    open.href = path;
    link.value = new URL(path, base).href;
    field("lessonAddress").textContent = link.value;
    feedback.textContent = "";
    field("meta").replaceChildren("Bài ", String(j + 1), " · ", levels[j]);
    for (const key of ["heading", "task", "question"] as const)
      field(key).textContent = step[key];
    field("options").replaceChildren(
      ...[...step.answers]
        .sort((a, b) => a.localeCompare(b, "vi"))
        .map((a) => {
          const li = document.createElement("li");
          li.textContent = a;
          return li;
        }),
    );
    field<HTMLDetailsElement>("key").open = false;
    field("answer").replaceChildren(step.answers[0], ". ", step.why);
  }
  function change() {
    const c = lessons.courses[course.selectedIndex];
    level.replaceChildren(
      ...c.steps.map(
        (s, i) => new Option(levels[i] + " · " + s.heading, String(i)),
      ),
    );
    view();
  }
  course.replaceChildren(
    ...lessons.courses.map((c, i) => new Option(c.title, String(i))),
  );
  course.onchange = change;
  level.onchange = view;
  change();
  field("printLesson").onclick = () => window.print();
  field("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(link.value);
      feedback.textContent = "Đã sao chép liên kết.";
    } catch {
      link.select();
      feedback.textContent =
        "Đã chọn liên kết. Dùng lệnh Sao chép trên thiết bị để lưu.";
    }
  };
}
