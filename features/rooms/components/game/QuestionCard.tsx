import { Sparkles } from "lucide-react-native";
import { Text, View } from "react-native";
import { useGame } from "@/features/game/context/GameContext";

export default function QuestionCard() {
  const { question, currentQuestionIndex } = useGame();

  return (
    <View className="items-center py-6">
      <View className="mb-5 flex-row items-center rounded-full border border-[#3B2428]/30 bg-[#F8E8D2]/55 px-4 py-2">
        <Sparkles color="#3B2428" size={15} strokeWidth={1.8} />
        <Text className="ml-2 text-xs font-semibold uppercase tracking-[2px] text-[#582F31]">
          {question.category}
        </Text>
      </View>

      <View className="w-full rounded-[30px] border border-[#3B2428] bg-[#F8E8D2] px-6 py-9">
        <Text className="mb-4 text-center text-xs font-semibold uppercase tracking-[3px] text-[#8B514B]">
          Question {currentQuestionIndex}
        </Text>
        <Text className="text-center text-[30px] font-bold leading-[38px] tracking-[-0.7px] text-[#3B2428]">
          {question.text}
        </Text>
        <Text className="mt-5 text-center text-base leading-6 text-[#582F31]">
          {question.hint}
        </Text>
      </View>
    </View>
  );
}
