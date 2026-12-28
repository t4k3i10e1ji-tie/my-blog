import { describe, it, expect } from "vitest";
import { formatDate } from "./formatDate";

describe("formatDate", () => {
  it("日時の文字を「年月日」の形に直す", () => {
    expect(formatDate("2023-09-11T09:00:00.000Z")).toBe("2023年9月11日");
  });
});