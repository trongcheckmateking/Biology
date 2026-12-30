import { expect, test } from "vitest";
import { needsUrgentHelp } from "../../src/core/urgent.ts";
import {
  checkUnits,
  localTime,
  sortLatest,
  veryHighPressure,
} from "../../src/features/personal/metrics.ts";

test.each([
  "Tôi bị đau thắt ngực, khó thở và vã mồ hôi",
  "Đột ngột méo miệng, yếu tay và nói khó",
  "huyet ap 190/125 kem dau nguc",
  "Không đau ngực nhưng đang khó thở",
  "Tại sao tôi đột ngột nói khó?",
  "Không thở được",
  "Tôi thở không được",
  "Đột nhiên tôi không nói được",
  "Bố tôi đột ngột yếu chân trái",
  "Tôi đột ngột không nhìn thấy một bên mắt",
  "Tôi đột ngột nhìn mờ",
  "Mẹ tôi bị đột quỵ",
  "mẹ em bị ngất không tỉnh",
  "I suddenly lost vision in one eye",
  "我突然看不见了",
  "я внезапно потерял зрение на один глаз",
  "Vừa hết méo miệng sau năm phút",
  "Đã không còn nói khó",
  "I have chest pain, shortness of breath and a cold sweat",
  "My face is suddenly drooping, my arm is weak and I cannot speak clearly",
  "No chest pain but trouble breathing",
  "我胸痛、呼吸困难，还出冷汗",
  "我突然口角歪斜，手臂无力，说话不清",
  "У меня боль в груди, одышка и холодный пот",
  "У меня внезапно перекосило лицо, ослабла рука и нарушилась речь",
])("prioritizes immediate help for %s", (q) =>
  expect(needsUrgentHelp(q)).toBe(true),
);

test.each([
  "Vì sao van tim mở?",
  "Không đau ngực",
  "Đột quỵ là gì?",
  "mất ngủ",
  "what is a stroke?",
  "инсульт",
  "Tỏi và thuốc chống đông",
  "Tìm hiểu cơ chế đau ngực",
  "Tiền sử khó thở",
  "What causes chest pain?",
  "No chest pain",
  "没有胸痛",
  "Что такое одышка?",
])("keeps ordinary library searches for %s", (q) =>
  expect(needsUrgentHelp(q)).toBe(false),
);

test("urgent pressure is separate from data confirmation", () => {
  expect(veryHighPressure(180, 90)).toBe(true);
  expect(veryHighPressure(161, 120)).toBe(true);
  expect(veryHighPressure(192, 124)).toBe(true);
  expect(veryHighPressure(179, 119)).toBe(false);
  expect(veryHighPressure()).toBe(false);
  expect(checkUnits(2, 1, 500)).toBe(true);
  expect(checkUnits(192, 124, 116)).toBe(false);
});
test("old untimed and same minute records are preserved", () => {
  expect(localTime(new Date(2026, 1, 2, 6, 8))).toBe("06:08");
  const day = "2025-10-17";
  const readings = [
    { day },
    { day, time: "12:10", pulse: 69 },
    { day, time: "12:10", pulse: 70 },
    { day, time: "12:15" },
    { day: "2025-10-16", time: "18:00" },
  ];
  expect([...readings].sort(sortLatest)).toEqual([
    readings[3],
    readings[1],
    readings[2],
    readings[0],
    readings[4],
  ]);
});
