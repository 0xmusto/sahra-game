import CreateRoomButton from "@/features/rooms/components/create_room/CreateRoomButton";
import CreateRoomForm from "@/features/rooms/components/create_room/CreateRoomForm";
import CreateRoomHeader from "@/features/rooms/components/create_room/CreateRoomHeader";
import CreateRoomTitle from "@/features/rooms/components/create_room/CreateRoomTitle";
import { useState } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateRoomCategories from "../components/create_room/CreateRoomCategories";
import CreateRoomJoiningCode from "../components/create_room/CreateRoomJoiningCode";

export default function CreateRoom() {
  const [roomName, setRoomName] = useState("");
  const [playerCount, setPlayerCount] = useState(4);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isRoomCreated, setIsRoomCreated] = useState(false);
  const [joiningCode, setJoiningCode] = useState("");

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
        {isRoomCreated ? (
          <>
            <CreateRoomHeader />
            <CreateRoomJoiningCode
              isCreated={isRoomCreated}
              joiningCode={joiningCode}
              onCreatedChange={setIsRoomCreated}
            />
          </>
        ) : (
          <>
            <CreateRoomHeader />
            <CreateRoomTitle />
            <CreateRoomForm
              isPrivate={isPrivate}
              onPlayerCountChange={setPlayerCount}
              onPrivateChange={setIsPrivate}
              onRoomNameChange={setRoomName}
              playerCount={playerCount}
              roomName={roomName}
            />
            <CreateRoomCategories />
            <CreateRoomButton
              onPress={() => {
                setIsRoomCreated(true);
                setJoiningCode("ABC123");
              }}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
