import { ChevronRight, Home, RotateCcw, Star } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import type { GameResult } from "../App";
import { useSaveLevelScore } from "../hooks/useQueries";

interface Props {
  result: GameResult;
  maxLevels: number;
  onPlayNext: (nextLevel: number) => void;
  onRetry: () => void;
  onGoHome: () => void;
}

export default function ResultsScreen({
  result,
  maxLevels,
  onPlayNext,
  onRetry,
  onGoHome,
}: Props) {
  const saveScore = useSaveLevelScore();
  const savedRef = useRef(false);
  const pct = Math.round((result.score / result.maxScore) * 100);
  const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : pct >= 25 ? 1 : 0;
  const levelNum = Number.parseInt(result.levelId.replace("level_", ""), 10);
  const hasNext = levelNum < maxLevels;

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once on mount
  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;
    saveScore.mutate({ level: result.levelId, score: BigInt(result.score) });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen flex flex-col items-center justify-center px-6 py-12"
    >
      <div className="w-full max-w-md">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <p className="text-xs font-mono text-muted-foreground mb-2">
            {result.levelName}
          </p>
          <h1 className="font-display font-bold text-4xl mb-2">
            {stars >= 2 ? (
              <span className="neon-text-cyan">Excellent!</span>
            ) : stars === 1 ? (
              <span className="neon-text-purple">Well Done!</span>
            ) : (
              <span className="text-muted-foreground">Try Again</span>
            )}
          </h1>
          <div className="flex justify-center gap-2 mt-3">
            {[1, 2, 3].map((s) => (
              <motion.div
                key={s}
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  delay: 0.2 + s * 0.1,
                  type: "spring",
                  stiffness: 200,
                }}
              >
                <Star
                  className={`w-8 h-8 ${s <= stars ? "fill-chart-4 text-chart-4" : "text-muted-foreground/30"}`}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-8 border neon-border-purple text-center mb-6"
        >
          <p className="text-sm text-muted-foreground mb-2">Final Score</p>
          <p className="font-display font-bold text-7xl neon-text-purple mb-1">
            {result.score}
          </p>
          <p className="text-muted-foreground text-sm">
            out of {result.maxScore} &middot; {pct}%
          </p>
          {result.timeTaken > 0 && (
            <p className="text-muted-foreground text-xs mt-2">
              Completed in {result.timeTaken}s
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="flex flex-col gap-3"
        >
          {hasNext && stars >= 1 && (
            <button
              type="button"
              data-ocid="results.primary_button"
              onClick={() => onPlayNext(levelNum + 1)}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-display font-bold text-lg glass-card border neon-border-cyan text-accent hover:bg-accent/10 transition-all"
            >
              Next Level <ChevronRight className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            data-ocid={
              hasNext && stars >= 1
                ? "results.secondary_button"
                : "results.primary_button"
            }
            onClick={onRetry}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium glass-card border border-border text-foreground hover:border-primary/40 transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Retry Level
          </button>
          <button
            type="button"
            data-ocid="results.secondary_button"
            onClick={onGoHome}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="w-4 h-4" /> Back to Home
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
