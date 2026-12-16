import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { generateSecureCode } from "@/utils/generateSecureCode";

import CreateRoomButton from "@/features/rooms/components/create/CreateRoomButton";
import CreateRoomForm from "@/features/rooms/components/create/CreateRoomForm";
import CreateRoomHeader from "@/features/rooms/components/create/CreateRoomHeader";
import CreateRoomTitle from "@/features/rooms/components/create/CreateRoomTitle";
import { router } from "expo-router";
import { useRoom } from "@/features/rooms/context/RoomContext";

export default function CreateRoom() {
  const [playerName, setPlayerName] = useState("");
  const [roomName, setRoomName] = useState("");
  const [playerCount, setPlayerCount] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { createRoom } = useRoom();

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      setError("Enter your name to create a room.");
      return;
    }

    try {
      setError(null);
      const code = generateSecureCode();
      await createRoom({
        code,
        name: roomName,
        playerName: playerName.trim(),
        isPrivate,
        maxPlayers: playerCount,
      });
      router.push("/waiting");
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Could not create the room.",
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 32,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <CreateRoomHeader />
        <CreateRoomTitle />
        {error && (
          <Text className="mt-4 rounded-xl border border-red-900 bg-red-100 px-4 py-3 text-sm text-red-900">
            {error}
          </Text>
        )}
        <CreateRoomForm
          isPrivate={isPrivate}
          onPlayerNameChange={setPlayerName}
          onPlayerCountChange={setPlayerCount}
          onPrivateChange={setIsPrivate}
          onRoomNameChange={setRoomName}
          playerCount={playerCount}
          playerName={playerName}
          roomName={roomName}
        />
        <CreateRoomButton onPress={() => void handleCreateRoom()} />
      </ScrollView>
    </SafeAreaView>
  );
}
