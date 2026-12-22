import { describe, expect, it } from "vitest";
import { reviewMissedQuestions, scorePractice } from "../src/lib/practice";

const questions = [
  { id: "q1", correctIndex: 1 },
  { id: "q2", correctIndex: 0 },
  { id: "q3", correctIndex: 2 },
];

describe("practice scoring", () => {
  it("scores correct answers and lists missed questions", () => {
    const result = scorePractice(questions, { q1: 1, q2: 3, q3: 2 });
    expect(result.score).toBe(2);
    expect(result.total).toBe(3);
    expect(result.percent).toBe(67);
    expect(result.missedQuestionIds).toEqual(["q2"]);
    expect(result.correctQuestionIds).toEqual(["q1", "q3"]);
  });

  it("treats unanswered questions as missed", () => {
    const result = scorePractice(questions, { q1: 1 });
    expect(result.missedQuestionIds).toEqual(["q2", "q3"]);
  });

  it("reviews only missed questions", () => {
    const missed = reviewMissedQuestions(questions, ["q2", "q3"]);
    expect(missed.map((item) => item.id)).toEqual(["q2", "q3"]);
  });
});
