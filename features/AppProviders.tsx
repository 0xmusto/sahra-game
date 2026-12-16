import type { PropsWithChildren } from "react";

import { GameProvider } from "@/features/game/context/GameContext";
import { RoomProvider } from "@/features/rooms/context/RoomContext";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <RoomProvider>
      <GameProvider>{children}</GameProvider>
    </RoomProvider>
  );
}
