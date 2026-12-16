import { Clock3 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { AppState, Text, View } from "react-native";

type GameTimerProps = {
  deadline: number;
  phase: "answering" | "voting";
  onExpired: () => void;
};

export default function GameTimer({
  deadline,
  phase,
  onExpired,
}: GameTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() =>
    Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
  );
  const expiredDeadlineRef = useRef<number | null>(null);
  const onExpiredRef = useRef(onExpired);

  useEffect(() => {
    onExpiredRef.current = onExpired;
  }, [onExpired]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined;

    const updateTimeLeft = () => {
      if (timeout !== undefined) {
        clearTimeout(timeout);
        timeout = undefined;
      }

      const remainingMilliseconds = Math.max(0, deadline - Date.now());
      const remainingSeconds = Math.ceil(remainingMilliseconds / 1000);
      setTimeLeft(remainingSeconds);

      if (remainingMilliseconds === 0) {
        if (expiredDeadlineRef.current !== deadline) {
          expiredDeadlineRef.current = deadline;
          onExpiredRef.current();
        }
        return;
      }

      const delayToNextSecond =
        remainingMilliseconds - (remainingSeconds - 1) * 1000;
      timeout = setTimeout(updateTimeLeft, delayToNextSecond);
    };

    const appStateSubscription = AppState.addEventListener(
      "change",
      (appState) => {
        if (appState === "active") {
          updateTimeLeft();
        } else if (timeout !== undefined) {
          clearTimeout(timeout);
          timeout = undefined;
        }
      },
    );
    updateTimeLeft();

    return () => {
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
      appStateSubscription.remove();
    };
  }, [deadline]);

  const formattedTime = `${Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0")}:${(timeLeft % 60).toString().padStart(2, "0")}`;

  return (
    <View
      accessibilityLabel={`Time left: ${timeLeft} seconds`}
      accessible
      className="flex-row items-center self-center rounded-2xl border border-[#3B2428]/40 bg-[#F8E8D2] px-4 py-3"
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-[#B9534D]/15">
        <Clock3 color="#B9534D" size={22} strokeWidth={1.9} />
      </View>
      <View className="ml-3">
        <Text className="text-[10px] font-semibold uppercase tracking-[2.5px] text-[#582F31]">
          {phase === "answering" ? "Time to answer" : "Time to choose"}
        </Text>
        <Text className="mt-0.5 text-2xl font-bold tracking-[1px] text-[#3B2428]">
          {formattedTime}
        </Text>
      </View>
    </View>
  );
}
