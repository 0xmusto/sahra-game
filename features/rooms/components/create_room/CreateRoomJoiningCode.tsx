import { router } from "expo-router";
import { DoorOpen, PencilLine } from "lucide-react-native";
import type { Dispatch, SetStateAction } from "react";
import { Pressable, Text, View } from "react-native";

type CreateRoomJoiningCodeProps = {
  isCreated: boolean;
  onCreatedChange?: Dispatch<SetStateAction<boolean>>;
  joiningCode?: string;
};

export default function CreateRoomJoiningCode({
  isCreated,
  onCreatedChange,
  joiningCode = "ABC123",
}: CreateRoomJoiningCodeProps) {
  if (!isCreated) {
    return null;
  }

  return (
    <View className="mt-5">
      <Text className="text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
        Room ready
      </Text>
      <Text className="mt-2 text-[38px] font-bold tracking-[-1.5px] text-[#3B2428]">
        Invite your friends
      </Text>
      <Text className="mt-2 text-base leading-6 text-[#582F31]">
        Share this code so they can join your game.
      </Text>

      <View className="mt-8 items-center rounded-[28px] border border-[#3B2428] bg-[#F8E8D2] px-5 py-8">
        <Text className="text-xs font-semibold uppercase tracking-[3px] text-[#582F31]">
          Joining code
        </Text>
        <Text
          accessibilityLabel={`Joining code ${joiningCode}`}
          className="mt-4 text-[42px] font-bold tracking-[8px] text-[#3B2428]"
        >
          {joiningCode}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        className="mt-6 min-h-16 flex-row items-center justify-center rounded-2xl border border-[#3B2428] bg-[#3B2428] px-5"
        onPress={() => router.push("/game")}
      >
        <DoorOpen color="#FFF4E4" size={20} strokeWidth={1.8} />
        <Text className="ml-3 text-lg font-semibold text-[#FFF4E4]">
          Enter room
        </Text>
      </Pressable>

      {onCreatedChange ? (
        <Pressable
          accessibilityRole="button"
          className="mt-3 min-h-14 flex-row items-center justify-center rounded-2xl border border-[#3B2428] bg-[#F8E8D2] px-5"
          onPress={() => onCreatedChange(false)}
        >
          <PencilLine color="#3B2428" size={19} strokeWidth={1.8} />
          <Text className="ml-3 text-base font-semibold text-[#3B2428]">
            Edit room
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
