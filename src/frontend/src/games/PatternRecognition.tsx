import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import type { GameResult } from "../App";

const COLORS = [
  { id: "red", css: "oklch(0.6 0.22 25)" },
  { id: "blue", css: "oklch(0.55 0.22 260)" },
  { id: "green", css: "oklch(0.65 0.22 145)" },
  { id: "yellow", css: "oklch(0.82 0.18 90)" },
  { id: "purple", css: "oklch(0.65 0.28 300)" },
  { id: "cyan", css: "oklch(0.72 0.22 195)" },
];

function getColor(id: string) {
  return COLORS.find((c) => c.id === id)?.css ?? "oklch(0.4 0 0)";
}

const ROUNDS = [
  {
    grid: ["red", "blue", "red", "blue", null, "blue", "red", "blue", "red"],
    blanks: [4],
    answers: ["red"],
    options: ["red", "blue", "green", "yellow"],
  },
  {
    grid: [
      "green",
      "green",
      "yellow",
      "green",
      "green",
      null,
      "yellow",
      null,
      "yellow",
    ],
    blanks: [5, 7],
    answers: ["yellow", "green"],
    options: ["green", "yellow", "purple", "cyan"],
  },
  {
    grid: [
      "purple",
      "cyan",
      "purple",
      null,
      "purple",
      "cyan",
      "purple",
      "cyan",
      null,
    ],
    blanks: [3, 8],
    answers: ["cyan", "purple"],
    options: ["purple", "cyan", "red", "yellow"],
  },
  {
    grid: ["red", null, "blue", "blue", "red", "blue", null, "blue", "red"],
    blanks: [1, 6],
    answers: ["blue", "red"],
    options: ["red", "blue", "green", "cyan"],
  },
];

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
}

export default function PatternRecognition({ levelId, onComplete }: Props) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [blankSelections, setBlankSelections] = useState<
    Record<number, string>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(Date.now());
  const [done, setDone] = useState(false);

  const round = ROUNDS[roundIndex];

  const advanceRound = useCallback(
    (roundScore: number) => {
      if (done) return;
      const newScore = score + roundScore;
      if (roundIndex + 1 >= ROUNDS.length) {
        setDone(true);
        onComplete({
          levelId: `level_${levelId}`,
          levelName: "Pattern Recognition",
          score: newScore,
          maxScore: 100,
          timeTaken: Math.round((Date.now() - startTime) / 1000),
        });
      } else {
        setScore(newScore);
        setTimeout(() => {
          setRoundIndex((i) => i + 1);
          setTimeLeft(15);
          setBlankSelections({});
          setSubmitted(false);
        }, 900);
      }
    },
    [done, score, roundIndex, levelId, onComplete, startTime],
  );

  useEffect(() => {
    if (submitted || done) return;
    if (timeLeft <= 0) {
      setSubmitted(true);
      advanceRound(0);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, submitted, done, advanceRound]);

  function handleSelect(blankIdx: number, color: string) {
    if (submitted) return;
    setBlankSelections((prev) => ({ ...prev, [blankIdx]: color }));
  }

  function handleSubmit() {
    if (submitted) return;
    setSubmitted(true);
    let correct = 0;
    round.blanks.forEach((blankPos, i) => {
      if (blankSelections[blankPos] === round.answers[i]) correct++;
    });
    const pts =
      correct * Math.floor(100 / (ROUNDS.length * round.blanks.length));
    advanceRound(pts);
  }

  const timerColor =
    timeLeft > 8
      ? "text-chart-3"
      : timeLeft > 4
        ? "text-chart-4"
        : "text-destructive";
  const activeBlankIndex = round.blanks.findIndex(
    (b) => !(b in blankSelections),
  );

  // Pre-generate stable keys for grid cells
  const gridKeys = round.grid.map((_, i) => `cell-r${roundIndex}-p${i}`);

  return (
    <div className="max-w-xl mx-auto">
      <div
        data-ocid="game.timer.panel"
        className="flex items-center justify-between mb-6 glass-card rounded-xl px-5 py-3 border border-border"
      >
        <div className="text-sm text-muted-foreground">
          Round {roundIndex + 1}/{ROUNDS.length}
        </div>
        <div className={`font-display font-bold text-3xl ${timerColor}`}>
          {timeLeft}s
        </div>
        <div className="text-sm text-muted-foreground">
          Score: <span className="font-bold neon-text-purple">{score}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={roundIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-ocid="game.canvas_target"
        >
          <div className="glass-card rounded-2xl p-6 border border-border mb-5">
            <p className="text-sm text-muted-foreground text-center mb-5">
              Fill in the missing colors:
            </p>
            <div className="grid grid-cols-3 gap-3 max-w-[220px] mx-auto">
              {round.grid.map((cell, i) => {
                const blankIdx = round.blanks.indexOf(i);
                const isBlank = cell === null;
                const selected = isBlank ? blankSelections[i] : null;
                return (
                  <div
                    key={gridKeys[i]}
                    className={`w-16 h-16 rounded-xl border-2 ${
                      isBlank
                        ? selected
                          ? "border-primary/60"
                          : activeBlankIndex !== -1 &&
                              round.blanks[activeBlankIndex] === i
                            ? "border-primary animate-pulse"
                            : "border-border"
                        : "border-border/60"
                    }`}
                    style={{
                      backgroundColor: isBlank
                        ? selected
                          ? getColor(selected)
                          : "oklch(0.18 0.02 280)"
                        : getColor(cell!),
                    }}
                  >
                    {isBlank && !selected && (
                      <span className="w-full h-full flex items-center justify-center text-muted-foreground text-xl">
                        {blankIdx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center mb-3">
            {activeBlankIndex !== -1
              ? `Select color for blank #${activeBlankIndex + 1}`
              : "All blanks filled — submit!"}
          </p>
          <div className="flex justify-center gap-3 mb-5">
            {round.options.map((colorId) => (
              <button
                key={colorId}
                type="button"
                onClick={() => {
                  const nextBlank = round.blanks.find(
                    (b) => !(b in blankSelections),
                  );
                  if (nextBlank !== undefined) handleSelect(nextBlank, colorId);
                }}
                className="w-12 h-12 rounded-full border-2 border-border hover:border-primary/60 transition-all hover:scale-110"
                style={{ backgroundColor: getColor(colorId) }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={
              round.blanks.some((b) => !(b in blankSelections)) || submitted
            }
            className="w-full py-4 rounded-xl font-display font-bold neon-text-cyan border-2 neon-border-cyan glass-card disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent/10 transition-all"
          >
            Submit Answer
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
