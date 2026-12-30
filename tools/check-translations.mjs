import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const metadata = new Set([
  "id",
  "topic",
  "source",
  "sources",
  "slug",
  "latin",
  "readings",
  "image",
  "refs",
  "related",
]);

// These Vietnamese strings are the same keys that the offline reader looks up.
// An edit to a paragraph must also update its translations.
export function checkTranslations({
  inside,
  topics,
  courses,
  observations,
  catalog,
  regionNotes,
  curiosities,
  specimens,
  chambers,
  herbs,
  reviews,
  atlasNotes,
  briefs,
}) {
  const source = new Set();
  function collect(data) {
    if (typeof data === "string") {
      if (
        /[a-zA-ZÀ-ỹ]/u.test(data) &&
        !data.startsWith("#") &&
        !data.startsWith("http")
      )
        source.add(data);
    } else if (Array.isArray(data)) data.forEach(collect);
    else if (data)
      for (const [key, v] of Object.entries(data))
        if (!metadata.has(key)) collect(v);
  }
  for (const topic of topics) {
    for (const [name, text] of topic.notes) collect([name, text]);
    for (const [, , text] of topic.exhibit.parts) collect(text);
  }
  collect([
    Object.values(inside).map((item) => item.observation),
    courses,
    observations,
    catalog,
    regionNotes,
    curiosities,
    specimens,
    chambers,
    herbs,
    atlasNotes,
    briefs,
    Object.values(reviews).map((r) => r[0]),
  ]);
  const glossary = {
    "Nang tuyến giáp và chuyển hóa": [
      "Thyroid follicles and metabolism",
      "甲状腺滤泡与代谢",
      "Фолликулы щитовидной железы и обмен веществ",
    ],
    "Cách nhiệt và phản hồi âm": [
      "Thermal insulation and negative feedback",
      "隔热与负反馈",
      "Теплоизоляция и отрицательная обратная связь",
    ],
    "Thu hồi dịch và giám sát": [
      "Fluid return and immune surveillance",
      "组织液回流与免疫监视",
      "Отток тканевой жидкости и иммунный надзор",
    ],
    "Độ thấm": ["Penetrance", "外显率", "Пенетрантность"],
    "Mức độ biểu hiện": ["Expressivity", "表现度", "Экспрессивность"],
    "Công thức máu": ["Complete blood count", "血常规", "Общий анализ крови"],
    "Ức chế đối ứng": [
      "Reciprocal inhibition",
      "交互抑制",
      "Реципрокное торможение",
    ],
    "Thoi cơ tứ đầu đùi": [
      "Quadriceps muscle spindle",
      "股四头肌肌梭",
      "Веретено четырёхглавой мышцы",
    ],
    "Dây III và dây X": [
      "Cranial nerves III and X",
      "第Ⅲ与第Ⅹ对脑神经",
      "III и X пары черепных нервов",
    ],
    "Cơ trơn đường thở": [
      "Airway smooth muscle",
      "气道平滑肌",
      "Гладкие мышцы дыхательных путей",
    ],
    "Eo Ranvier": ["Nodes of Ranvier", "郎飞结", "Перехваты Ранвье"],
    "Đường vận động ly tâm": [
      "Efferent motor pathway",
      "传出运动通路",
      "Эфферентный двигательный путь",
    ],
    "Bản vận động ở cơ": [
      "Motor end plate",
      "运动终板",
      "Двигательная концевая пластинка",
    ],
    "Cúc tận cùng": ["Axon terminals", "轴突末梢", "Окончания аксона"],
    "Mạch đến": [
      "Afferent lymphatic vessel",
      "输入淋巴管",
      "Приносящий лимфатический сосуд",
    ],
  };
  for (const [index, code] of ["en", "zh", "ru"].entries()) {
    const { ui } = read("src/i18n/" + code + ".json");
    const entries = read("src/i18n/reading/" + code + ".json");
    const strings = { ...entries, ...ui };
    for (const key of source)
      assert(strings[key]?.trim(), code + " missing " + key);
    for (const [text, translation] of Object.entries(entries)) {
      assert(source.has(text), code + " stale " + text);
      assert(
        !/[�⁇▁]|<\/?(?:script|iframe|style)\b/iu.test(translation),
        code + " invalid " + text,
      );
      if (text.length > 50)
        assert.notEqual(translation, text, code + " untranslated " + text);
    }
    // Short anatomical terms can have a different meaning in another organ.
    // Test the wording in the actual cutaway rather than a global replacement.
    const terms = [
      [
        courses[7].steps[1].paragraphs[0],
        ["axon initial segment", "轴突起始段", "начальном сегменте аксона"],
      ],
      [
        courses[7].steps[1].paragraphs[1],
        ["saltatory conduction", "跳跃式传导", "сальтаторное проведение"],
      ],
      [
        specimens.synapse.layers[6][2],
        [
          "excitatory postsynaptic potential",
          "兴奋性突触后电位",
          "возбуждающий постсинаптический потенциал",
        ],
      ],

      [
        regionNotes.lung["Thùy trên trái"],
        ["cardiac notch", "心切迹", "сердечная вырезка"],
      ],
      [
        regionNotes.bone["Bàn tay và cổ tay"],
        ["metacarpals", "掌骨", "пястных"],
      ],
      [specimens.Pancreas.layers[2][2], ["acini", "腺泡", "ацинус"]],
      [
        specimens.node.layers[3][2],
        ["Medullary cords", "髓索", "Мозговые тяжи"],
      ],
      [specimens.Jejunum.layers[4][2], ["lacteal", "乳糜管", "млечный сосуд"]],
      [
        specimens.uterus.layers[2][2],
        ["basal layer", "基底层", "Базальный слой"],
      ],
    ];
    for (const [text, expected] of terms) {
      assert(strings[text]?.includes(expected[index]), code + " " + text);
    }
    for (const [key, words] of Object.entries(glossary))
      assert.equal(strings[key], words[index], code + " " + key);
  }
}
