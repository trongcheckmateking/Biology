import { test, expect } from "vitest";
import { answerFor } from "../../src/features/encyclopedia/answers.js";
import { curiosities } from "../../content/atlas/discovery.json";
test("answers retain a valid reference and correct model", () => {
  for (const [organ, [question]] of Object.entries(curiosities)) {
    const answer = answerFor(question);
    expect(answer?.url, question).toBe(
      "atlas.html?organ=" + encodeURIComponent(organ),
    );
    expect(answer?.refs[0][1]).toMatch(/pages\/\d+-\d+-/);
  }
});
test("matches paraphrases but abstains on urgent or unrelated input", () => {
  expect(
    answerFor("Tại sao khi chạy bộ tim lại đập nhanh?")?.simulation,
  ).toContain("state=run");
  expect(answerFor("Ty thể là gì?")?.url).toBe("#t/tebao/2");
  for (const q of [
    "Tôi đang đau ngực vì sao tim đập nhanh?",
    "Tôi nên uống thuốc gì?",
    "Vì sao tên tôi lạ?",
    "Tim",
    "Vì sao máy tính nhanh?",
  ])
    expect(answerFor(q), q).toBeUndefined();
});
