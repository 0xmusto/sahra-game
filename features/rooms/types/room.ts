export type RoomStatus = "waiting" | "starting" | "playing" | "finished";

export type Player = {
  id: string;
  name: string;
  isHost: boolean;
  score: number;
};
