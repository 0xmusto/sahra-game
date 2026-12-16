import { ArrowRight, UsersRound } from "lucide-react-native";
import { Pressable, Text, TextInput, View } from "react-native";

type GameAnswerPanelProps = {
  answer: string;
  answerLocked: boolean;
  onAnswerChange: (answer: string) => void;
  onSubmitAnswer: () => void;
};

export default function GameAnswerPanel({
  answer,
  answerLocked,
  onAnswerChange,
  onSubmitAnswer,
}: GameAnswerPanelProps) {
  if (answerLocked) {
    return (
      <View
        accessibilityLiveRegion="polite"
        className="items-center px-4 py-6"
      >
        <View className="h-14 w-14 items-center justify-center rounded-full border border-[#3B2428]/30 bg-[#F8E8D2]/70">
          <UsersRound color="#3B2428" size={25} strokeWidth={1.8} />
        </View>
        <Text className="mt-4 text-center text-lg font-bold text-[#3B2428]">
          Answer submitted
        </Text>
        <Text className="mt-2 text-center text-sm text-[#582F31]">
          Waiting for the other players to finish.
        </Text>
      </View>
    );
  }

  return (
    <View className="mb-4 rounded-2xl border border-[#3B2428] bg-[#F8E8D2] p-4">
      <Text className="mb-3 text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
        Your answer
      </Text>
      <View className="flex-row items-center gap-3">
        <TextInput
          accessibilityLabel="Your answer"
          className="min-h-14 flex-1 rounded-2xl border border-[#3B2428]/30 bg-white/50 px-4 text-base text-[#3B2428]"
          maxLength={120}
          onChangeText={onAnswerChange}
          onSubmitEditing={onSubmitAnswer}
          placeholder="Type your answer..."
          placeholderTextColor="#8B6B64"
          returnKeyType="done"
          value={answer}
        />
        <Pressable
          accessibilityLabel="Lock in answer"
          accessibilityRole="button"
          accessibilityState={{ disabled: !answer.trim() }}
          className={`h-14 w-14 items-center justify-center rounded-2xl border border-[#3B2428] ${
            answer.trim() ? "bg-[#3B2428]" : "bg-[#D9B9A8]"
          }`}
          disabled={!answer.trim()}
          onPress={onSubmitAnswer}
        >
          <ArrowRight
            color={answer.trim() ? "#FFF4E4" : "#8B6B64"}
            size={22}
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </View>
  );
}
