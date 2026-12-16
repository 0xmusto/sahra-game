import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import type { Player, RoomStatus } from "../types/room";
import { getSupabaseClient } from "../data/supabase";
import { generateSecureCode } from "@/utils/generateSecureCode";

type RoomState = {
  code: string;
  name: string;
  hostId: string;
  isPrivate: boolean;
  maxPlayers: number;
  status: RoomStatus;
  players: Player[];
  selectedSubcategories: string[];
};

export type RoomMessage = {
  type: string;
  senderId: string;
  payload: Record<string, unknown>;
};

type RoomPresence = {
  playerId: string;
  name: string;
  isHost: boolean;
};

type RoomSnapshot = Omit<RoomState, "players">;

function isRoomSnapshot(value: unknown): value is RoomSnapshot {
  if (!value || typeof value !== "object") {
    return false;
  }
  const snapshot = value as Record<string, unknown>;
  return (
    typeof snapshot.code === "string" &&
    typeof snapshot.name === "string" &&
    typeof snapshot.hostId === "string" &&
    typeof snapshot.isPrivate === "boolean" &&
    typeof snapshot.maxPlayers === "number" &&
    (snapshot.status === "waiting" ||
      snapshot.status === "starting" ||
      snapshot.status === "playing" ||
      snapshot.status === "finished") &&
    Array.isArray(snapshot.selectedSubcategories) &&
    snapshot.selectedSubcategories.every(
      (subcategory) => typeof subcategory === "string",
    )
  );
}

function isRoomMessage(value: unknown): value is RoomMessage {
  if (!value || typeof value !== "object") {
    return false;
  }
  const message = value as Record<string, unknown>;
  return (
    typeof message.type === "string" &&
    typeof message.senderId === "string" &&
    !!message.payload &&
    typeof message.payload === "object" &&
    !Array.isArray(message.payload)
  );
}

type RoomActions = {
  createRoom: (input: {
    code: string;
    name: string;
    playerName: string;
    isPrivate: boolean;
    maxPlayers: number;
  }) => Promise<void>;
  joinRoom: (code: string, playerName: string) => Promise<void>;
  leaveRoom: () => Promise<void>;
  removePlayer: (playerId: string) => void;
  startGame: () => Promise<void>;
  toggleSubcategory: (subcategory: string) => Promise<void>;
  sendRoomMessage: (
    type: string,
    payload?: Record<string, unknown>,
  ) => Promise<void>;
  subscribeRoomMessages: (
    handler: (message: RoomMessage) => void,
  ) => () => void;
};

type RoomContextValue = RoomState &
  RoomActions & {
    currentPlayerId: string;
    currentPlayerName: string;
    isHost: boolean;
    error: string | null;
  };

const initialRoomState: RoomState = {
  code: "",
  name: "",
  hostId: "",
  isPrivate: false,
  maxPlayers: 4,
  status: "waiting",
  players: [],
  selectedSubcategories: [],
};

const RoomContext = createContext<RoomContextValue | null>(null);

export function RoomProvider({ children }: PropsWithChildren) {
  const [room, setRoom] = useState<RoomState>(initialRoomState);
  const [currentPlayerId] = useState(() => generateSecureCode(16));
  const [currentPlayerName, setCurrentPlayerName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const roomRef = useRef(room);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const messageHandlersRef = useRef(new Set<(message: RoomMessage) => void>());

  const updateRoom = useCallback((update: (current: RoomState) => RoomState) => {
    const nextRoom = update(roomRef.current);
    roomRef.current = nextRoom;
    setRoom(nextRoom);
    return nextRoom;
  }, []);

  const sendRoomMessage = useCallback<RoomActions["sendRoomMessage"]>(
    async (type, payload = {}) => {
      const channel = channelRef.current;
      if (!channel) {
        throw new Error("Join a room before sending a room message.");
      }

      const status = await channel.send({
        type: "broadcast",
        event: "room-message",
        payload: { type, senderId: currentPlayerId, payload },
      });

      if (status !== "ok") {
        throw new Error(`Could not send room message: ${status}.`);
      }
    },
    [currentPlayerId],
  );

  const leaveRoom = useCallback(async () => {
    const channel = channelRef.current;
    channelRef.current = null;
    if (channel) {
      await getSupabaseClient().removeChannel(channel);
    }

    updateRoom(() => initialRoomState);
    setCurrentPlayerName("");
  }, [updateRoom]);

  const sendRoomSnapshot = useCallback(async () => {
    const { players: _players, ...snapshot } = roomRef.current;
    await sendRoomMessage("room_sync", { room: snapshot });
  }, [sendRoomMessage]);

  const subscribeRoomMessages = useCallback<
    RoomActions["subscribeRoomMessages"]
  >((handler) => {
    messageHandlersRef.current.add(handler);
    return () => messageHandlersRef.current.delete(handler);
  }, []);

  const connectRoom = useCallback(
    async (input: {
      code: string;
      playerName: string;
      isHost: boolean;
      initialRoom?: RoomSnapshot;
    }) => {
      const previousChannel = channelRef.current;
      if (previousChannel) {
        await getSupabaseClient().removeChannel(previousChannel);
      }

      setError(null);
      updateRoom(() => initialRoomState);
      setCurrentPlayerName(input.playerName);
      const supabase = getSupabaseClient();
      const channel = supabase.channel(
        `sahra-room-${input.code.trim().toUpperCase()}`,
        {
          config: {
            broadcast: { self: false },
            presence: { key: currentPlayerId },
            private: false,
          },
        },
      );
      channelRef.current = channel;

      channel.on("presence", { event: "sync" }, () => {
        const presence = channel.presenceState<RoomPresence>();
        const playersById = new Map<string, Player>();
        Object.values(presence)
          .flat()
          .forEach(({ playerId, name, isHost }) => {
            if (
              typeof playerId === "string" &&
              typeof name === "string" &&
              typeof isHost === "boolean"
            ) {
              playersById.set(playerId, {
                id: playerId,
                name,
                isHost,
                score: 0,
              });
            }
          });

        updateRoom((current) => ({
          ...current,
          players: [...playersById.values()],
        }));
      });

      channel.on("broadcast", { event: "room-message" }, ({ payload }) => {
        if (!isRoomMessage(payload)) {
          setError("Received an invalid room update.");
          return;
        }
        const message = payload;

        if (message.type === "room_sync" && !input.isHost) {
          const snapshot = message.payload.room;
          if (
            isRoomSnapshot(snapshot) &&
            snapshot.code === input.code.trim().toUpperCase() &&
            snapshot.hostId === message.senderId &&
            (!roomRef.current.hostId ||
              roomRef.current.hostId === message.senderId)
          ) {
            updateRoom((current) => ({ ...current, ...snapshot }));
          }
        }

        if (message.type === "room_state_request" && input.isHost) {
          void sendRoomSnapshot().catch((sendError: unknown) => {
            setError(
              sendError instanceof Error
                ? sendError.message
                : "Could not synchronize the room.",
            );
          });
        }

        if (
          message.type === "room_kick" &&
          message.senderId === roomRef.current.hostId &&
          message.payload.playerId === currentPlayerId
        ) {
          setError("The host removed you from the room.");
          void leaveRoom().catch((leaveError: unknown) => {
            setError(
              leaveError instanceof Error
                ? leaveError.message
                : "Could not leave the room.",
            );
          });
        }

        messageHandlersRef.current.forEach((handler) => handler(message));
      });

      try {
        await new Promise<void>((resolve, reject) => {
          channel.subscribe((status, subscribeError) => {
            if (status === "SUBSCRIBED") {
              resolve();
            } else if (
              status === "CHANNEL_ERROR" ||
              status === "TIMED_OUT" ||
              status === "CLOSED"
            ) {
              reject(
                new Error(
                  subscribeError?.message ??
                    `Could not connect to the room (${status}).`,
                ),
              );
            }
          });
        });

        const trackingStatus = await channel.track({
          playerId: currentPlayerId,
          name: input.playerName,
          isHost: input.isHost,
        });
        if (trackingStatus !== "ok") {
          throw new Error(`Could not join the room presence (${trackingStatus}).`);
        }

        updateRoom((current) => ({
          ...initialRoomState,
          ...current,
          ...input.initialRoom,
          code: input.code.trim().toUpperCase(),
          hostId: input.isHost
            ? currentPlayerId
            : current.hostId,
          players: current.players.some(
            (player) => player.id === currentPlayerId,
          )
            ? current.players
            : [
                ...current.players,
                {
                  id: currentPlayerId,
                  name: input.playerName,
                  isHost: input.isHost,
                  score: 0,
                },
              ],
        }));
      } catch (connectError) {
        channelRef.current = null;
        await supabase.removeChannel(channel);
        throw connectError;
      }
    },
    [currentPlayerId, leaveRoom, sendRoomSnapshot, updateRoom],
  );

  const createRoom = useCallback<RoomActions["createRoom"]>(
    async ({ code, name, playerName, isPrivate, maxPlayers }) => {
      await connectRoom({
        code,
        playerName,
        isHost: true,
        initialRoom: {
          ...initialRoomState,
          code: code.trim().toUpperCase(),
          name: name.trim(),
          hostId: currentPlayerId,
          isPrivate,
          maxPlayers,
          status: "waiting",
          selectedSubcategories: [],
        },
      });
      try {
        await sendRoomSnapshot();
      } catch (createError) {
        await leaveRoom();
        throw createError;
      }
    },
    [connectRoom, currentPlayerId, leaveRoom, sendRoomSnapshot],
  );

  const joinRoom = useCallback<RoomActions["joinRoom"]>(
    async (code, playerName) => {
      const normalizedCode = code.trim().toUpperCase();
      if (!normalizedCode) {
        throw new Error("Enter a room code.");
      }

      await connectRoom({
        code: normalizedCode,
        playerName: playerName.trim(),
        isHost: false,
      });
      try {
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => {
            finish(new Error("No active room was found with that code."));
          }, 5000);
          const unsubscribe = subscribeRoomMessages((message) => {
            if (message.type !== "room_sync") {
              return;
            }

            const snapshot = message.payload.room;
            if (
              !isRoomSnapshot(snapshot) ||
              snapshot.code !== normalizedCode ||
              snapshot.hostId !== message.senderId
            ) {
              return;
            }
            if (snapshot.status !== "waiting") {
              finish(new Error("That game has already started."));
              return;
            }
            if (roomRef.current.players.length > snapshot.maxPlayers) {
              finish(new Error("That room is full."));
              return;
            }
            finish();
          });
          const finish = (joinError?: Error) => {
            clearTimeout(timeout);
            unsubscribe();
            if (joinError) {
              reject(joinError);
            } else {
              resolve();
            }
          };

          void sendRoomMessage("room_state_request").catch((sendError: unknown) => {
            finish(
              sendError instanceof Error
                ? sendError
                : new Error("Could not request room details."),
            );
          });
        });
      } catch (joinError) {
        await leaveRoom();
        throw joinError;
      }
    },
    [connectRoom, leaveRoom, sendRoomMessage, subscribeRoomMessages],
  );

  const removePlayer = useCallback<RoomActions["removePlayer"]>((playerId) => {
    if (roomRef.current.hostId !== currentPlayerId || playerId === currentPlayerId) {
      return;
    }
    void sendRoomMessage("room_kick", { playerId }).catch((sendError: unknown) => {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Could not remove that player.",
      );
    });
  }, [currentPlayerId, sendRoomMessage]);

  const startGame = useCallback(async () => {
    if (roomRef.current.hostId !== currentPlayerId) {
      throw new Error("Only the host can start the game.");
    }
    const nextRoom = updateRoom((current) => ({ ...current, status: "playing" }));
    const { players: _players, ...snapshot } = nextRoom;
    try {
      await sendRoomMessage("room_sync", { room: snapshot });
    } catch (startError) {
      updateRoom((current) => ({ ...current, status: "waiting" }));
      throw startError;
    }
  }, [currentPlayerId, sendRoomMessage, updateRoom]);

  const toggleSubcategory = useCallback<
    RoomActions["toggleSubcategory"]
  >(async (subcategory) => {
    if (roomRef.current.hostId !== currentPlayerId) {
      return;
    }
    setError(null);
    const nextRoom = updateRoom((current) => ({
      ...current,
      selectedSubcategories: current.selectedSubcategories.includes(subcategory)
        ? current.selectedSubcategories.filter((item) => item !== subcategory)
        : [...current.selectedSubcategories, subcategory],
    }));
    const { players: _players, ...snapshot } = nextRoom;
    try {
      await sendRoomMessage("room_sync", { room: snapshot });
    } catch (syncError) {
      setError(
        syncError instanceof Error
          ? syncError.message
          : "Could not synchronize category selections.",
      );
    }
  }, [currentPlayerId, sendRoomMessage, updateRoom]);

  useEffect(
    () => () => {
      const channel = channelRef.current;
      if (channel) {
        channelRef.current = null;
        void getSupabaseClient().removeChannel(channel);
      }
    },
    [],
  );

  const value = useMemo<RoomContextValue>(
    () => ({
      ...room,
      currentPlayerId,
      currentPlayerName,
      isHost: Boolean(room.hostId && room.hostId === currentPlayerId),
      error,
      createRoom,
      joinRoom,
      leaveRoom,
      removePlayer,
      startGame,
      toggleSubcategory,
      sendRoomMessage,
      subscribeRoomMessages,
    }),
    [
      room,
      currentPlayerId,
      currentPlayerName,
      error,
      createRoom,
      joinRoom,
      leaveRoom,
      removePlayer,
      startGame,
      toggleSubcategory,
      sendRoomMessage,
      subscribeRoomMessages,
    ],
  );

  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom() {
  const context = useContext(RoomContext);

  if (!context) {
    throw new Error("useRoom must be used within a RoomProvider");
  }

  return context;
}
