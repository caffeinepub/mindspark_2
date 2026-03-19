import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import GameScreen from "./pages/GameScreen";
import HomeScreen from "./pages/HomeScreen";
import ResultsScreen from "./pages/ResultsScreen";

const queryClient = new QueryClient();

export type Screen = "home" | "game" | "results";

export interface GameResult {
  levelId: string;
  levelName: string;
  score: number;
  maxScore: number;
  timeTaken: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  function handleStartGame(levelId: number) {
    setActiveLevel(levelId);
    setScreen("game");
  }

  function handleGameComplete(result: GameResult) {
    setGameResult(result);
    setScreen("results");
  }

  function handlePlayNext(nextLevel: number) {
    setActiveLevel(nextLevel);
    setScreen("game");
  }

  function handleGoHome() {
    setScreen("home");
  }

  function handleRetry() {
    setScreen("game");
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <AnimatePresence mode="wait">
          {screen === "home" && (
            <HomeScreen key="home" onStartGame={handleStartGame} />
          )}
          {screen === "game" && (
            <GameScreen
              key={`game-${activeLevel}`}
              levelId={activeLevel}
              onComplete={handleGameComplete}
              onGoHome={handleGoHome}
            />
          )}
          {screen === "results" && gameResult && (
            <ResultsScreen
              key="results"
              result={gameResult}
              maxLevels={5}
              onPlayNext={handlePlayNext}
              onRetry={handleRetry}
              onGoHome={handleGoHome}
            />
          )}
        </AnimatePresence>
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
