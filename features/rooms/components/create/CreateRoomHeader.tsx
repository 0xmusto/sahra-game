import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { TouchableOpacity, View } from "react-native";

export default function CreateRoomHeader() {
  return (
    <View className="h-14 flex-row items-center">
      <TouchableOpacity
        accessibilityLabel="Go back"
        accessibilityRole="button"
        className="h-12 w-12 items-center justify-center rounded-full border border-[#3B2428] bg-[#F8E8D2]"
        onPress={() => router.back()}
      >
        <ArrowLeft color="#3B2428" size={22} strokeWidth={2} />
      </TouchableOpacity>
    </View>
  );
}
