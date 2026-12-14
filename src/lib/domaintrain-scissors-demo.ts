export const scissorsDemoLessons = [
  { id: "introduction", title: "Introduction", duration: "1 min" },
  { id: "agenda", title: "Today’s agenda", duration: "1 min" },
  { id: "handling", title: "How to handle", duration: "2 min" },
  { id: "dos-and-donts", title: "Do & don’t", duration: "1 min" },
  { id: "scenario", title: "A busy-shift scenario", duration: "1 min" },
] as const;

export const scissorsDemoQuiz = [
  {
    id: "pre-use-check",
    question: "Before using scissors, what should you check first?",
    options: [
      "That they are the correct instrument and in the required clean or sterile state",
      "That they are the closest pair in the room",
      "That the blades look shiny",
      "That another person used them earlier",
    ],
    correctOption: 0,
  },
  {
    id: "safe-handoff",
    question: "If direct handoff is permitted, how should scissors be presented?",
    options: [
      "Open, with the blades pointing toward the receiver",
      "Closed, handle-first, with the points directed away",
      "Open, held by the blades",
      "Without warning so the receiver can react quickly",
    ],
    correctOption: 1,
  },
  {
    id: "neutral-zone",
    question: "Your local procedure calls for a neutral zone when passing instruments. What should you do?",
    options: [
      "Reach across the work area to pass the scissors directly",
      "Place the scissors at the edge of the work surface",
      "Use the designated neutral zone and follow the local procedure",
      "Leave the scissors open for the next person",
    ],
    correctOption: 2,
  },
  {
    id: "loose-pivot",
    question: "You notice that the scissors’ pivot feels loose. What is the safest response?",
    options: [
      "Continue if the task is brief",
      "Stop using them and remove them from service using the local process",
      "Tighten the pivot yourself during the task",
      "Hand them to a colleague to check while they are in use",
    ],
    correctOption: 1,
  },
  {
    id: "reprocessing",
    question: "How should reusable scissors be cleaned or reprocessed after use?",
    options: [
      "Rinse them and leave them on a counter",
      "Wipe them with any available cleaner",
      "Follow the manufacturer’s instructions and the hospital’s reprocessing protocol",
      "Store them until the next shift",
    ],
    correctOption: 2,
  },
] as const;

export function scoreScissorsDemoQuiz(answers: Record<string, number>): number {
  const correctCount = scissorsDemoQuiz.filter((question) => answers[question.id] === question.correctOption).length;
  return Math.round((correctCount / scissorsDemoQuiz.length) * 100);
}