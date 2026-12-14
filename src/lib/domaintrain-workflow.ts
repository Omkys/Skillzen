import { prototypeRules } from "@/lib/domaintrain-data";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function getDefaultDueDate(assignedDate: string): string {
  const dueDate = new Date(`${assignedDate}T00:00:00.000Z`);
  dueDate.setTime(dueDate.getTime() + prototypeRules.assignmentWindowDays * millisecondsPerDay);
  return dueDate.toISOString().slice(0, 10);
}

export function isQuizPassed(score: number): boolean {
  return score >= prototypeRules.quizPassingScore;
}

export function canActivateTrainingAccess(contractSigned: boolean, paymentConfirmed: boolean): boolean {
  return contractSigned && paymentConfirmed;
}