import { Text, View } from "react-native";

export default function CreateRoomTitle() {
  return (
    <View className="mt-5">
      <Text className="text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
        Game night
      </Text>
      <Text className="mt-2 text-[38px] font-bold tracking-[-1.5px] text-[#3B2428]">
        Create a room
      </Text>
      <Text className="mt-2 text-base leading-6 text-[#582F31]">
        Set the table and invite your friends.
      </Text>
    </View>
  );
}
