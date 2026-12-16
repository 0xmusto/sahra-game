import { UserRound } from "lucide-react-native";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import GameRoundResults from "@/features/game/components/GameRoundResults";
import GameVotingPanel from "@/features/game/components/GameVotingPanel";
import { useGame } from "@/features/game/context/GameContext";
import { useRoom } from "@/features/rooms/context/RoomContext";
import GameAnswerPanel from "@/features/rooms/components/game/GameAnswerPanel";
import GameScreenHeader from "@/features/rooms/components/game/GameHeader";
import QuestionCard from "@/features/rooms/components/game/QuestionCard";

export default function GameScreen() {
  const {
    players,
    currentPlayerId,
    isHost,
    error: roomError,
  } = useRoom();
  const {
    phase,
    answerCount,
    answeredPlayerIds,
    answerDraft,
    answerLocked,
    setAnswerDraft,
    submitAnswer,
    submitVote,
    selectedOptionId,
    votedPlayerIds,
    voteCount,
    options,
    votes,
    scores,
    currentQuestionIndex,
    totalQuestions,
    nextQuestion,
    startGame,
    error: gameError,
  } = useGame();

  const sortedPlayers = [...players].sort(
    (first, second) =>
      (scores[second.id] ?? 0) - (scores[first.id] ?? 0),
  );

  return (
    <SafeAreaView className="flex-1 bg-[#da6d5f]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingBottom: 24,
            paddingTop: 12,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <GameScreenHeader />
          <QuestionCard />
          {gameError || roomError ? (
            <Text className="mb-3 rounded-xl border border-red-900 bg-red-100 px-4 py-3 text-sm text-red-900">
              {gameError ?? roomError}
            </Text>
          ) : null}

          {phase !== "finished" && (
            <View className="mb-4 rounded-2xl border border-[#3B2428] bg-[#F8E8D2]/70 px-4 py-3">
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-sm font-semibold text-[#3B2428]">
                  Players
                </Text>
                {phase === "answering" && (
                  <Text className="text-xs text-[#582F31]">
                    {answerCount}/{players.length} answered
                  </Text>
                )}
                {phase === "voting" && (
                  <Text className="text-xs text-[#582F31]">
                    {voteCount}/{players.length} voted
                  </Text>
                )}
              </View>
              <View className="flex-row flex-wrap justify-center gap-3">
                {players.map((player) => (
                  <View
                    key={player.id}
                    className="h-20 w-20 flex-col items-center justify-center rounded-2xl border border-[#3B2428] bg-[#F8E8D2] px-2"
                  >
                    <UserRound color="#3B2428" size={24} strokeWidth={1.8} />
                    <Text
                      className="mt-1 w-full text-center text-sm font-semibold text-[#3B2428]"
                      numberOfLines={1}
                    >
                      {player.name}
                    </Text>
                    {phase === "answering" && (
                      <Text className="text-[10px] text-[#582F31]">
                        {answeredPlayerIds.includes(player.id)
                          ? "Ready"
                          : "Writing"}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}

          {phase === "answering" && (
            <GameAnswerPanel
              answer={answerDraft}
              answerLocked={answerLocked}
              onAnswerChange={setAnswerDraft}
              onSubmitAnswer={() => {
                void submitAnswer();
              }}
            />
          )}
          {phase === "voting" && (
            <GameVotingPanel
              currentPlayerId={currentPlayerId}
              onVote={(optionId) => {
                void submitVote(optionId);
              }}
              options={options}
              selectedOptionId={selectedOptionId}
              votedPlayerIds={votedPlayerIds}
            />
          )}
          {phase === "results" && (
            <GameRoundResults
              currentQuestionIndex={currentQuestionIndex}
              isHost={isHost}
              onNextQuestion={() => {
                void nextQuestion();
              }}
              options={options}
              players={players}
              scores={scores}
              totalQuestions={totalQuestions}
              votes={votes}
            />
          )}
          {phase === "waiting" && (
            <Text className="rounded-2xl border border-[#3B2428] bg-[#F8E8D2] px-5 py-6 text-center font-semibold text-[#3B2428]">
              Waiting for the host to start the game.
            </Text>
          )}
          {phase === "finished" && (
            <View className="rounded-2xl border border-[#3B2428] bg-[#F8E8D2] p-5">
              <Text className="text-center text-2xl font-bold text-[#3B2428]">
                Final scores
              </Text>
              {sortedPlayers.map((player, index) => (
                <View
                  className="mt-3 flex-row justify-between"
                  key={player.id}
                >
                  <Text className="text-base text-[#3B2428]">
                    {index + 1}. {player.name}
                  </Text>
                  <Text className="font-bold text-[#3B2428]">
                    {scores[player.id] ?? 0}
                  </Text>
                </View>
              ))}
              {isHost ? (
                <Pressable
                  accessibilityRole="button"
                  className="mt-6 min-h-14 items-center justify-center rounded-xl bg-[#3B2428]"
                  onPress={() => {
                    void startGame();
                  }}
                >
                  <Text className="font-semibold text-[#FFF4E4]">
                    Play again
                  </Text>
                </Pressable>
              ) : (
                <Text className="mt-5 text-center text-sm text-[#582F31]">
                  Waiting for the host to start another game.
                </Text>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
