import { describe, expect, it } from "vitest";

import {
  canActivateTrainingAccess,
  getDefaultDueDate,
  isQuizPassed,
} from "@/lib/domaintrain-workflow";

describe("DomainTrain workflow rules", () => {
  it("sets the default completion deadline 42 days after assignment", () => {
    expect(getDefaultDueDate("2027-01-10")).toBe("2027-02-21");
  });

  it("requires a quiz score of at least 80% to pass", () => {
    expect(isQuizPassed(79)).toBe(false);
    expect(isQuizPassed(80)).toBe(true);
  });

  it("activates institutional access only after signing and payment", () => {
    expect(canActivateTrainingAccess(false, false)).toBe(false);
    expect(canActivateTrainingAccess(true, false)).toBe(false);
    expect(canActivateTrainingAccess(false, true)).toBe(false);
    expect(canActivateTrainingAccess(true, true)).toBe(true);
  });
});