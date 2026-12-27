import { it, expect } from "vitest";
import { reviewText, reportUrl } from "../../src/core/review.ts";

it("does not imply review without both fields", () => {
  const empty = reviewText({ reviewer: null, date: null });
  expect(empty).toContain("Chưa có xác nhận");
  expect(reviewText({ reviewer: "A", date: null })).toBe(empty);
  expect(reviewText({ reviewer: null, date: "2025-02-01" })).toBe(empty);
  expect(reviewText({ reviewer: "A", date: "2025-02-01" })).toContain(
    "A · 01/02/2025",
  );
});

it("prefills an issue using only the public title and topic ID", () => {
  const topic = { id: "hoa", title: "A & B #1", family: "private" };
  const link = new URL(reportUrl(topic));
  expect(link.origin + link.pathname).toBe(
    "https://github.com/trongcheckmateking/Biology/issues/new",
  );
  expect(Array.from(link.searchParams.keys())).toEqual(["title", "body"]);
  expect(link.searchParams.get("title")).toContain(topic.title);
  expect(link.searchParams.get("body")).toContain("#t/hoa");
  expect(link.href).not.toContain("private");
  expect(link.hash).toBe("");
});
