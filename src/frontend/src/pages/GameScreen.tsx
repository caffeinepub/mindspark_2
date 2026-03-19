import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import type { GameResult } from "../App";
import MemoryMatch from "../games/MemoryMatch";
import NumberSequence from "../games/NumberSequence";
import PatternRecognition from "../games/PatternRecognition";
import QuickMath from "../games/QuickMath";
import WordUnscramble from "../games/WordUnscramble";

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
  onGoHome: () => void;
}

export default function GameScreen({ levelId, onComplete, onGoHome }: Props) {
  const levelNames = [
    "",
    "Memory Match",
    "Number Sequence",
    "Pattern Recognition",
    "Quick Math",
    "Word Unscramble",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen flex flex-col"
    >
      <header className="flex items-center gap-4 px-6 py-5 border-b border-border">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <span className="text-xs font-mono text-muted-foreground">
            LEVEL {levelId}
          </span>
          <h2 className="font-display font-bold text-lg neon-text-purple">
            {levelNames[levelId]}
          </h2>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8">
        {levelId === 1 && (
          <MemoryMatch onComplete={onComplete} levelId={levelId} />
        )}
        {levelId === 2 && (
          <NumberSequence onComplete={onComplete} levelId={levelId} />
        )}
        {levelId === 3 && (
          <PatternRecognition onComplete={onComplete} levelId={levelId} />
        )}
        {levelId === 4 && (
          <QuickMath onComplete={onComplete} levelId={levelId} />
        )}
        {levelId === 5 && (
          <WordUnscramble onComplete={onComplete} levelId={levelId} />
        )}
      </main>
    </motion.div>
  );
}
