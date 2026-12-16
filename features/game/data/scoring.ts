import type { GameOption } from "../types/game";

export function calculateRoundScores(
  currentScores: Record<string, number>,
  options: readonly GameOption[],
  votes: Readonly<Record<string, string>>,
): Record<string, number> {
  const scores = { ...currentScores };
  const optionsById = new Map(options.map((option) => [option.id, option]));

  Object.entries(votes).forEach(([voterId, optionId]) => {
    const option = optionsById.get(optionId);
    if (!option) {
      return;
    }

    if (option.isCorrect) {
      scores[voterId] = (scores[voterId] ?? 0) + 1;
      return;
    }

    option.authorIds.forEach((authorId) => {
      if (authorId !== voterId) {
        scores[authorId] = (scores[authorId] ?? 0) + 1;
      }
    });
  });

  return scores;
}
