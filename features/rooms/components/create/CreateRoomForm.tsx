import { LockKeyhole, UsersRound } from "lucide-react-native";
import React from "react";
import {
  Pressable,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

const playerCounts = [4, 6, 8];

type CreateRoomFormProps = {
  playerName: string;
  roomName: string;
  playerCount: number;
  isPrivate: boolean;
  onPlayerNameChange: React.Dispatch<React.SetStateAction<string>>;
  onRoomNameChange: React.Dispatch<React.SetStateAction<string>>;
  onPlayerCountChange: React.Dispatch<React.SetStateAction<number>>;
  onPrivateChange: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function CreateRoomForm({
  playerName,
  roomName,
  playerCount,
  isPrivate,
  onPlayerNameChange,
  onRoomNameChange,
  onPlayerCountChange,
  onPrivateChange,
}: CreateRoomFormProps) {
  return (
    <View className="mt-8 rounded-[28px] border border-[#3B2428] bg-[#F8E8D2] p-5">
      <Text className="mb-3 font-semibold text-[#3B2428]">Your name</Text>
      <TextInput
        accessibilityLabel="Your name"
        autoCapitalize="words"
        className="mb-5 rounded-2xl border border-[#3B2428]/30 bg-white/45 px-4 py-4 text-base text-[#3B2428]"
        maxLength={24}
        onChangeText={onPlayerNameChange}
        placeholder="Enter your name"
        placeholderTextColor="#8B6B64"
        returnKeyType="done"
        value={playerName}
      />
      <Text className="mb-3 font-semibold text-[#3B2428]">Room name</Text>
      <TextInput
        accessibilityLabel="Room name"
        className="rounded-2xl border border-[#3B2428]/30 bg-white/45 px-4 py-4 text-base text-[#3B2428]"
        maxLength={30}
        onChangeText={onRoomNameChange}
        placeholder="Friday at Sahra"
        placeholderTextColor="#8B6B64"
        returnKeyType="done"
        value={roomName}
      />

      <View className="mt-6">
        <View className="mb-3 flex-row items-center">
          <UsersRound color="#3B2428" size={20} strokeWidth={1.8} />
          <Text className="ml-2 font-semibold text-[#3B2428]">Players</Text>
        </View>
        <View className="flex-row gap-3">
          {playerCounts.map((count) => {
            const selected = playerCount === count;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={`flex-1 items-center rounded-2xl border py-3 ${
                  selected
                    ? "border-[#3B2428] bg-[#B9534D]"
                    : "border-[#3B2428]/30 bg-white/30"
                }`}
                key={count}
                onPress={() => onPlayerCountChange(count)}
              >
                <Text
                  className={`text-base font-semibold ${
                    selected ? "text-[#FFF4E4]" : "text-[#3B2428]"
                  }`}
                >
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mt-6 flex-row items-center border-t border-[#3B2428]/15 pt-5">
        <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-[#D9B9A8]/45">
          <LockKeyhole color="#3B2428" size={20} strokeWidth={1.8} />
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-[#3B2428]">Private room</Text>
          <Text className="mt-1 text-sm text-[#582F31]">
            Only players with the code can join
          </Text>
        </View>
        <Switch
          accessibilityLabel="Private room"
          onValueChange={onPrivateChange}
          thumbColor={isPrivate ? "#F8E8D2" : "#FFF4E4"}
          trackColor={{ false: "#C9A99A", true: "#B9534D" }}
          value={isPrivate}
        />
      </View>
    </View>
  );
}
