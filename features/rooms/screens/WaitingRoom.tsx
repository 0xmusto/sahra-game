import { router } from "expo-router";
import { DoorOpen, UserRound, Users, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CreateRoomHeader from "@/features/rooms/components/create/CreateRoomHeader";
import CreateRoomCategories from "../components/waiting/RoomCategories";
import { useRoom } from "../context/RoomContext";
import { useGame } from "@/features/game/context/GameContext";

export default function WaitingRoom() {
  const {
    code,
    name,
    players,
    removePlayer,
    startGame: setRoomPlaying,
    isHost,
    error,
    status,
  } = useRoom();
  const { startGame: startGameSession } = useGame();
  const [startError, setStartError] = useState<string | null>(null);
  const joiningCode = code.toUpperCase() || "ABC123";
  const displayRoomName = name || "My Room";

  useEffect(() => {
    if (status === "playing" && !isHost) {
      router.replace("/game");
    }
  }, [isHost, status]);

  const handleStartGame = async () => {
    try {
      setStartError(null);
      await setRoomPlaying();
      await startGameSession();
      router.push("/game");
    } catch (startError) {
      setStartError(
        startError instanceof Error
          ? startError.message
          : "Could not start the game.",
      );
    }
  };

  if (!code && error) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#da6d5f] px-6">
        <Text className="text-center text-lg font-semibold text-[#3B2428]">
          {error}
        </Text>
        <Pressable
          accessibilityRole="button"
          className="mt-5 min-h-14 items-center justify-center rounded-2xl bg-[#3B2428] px-6"
          onPress={() => router.replace("/")}
        >
          <Text className="font-semibold text-[#FFF4E4]">Back to home</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 32,
        }}
        showsVerticalScrollIndicator={false}
      >
        <CreateRoomHeader />
        {(error || startError) && (
          <Text className="mt-4 rounded-xl border border-red-900 bg-red-100 px-4 py-3 text-sm text-red-900">
            {error ?? startError}
          </Text>
        )}
        <View className="mt-5">
          <Text className="text-xs font-semibold uppercase tracking-[4px] text-[#582F31]">
            Room ready
          </Text>
          <Text className="mt-2 text-[38px] font-bold tracking-[-1.5px] text-[#3B2428]">
            {displayRoomName}
          </Text>
          <Text className="mt-2 text-base leading-6 text-[#582F31]">
            Share this code and get ready to play.
          </Text>
        </View>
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
        <View className="mt-5 flex-row items-center rounded-2xl border border-[#3B2428] bg-[#F8E8D2]/70 px-5 py-4">
          {players.length > 0 ? (
            <View className="flex-1 flex-row flex-wrap justify-center gap-3">
              {players.map((player) => (
                <View
                  key={player.id}
                  className="h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#3B2428] bg-[#F8E8D2] px-2 pb-2 pt-5"
                >
                  {isHost && !player.isHost && (
                    <Pressable
                      accessibilityLabel={`Remove ${player.name}`}
                      accessibilityRole="button"
                      className="absolute right-1 top-1 z-10 h-4 w-4 items-center justify-center"
                      onPress={() => removePlayer(player.id)}
                    >
                      <X color="#3B2428" size={16} strokeWidth={1.8} />
                    </Pressable>
                  )}
                  <UserRound color="#3B2428" size={24} strokeWidth={1.8} />
                  <Text
                    className="mt-1 w-full text-center text-base font-semibold text-[#3B2428]"
                    numberOfLines={1}
                  >
                    {player.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View className="flex-1 flex-row items-center">
              <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-[#D9B9A8]/45">
                <Users color="#3B2428" size={21} strokeWidth={1.8} />
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-[#3B2428]">
                  Waiting for players
                </Text>
                <Text className="mt-1 text-sm text-[#582F31]">
                  The host can enter the room when everyone is ready.
                </Text>
              </View>
            </View>
          )}
        </View>
        {isHost ? (
          <Pressable
            accessibilityRole="button"
            className="mt-6 min-h-16 flex-row items-center justify-center rounded-2xl border border-[#3B2428] bg-[#3B2428] px-5"
            onPress={() => void handleStartGame()}
          >
            <DoorOpen color="#FFF4E4" size={20} strokeWidth={1.8} />
            <Text className="ml-3 text-lg font-semibold text-[#FFF4E4]">
              Start Game
            </Text>
          </Pressable>
        ) : (
          <Text className="mt-6 text-center font-semibold text-[#3B2428]">
            Waiting for the host to start the game.
          </Text>
        )}
        <CreateRoomCategories />
      </ScrollView>
    </SafeAreaView>
  );
}
