import { Text, View } from "react-native";
import GameTimer from "./GameTimer";
import { useGame } from "@/features/game/context/GameContext";

export default function GameScreenHeader() {
  const {
    currentQuestionIndex,
    totalQuestions,
    phase,
    roundEndsAt,
    onTimerExpired,
  } = useGame();

  return (
    <View className="flex-col ">
      <View className="flex-row items-center justify-between gap-3">
        <View>
          <Text className="text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
            Sahra game
          </Text>
          <Text className="mt-1 text-lg font-bold text-[#3B2428]">
            {phase === "answering"
              ? "Write a bluff"
              : phase === "voting"
                ? "Pick the right answer"
                : phase === "results"
                  ? "Round results"
                  : phase === "finished"
                    ? "Game over"
                    : "Waiting for host"}
          </Text>
        </View>
        <View className="rounded-full border border-[#3B2428]/40 bg-[#F8E8D2]/50 px-4 py-2">
          <Text className="text-sm font-bold tracking-wider text-[#3B2428]">
            {currentQuestionIndex.toString().padStart(2, "0")} /{" "}
            {totalQuestions.toString().padStart(2, "0")}
          </Text>
        </View>
      </View>
      {roundEndsAt !== null &&
        (phase === "answering" || phase === "voting") && (
          <View className="mt-5">
            <GameTimer
              deadline={roundEndsAt}
              onExpired={() => {
                void onTimerExpired();
              }}
              phase={phase}
            />
          </View>
        )}
    </View>
  );
}
