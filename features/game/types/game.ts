import type { GameQuestion } from "./question";

export type GamePhase =
  | "waiting"
  | "answering"
  | "voting"
  | "results"
  | "finished";

export type GameOption = {
  id: string;
  text: string;
  authorIds: string[];
  isCorrect: boolean;
  isDecoy: boolean;
};

export type GameState = {
  currentQuestionIndex: number;
  totalQuestions: number;
  phase: GamePhase;
  question: GameQuestion;
  roundEndsAt: number | null;
  answerCount: number;
  answeredPlayerIds: string[];
  answers: Record<string, string>;
  options: GameOption[];
  voteCount: number;
  votedPlayerIds: string[];
  votes: Record<string, string>;
  scores: Record<string, number>;
  usedQuestionIds: string[];
};
