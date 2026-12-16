import { Pressable, Text, View } from "react-native";

import type { GameOption } from "../types/game";

type GameVotingPanelProps = {
  options: GameOption[];
  currentPlayerId: string;
  votedPlayerIds: string[];
  selectedOptionId: string | null;
  onVote: (optionId: string) => void;
};

export default function GameVotingPanel({
  options,
  currentPlayerId,
  votedPlayerIds,
  selectedOptionId,
  onVote,
}: GameVotingPanelProps) {
  const hasVoted = votedPlayerIds.includes(currentPlayerId);

  return (
    <View className="rounded-2xl border border-[#3B2428] bg-[#F8E8D2] p-4">
      <Text className="text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
        Choose the correct answer
      </Text>
      <Text className="mb-4 mt-2 text-sm leading-5 text-[#582F31]">
        Answers are anonymous. Some choices may be game-generated decoys.
      </Text>
      <Text className="mb-4 text-xs leading-5 text-[#8B514B]">
        A correct vote earns 1 point. Each vote for a bluff earns its author 1
        point.
      </Text>
      <View className="gap-3">
        {options.map((option, index) => {
          const selected = selectedOptionId === option.id;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                disabled: hasVoted,
                selected,
              }}
              className={`min-h-14 flex-row items-center rounded-xl border px-4 py-3 ${
                selected
                  ? "border-[#3B2428] bg-[#D9B9A8]"
                  : "border-[#3B2428]/40 bg-white/40"
              }`}
              disabled={hasVoted}
              key={option.id}
              onPress={() => onVote(option.id)}
            >
              <Text className="mr-3 font-bold text-[#8B514B]">
                {String.fromCharCode(65 + index)}
              </Text>
              <Text className="flex-1 text-base font-semibold text-[#3B2428]">
                {option.text}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text className="mt-4 text-center text-sm text-[#582F31]">
        {hasVoted
          ? "Vote locked in. Waiting for the others."
          : "You can vote once. You cannot vote for your own answer."}
      </Text>
    </View>
  );
}
