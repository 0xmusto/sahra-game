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

import { createAnswerOptions, getRandomQuestion } from "../data/questions";
import { calculateRoundScores } from "../data/scoring";
import type { GameOption, GamePhase, GameState } from "../types/game";
import type { GameQuestion } from "../types/question";
import { useRoom } from "@/features/rooms/context/RoomContext";
import type { RoomMessage } from "@/features/rooms/context/RoomContext";

const ANSWER_SECONDS = 60;
const VOTE_SECONDS = 30;

type GameActions = {
  setAnswerDraft: (answer: string) => void;
  submitAnswer: () => Promise<void>;
  submitVote: (optionId: string) => Promise<void>;
  startGame: () => Promise<void>;
  onTimerExpired: () => Promise<void>;
  nextQuestion: () => Promise<void>;
};

type GameContextValue = GameState &
  GameActions & {
    answerDraft: string;
    answerLocked: boolean;
    selectedOptionId: string | null;
    error: string | null;
  };

const GameContext = createContext<GameContextValue | null>(null);

function createInitialGame(
  selectedSubcategories: readonly string[],
  scores: Record<string, number>,
): GameState {
  const question = getRandomQuestion(selectedSubcategories);
  return {
    currentQuestionIndex: 1,
    totalQuestions: 10,
    phase: "waiting",
    question,
    roundEndsAt: null,
    answerCount: 0,
    answeredPlayerIds: [],
    answers: {},
    options: [],
    voteCount: 0,
    votedPlayerIds: [],
    votes: {},
    scores,
    usedQuestionIds: [question.id],
  };
}

function isGamePhase(value: unknown): value is GamePhase {
  return (
    value === "answering" ||
    value === "waiting" ||
    value === "voting" ||
    value === "results" ||
    value === "finished"
  );
}

function isGameQuestion(value: unknown): value is GameQuestion {
  if (!value || typeof value !== "object") {
    return false;
  }
  const question = value as Record<string, unknown>;
  return (
    typeof question.id === "string" &&
    typeof question.category === "string" &&
    typeof question.subcategory === "string" &&
    typeof question.text === "string" &&
    typeof question.hint === "string" &&
    typeof question.answer === "string"
  );
}

function isGameOption(value: unknown): value is GameOption {
  if (!value || typeof value !== "object") {
    return false;
  }
  const option = value as Record<string, unknown>;
  return (
    typeof option.id === "string" &&
    typeof option.text === "string" &&
    Array.isArray(option.authorIds) &&
    option.authorIds.every((authorId) => typeof authorId === "string") &&
    typeof option.isCorrect === "boolean" &&
    typeof option.isDecoy === "boolean"
  );
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    !!value &&
    typeof value === "object" &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return (
    !!value &&
    typeof value === "object" &&
    Object.values(value).every((item) => typeof item === "number")
  );
}

function isGameState(value: unknown): value is GameState {
  if (!value || typeof value !== "object") {
    return false;
  }
  const state = value as Record<string, unknown>;
  return (
    typeof state.currentQuestionIndex === "number" &&
    typeof state.totalQuestions === "number" &&
    isGamePhase(state.phase) &&
    isGameQuestion(state.question) &&
    (typeof state.roundEndsAt === "number" || state.roundEndsAt === null) &&
    typeof state.answerCount === "number" &&
    Array.isArray(state.answeredPlayerIds) &&
    state.answeredPlayerIds.every((id) => typeof id === "string") &&
    isStringRecord(state.answers) &&
    Array.isArray(state.options) &&
    state.options.every(isGameOption) &&
    typeof state.voteCount === "number" &&
    Array.isArray(state.votedPlayerIds) &&
    state.votedPlayerIds.every((id) => typeof id === "string") &&
    isStringRecord(state.votes) &&
    isNumberRecord(state.scores) &&
    Array.isArray(state.usedQuestionIds) &&
    state.usedQuestionIds.every((id) => typeof id === "string")
  );
}

export function GameProvider({ children }: PropsWithChildren) {
  const {
    currentPlayerId,
    hostId,
    isHost,
    players,
    selectedSubcategories,
    sendRoomMessage,
    subscribeRoomMessages,
  } = useRoom();
  const [game, setGame] = useState<GameState>(() =>
    createInitialGame(
      selectedSubcategories,
      Object.fromEntries(players.map((player) => [player.id, player.score])),
    ),
  );
  const gameRef = useRef(game);
  const [answerDraft, setAnswerDraft] = useState("");
  const [answerLocked, setAnswerLocked] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const publishGame = useCallback(
    (nextGame: GameState) => {
      if (!isHost) {
        return;
      }

      const publicGame =
        nextGame.phase === "results" || nextGame.phase === "finished"
          ? nextGame
          : nextGame.phase === "voting"
            ? {
                ...nextGame,
                question: { ...nextGame.question, answer: "" },
                answers: {},
                options: nextGame.options.map((option) => ({
                  ...option,
                  authorIds: [],
                  isCorrect: false,
                  isDecoy: false,
                })),
                votes: {},
              }
            : {
                ...nextGame,
                question: { ...nextGame.question, answer: "" },
                answers: {},
                options: [],
                votes: {},
              };

      void sendRoomMessage("game_snapshot", { game: publicGame }).catch(
        (publishError: unknown) => {
          setError(
            publishError instanceof Error
              ? publishError.message
              : "Could not synchronize game state.",
          );
        },
      );
    },
    [isHost, sendRoomMessage],
  );

  const applyHostState = useCallback(
    (nextGame: GameState) => {
      gameRef.current = nextGame;
      setGame(nextGame);
      publishGame(nextGame);
    },
    [publishGame],
  );

  const beginVoting = useCallback(
    (answeringGame: GameState) => {
      const nextGame: GameState = {
        ...answeringGame,
        phase: "voting",
        roundEndsAt: Date.now() + VOTE_SECONDS * 1000,
        options: createAnswerOptions(
          answeringGame.question,
          answeringGame.answers,
        ),
        voteCount: 0,
        votedPlayerIds: [],
        votes: {},
      };
      setAnswerLocked(false);
      applyHostState(nextGame);
    },
    [applyHostState],
  );

  const finishVoting = useCallback(
    (votingGame: GameState) => {
      applyHostState({
        ...votingGame,
        phase: "results",
        roundEndsAt: null,
        scores: calculateRoundScores(
          votingGame.scores,
          votingGame.options,
          votingGame.votes,
        ),
      });
    },
    [applyHostState],
  );

  const acceptAnswer = useCallback(
    (playerId: string, answer: string) => {
      const currentGame = gameRef.current;
      if (
        !isHost ||
        currentGame.phase !== "answering" ||
        !players.some((player) => player.id === playerId) ||
        currentGame.answers[playerId] !== undefined ||
        !answer.trim()
      ) {
        return;
      }

      const answers = { ...currentGame.answers, [playerId]: answer.trim() };
      const answeredPlayerIds = Object.keys(answers);
      const nextGame = {
        ...currentGame,
        answers,
        answeredPlayerIds,
        answerCount: answeredPlayerIds.length,
      };
      setAnswerLocked(playerId === currentPlayerId);

      if (
        players.length > 0 &&
        players.every((player) => answers[player.id] !== undefined)
      ) {
        beginVoting(nextGame);
        return;
      }

      applyHostState(nextGame);
    },
    [applyHostState, beginVoting, currentPlayerId, isHost, players],
  );

  const acceptVote = useCallback(
    (playerId: string, optionId: string) => {
      const currentGame = gameRef.current;
      const option = currentGame.options.find((item) => item.id === optionId);
      if (
        !isHost ||
        currentGame.phase !== "voting" ||
        !players.some((player) => player.id === playerId) ||
        currentGame.votes[playerId] !== undefined ||
        !option
      ) {
        return;
      }

      if (option.authorIds.includes(playerId)) {
        const message = "You cannot vote for your own answer. Choose another option.";
        if (playerId === currentPlayerId) {
          setError(message);
          return;
        }
        void sendRoomMessage("game_action_rejected", {
          playerId,
          message,
        }).catch((sendError: unknown) => {
          setError(
            sendError instanceof Error
              ? sendError.message
              : "Could not send vote feedback.",
          );
        });
        return;
      }

      const votes = { ...currentGame.votes, [playerId]: optionId };
      const votedPlayerIds = Object.keys(votes);
      const nextGame = {
        ...currentGame,
        votes,
        votedPlayerIds,
        voteCount: votedPlayerIds.length,
      };
      setSelectedOptionId(playerId === currentPlayerId ? optionId : null);

      if (
        players.length > 0 &&
        players.every((player) => votes[player.id] !== undefined)
      ) {
        finishVoting(nextGame);
        return;
      }

      applyHostState(nextGame);
    },
    [
      applyHostState,
      currentPlayerId,
      finishVoting,
      isHost,
      players,
      sendRoomMessage,
    ],
  );

  const onRoomMessage = useCallback(
    (message: RoomMessage) => {
      if (
        message.type === "game_snapshot" &&
        !isHost &&
        message.senderId === hostId
      ) {
        const incomingGame = message.payload.game;
        if (!isGameState(incomingGame)) {
          setError("Received an invalid game update.");
          return;
        }
        gameRef.current = incomingGame;
        setGame(incomingGame);
        setAnswerLocked(
          incomingGame.answeredPlayerIds.includes(currentPlayerId),
        );
        setSelectedOptionId(incomingGame.votes[currentPlayerId] ?? null);
        return;
      }

      if (
        message.type === "game_action_rejected" &&
        message.senderId === hostId &&
        message.payload.playerId === currentPlayerId
      ) {
        setError(
          typeof message.payload.message === "string"
            ? message.payload.message
            : "That game action was not accepted.",
        );
        return;
      }

      if (message.type === "room_state_request" && isHost) {
        publishGame(gameRef.current);
        return;
      }

      if (!isHost) {
        return;
      }

      if (
        message.type === "answer_submit" &&
        typeof message.payload.answer === "string"
      ) {
        acceptAnswer(message.senderId, message.payload.answer);
      } else if (
        message.type === "vote_submit" &&
        typeof message.payload.optionId === "string"
      ) {
        acceptVote(message.senderId, message.payload.optionId);
      } else if (message.type === "game_phase_timeout") {
        const currentGame = gameRef.current;
        if (
          currentGame.roundEndsAt !== null &&
          Date.now() >= currentGame.roundEndsAt
        ) {
          if (currentGame.phase === "answering") {
            beginVoting(currentGame);
          } else if (currentGame.phase === "voting") {
            finishVoting(currentGame);
          }
        }
      }
    },
    [
      acceptAnswer,
      acceptVote,
      beginVoting,
      currentPlayerId,
      finishVoting,
      isHost,
      hostId,
      publishGame,
    ],
  );

  useEffect(
    () => subscribeRoomMessages(onRoomMessage),
    [onRoomMessage, subscribeRoomMessages],
  );

  useEffect(() => {
    if (!isHost || players.length === 0) {
      return;
    }

    const currentGame = gameRef.current;
    if (
      currentGame.phase === "answering" &&
      players.every((player) =>
        currentGame.answeredPlayerIds.includes(player.id),
      )
    ) {
      beginVoting(currentGame);
    } else if (
      currentGame.phase === "voting" &&
      players.every((player) => currentGame.votedPlayerIds.includes(player.id))
    ) {
      finishVoting(currentGame);
    }
  }, [
    beginVoting,
    finishVoting,
    game.answeredPlayerIds,
    game.phase,
    game.votedPlayerIds,
    isHost,
    players,
  ]);

  const submitAnswer = useCallback(async () => {
    const answer = answerDraft.trim();
    if (
      gameRef.current.phase !== "answering" ||
      answerLocked ||
      !answer
    ) {
      return;
    }

    setError(null);
    if (isHost) {
      acceptAnswer(currentPlayerId, answer);
    } else {
      try {
        await sendRoomMessage("answer_submit", { answer });
        setAnswerLocked(true);
      } catch (submitError) {
        setError(
          submitError instanceof Error
            ? submitError.message
            : "Could not submit your answer.",
        );
      }
    }
  }, [
    acceptAnswer,
    answerDraft,
    answerLocked,
    currentPlayerId,
    isHost,
    sendRoomMessage,
  ]);

  const submitVote = useCallback(
    async (optionId: string) => {
      if (
        gameRef.current.phase !== "voting" ||
        gameRef.current.votedPlayerIds.includes(currentPlayerId) ||
        selectedOptionId !== null ||
        !gameRef.current.options.some((option) => option.id === optionId)
      ) {
        return;
      }

      setError(null);
      if (isHost) {
        acceptVote(currentPlayerId, optionId);
      } else {
        try {
          await sendRoomMessage("vote_submit", { optionId });
          setSelectedOptionId(optionId);
        } catch (voteError) {
          setError(
            voteError instanceof Error
              ? voteError.message
              : "Could not submit your vote.",
          );
        }
      }
    },
    [
      acceptVote,
      currentPlayerId,
      isHost,
      selectedOptionId,
      sendRoomMessage,
    ],
  );

  const startGame = useCallback(async () => {
    if (!isHost) {
      throw new Error("Only the host can start the game.");
    }
    const initial = createInitialGame(
      selectedSubcategories,
      Object.fromEntries(players.map((player) => [player.id, 0])),
    );
    const nextGame = {
      ...initial,
      roundEndsAt: Date.now() + ANSWER_SECONDS * 1000,
    };
    setAnswerDraft("");
    setAnswerLocked(false);
    setSelectedOptionId(null);
    setError(null);
    applyHostState(nextGame);
  }, [applyHostState, isHost, players, selectedSubcategories]);

  const onTimerExpired = useCallback(async () => {
    if (gameRef.current.roundEndsAt === null) {
      return;
    }

    if (!isHost) {
      try {
        await sendRoomMessage("game_phase_timeout");
      } catch (timeoutError) {
        setError(
          timeoutError instanceof Error
            ? timeoutError.message
            : "Could not notify the host that time expired.",
        );
      }
      return;
    }

    const currentGame = gameRef.current;
    const deadline = currentGame.roundEndsAt;
    if (deadline === null || deadline > Date.now()) {
      return;
    }
    if (currentGame.phase === "answering") {
      beginVoting(currentGame);
    } else if (currentGame.phase === "voting") {
      finishVoting(currentGame);
    }
  }, [beginVoting, finishVoting, isHost, sendRoomMessage]);

  const nextQuestion = useCallback(async () => {
    if (!isHost || gameRef.current.phase !== "results") {
      return;
    }

    const currentGame = gameRef.current;
    if (currentGame.currentQuestionIndex >= currentGame.totalQuestions) {
      applyHostState({
        ...currentGame,
        phase: "finished",
        roundEndsAt: null,
      });
      return;
    }

    const question = getRandomQuestion(
      selectedSubcategories,
      currentGame.usedQuestionIds,
    );
    const nextGame: GameState = {
      ...currentGame,
      currentQuestionIndex: currentGame.currentQuestionIndex + 1,
      phase: "answering",
      question,
      roundEndsAt: Date.now() + ANSWER_SECONDS * 1000,
      answerCount: 0,
      answeredPlayerIds: [],
      answers: {},
      options: [],
      voteCount: 0,
      votedPlayerIds: [],
      votes: {},
      usedQuestionIds: [...currentGame.usedQuestionIds, question.id],
    };
    setAnswerDraft("");
    setAnswerLocked(false);
    setSelectedOptionId(null);
    applyHostState(nextGame);
  }, [applyHostState, isHost, selectedSubcategories]);

  const value = useMemo<GameContextValue>(
    () => ({
      ...game,
      answerDraft,
      answerLocked,
      selectedOptionId,
      error,
      setAnswerDraft,
      submitAnswer,
      submitVote,
      startGame,
      onTimerExpired,
      nextQuestion,
    }),
    [
      game,
      answerDraft,
      answerLocked,
      selectedOptionId,
      error,
      submitAnswer,
      submitVote,
      startGame,
      onTimerExpired,
      nextQuestion,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }

  return context;
}
