import { Copy } from "lucide-react-native";
import { Pressable, Text } from "react-native";

type CreateRoomButtonProps = {
  onPress: () => void;
};

export default function CreateRoomButton({ onPress }: CreateRoomButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      className="mt-6 min-h-16 flex-row items-center justify-center rounded-2xl border border-[#3B2428] bg-[#3B2428] px-5"
      onPress={onPress}
    >
      <Copy color="#FFF4E4" size={20} strokeWidth={1.8} />
      <Text className="ml-3 text-lg font-semibold text-[#FFF4E4]">
        Create room
      </Text>
    </Pressable>
  );
}
