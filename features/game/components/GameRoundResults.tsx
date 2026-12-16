import { Pressable, Text, View } from "react-native";

import type { GameOption } from "../types/game";
import type { Player } from "@/features/rooms/types/room";

type GameRoundResultsProps = {
  options: GameOption[];
  votes: Record<string, string>;
  scores: Record<string, number>;
  players: Player[];
  currentQuestionIndex: number;
  totalQuestions: number;
  isHost: boolean;
  onNextQuestion: () => void;
};

export default function GameRoundResults({
  options,
  votes,
  scores,
  players,
  currentQuestionIndex,
  totalQuestions,
  isHost,
  onNextQuestion,
}: GameRoundResultsProps) {
  const playersById = new Map(players.map((player) => [player.id, player.name]));
  const sortedPlayers = [...players].sort(
    (first, second) =>
      (scores[second.id] ?? 0) - (scores[first.id] ?? 0),
  );

  return (
    <View className="rounded-2xl border border-[#3B2428] bg-[#F8E8D2] p-4">
      <Text className="text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
        Correct answer
      </Text>
      <Text className="mb-5 mt-2 text-xl font-bold text-[#3B2428]">
        {options.find((option) => option.isCorrect)?.text ?? "Answer unavailable"}
      </Text>

      <Text className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
        Answer breakdown
      </Text>
      <View className="gap-3">
        {options.map((option) => {
          const voters = Object.entries(votes)
            .filter(([, optionId]) => optionId === option.id)
            .map(([playerId]) => playersById.get(playerId) ?? "Player");
          const authors = option.authorIds
            .map((playerId) => playersById.get(playerId))
            .filter((name): name is string => Boolean(name));

          return (
            <View
              className={`rounded-xl border p-3 ${
                option.isCorrect
                  ? "border-[#3B2428] bg-[#D9B9A8]/50"
                  : "border-[#3B2428]/30 bg-white/35"
              }`}
              key={option.id}
            >
              <View className="flex-row items-start justify-between gap-3">
                <Text className="flex-1 font-semibold text-[#3B2428]">
                  {option.text}
                </Text>
                <Text className="font-bold text-[#582F31]">
                  {voters.length} {voters.length === 1 ? "vote" : "votes"}
                </Text>
              </View>
              <Text className="mt-1 text-sm text-[#582F31]">
                {option.isCorrect
                  ? "Correct"
                  : authors.length > 0
                    ? `Bluff by ${authors.join(", ")}`
                    : "Game decoy"}
              </Text>
              {voters.length > 0 && (
                <Text className="mt-1 text-xs text-[#8B514B]">
                  Chosen by {voters.join(", ")}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      <Text className="mb-3 mt-6 text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
        Scores
      </Text>
      {sortedPlayers.map((player, index) => (
        <View className="flex-row justify-between py-1" key={player.id}>
          <Text className="text-base text-[#3B2428]">
            {index + 1}. {player.name}
          </Text>
          <Text className="font-bold text-[#3B2428]">
            {scores[player.id] ?? 0}
          </Text>
        </View>
      ))}

      {isHost ? (
        <Pressable
          accessibilityRole="button"
          className="mt-5 min-h-14 items-center justify-center rounded-xl border border-[#3B2428] bg-[#3B2428] px-4"
          onPress={onNextQuestion}
        >
          <Text className="font-semibold text-[#FFF4E4]">
            {currentQuestionIndex >= totalQuestions
              ? "Show final scores"
              : "Next question"}
          </Text>
        </Pressable>
      ) : (
        <Text className="mt-5 text-center text-sm text-[#582F31]">
          Waiting for the host to continue.
        </Text>
      )}
    </View>
  );
}
