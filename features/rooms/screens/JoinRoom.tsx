import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRoom } from "@/features/rooms/context/RoomContext";

export default function JoinRoom() {
  const [playerName, setPlayerName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { joinRoom } = useRoom();

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      setError("Enter your name to join.");
      return;
    }
    if (!code.trim()) {
      setError("Enter the room code.");
      return;
    }

    try {
      setError(null);
      await joinRoom(code, playerName.trim());
      router.push("/waiting");
    } catch (joinError) {
      setError(
        joinError instanceof Error
          ? joinError.message
          : "Could not join the room.",
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          padding: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="rounded-[28px] border border-[#3B2428] bg-[#F8E8D2] p-5">
          <Text className="text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
            Join game night
          </Text>
          <Text className="mb-6 mt-2 text-3xl font-bold text-[#3B2428]">
            Join a room
          </Text>

          <Text className="mb-2 font-semibold text-[#3B2428]">Your name</Text>
          <TextInput
            accessibilityLabel="Your name"
            autoCapitalize="words"
            className="mb-5 rounded-2xl border border-[#3B2428]/30 bg-white/45 px-4 py-4 text-base text-[#3B2428]"
            maxLength={24}
            onChangeText={setPlayerName}
            placeholder="Enter your name"
            placeholderTextColor="#8B6B64"
            returnKeyType="next"
            value={playerName}
          />

          <Text className="mb-2 font-semibold text-[#3B2428]">Room code</Text>
          <TextInput
            accessibilityLabel="Room code"
            autoCapitalize="characters"
            autoCorrect={false}
            className="rounded-2xl border border-[#3B2428]/30 bg-white/45 px-4 py-4 text-base tracking-[3px] text-[#3B2428]"
            maxLength={6}
            onChangeText={(value) => setCode(value.toUpperCase())}
            placeholder="ABC123"
            placeholderTextColor="#8B6B64"
            returnKeyType="done"
            value={code}
          />

          {error && (
            <Text className="mt-4 rounded-xl border border-red-900 bg-red-100 px-4 py-3 text-sm text-red-900">
              {error}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            className="mt-6 min-h-14 items-center justify-center rounded-2xl border border-[#3B2428] bg-[#3B2428]"
            onPress={() => void handleJoinRoom()}
          >
            <Text className="text-lg font-semibold text-[#FFF4E4]">
              Join room
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
