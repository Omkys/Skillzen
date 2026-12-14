import { describe, expect, it } from "vitest";

import { isQuizPassed } from "@/lib/domaintrain-workflow";
import { scoreScissorsDemoQuiz } from "@/lib/domaintrain-scissors-demo";

describe("medical scissors demo quiz", () => {
  it("scores four correct answers out of five as exactly 80%", () => {
    const score = scoreScissorsDemoQuiz({
      "pre-use-check": 0,
      "safe-handoff": 1,
      "neutral-zone": 2,
      "loose-pivot": 1,
      reprocessing: 0,
    });

    expect(score).toBe(80);
    expect(isQuizPassed(score)).toBe(true);
  });

  it("scores three correct answers out of five as 60%", () => {
    expect(scoreScissorsDemoQuiz({
      "pre-use-check": 0,
      "safe-handoff": 1,
      "neutral-zone": 2,
    })).toBe(60);
  });
});