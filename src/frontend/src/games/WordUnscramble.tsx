import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GameResult } from "../App";

const WORDS = [
  { word: "PLANET", hint: "Orbits a star" },
  { word: "BRIDGE", hint: "Connects two sides" },
  { word: "FLAME", hint: "Fire's dance" },
  { word: "STORM", hint: "Nature's fury" },
  { word: "SPARK", hint: "Ignites a fire" },
];

function scramble(word: string): string {
  let arr = word.split("");
  do {
    arr = arr.sort(() => Math.random() - 0.5);
  } while (arr.join("") === word);
  return arr.join("");
}

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
}

export default function WordUnscramble({ levelId, onComplete }: Props) {
  const [wordIndex, setWordIndex] = useState(0);
  const [scrambled] = useState(() => WORDS.map((w) => scramble(w.word)));
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [startTime] = useState(Date.now());
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = WORDS[wordIndex];

  const advance = useCallback(
    (correct: boolean) => {
      if (done) return;
      const newScore = correct ? score + 20 : score;
      if (wordIndex + 1 >= WORDS.length) {
        setDone(true);
        onComplete({
          levelId: `level_${levelId}`,
          levelName: "Word Unscramble",
          score: newScore,
          maxScore: 100,
          timeTaken: Math.round((Date.now() - startTime) / 1000),
        });
      } else {
        setScore(newScore);
        setTimeout(() => {
          setWordIndex((i) => i + 1);
          setTimeLeft(20);
          setInput("");
          setStatus("idle");
          inputRef.current?.focus();
        }, 800);
      }
    },
    [done, score, wordIndex, levelId, onComplete, startTime],
  );

  useEffect(() => {
    if (status !== "idle" || done) return;
    if (timeLeft <= 0) {
      setStatus("wrong");
      advance(false);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, status, done, advance]);

  function handleSubmit() {
    if (status !== "idle" || done) return;
    const isCorrect = input.toUpperCase().trim() === current.word;
    setStatus(isCorrect ? "correct" : "wrong");
    advance(isCorrect);
  }

  const timerColor =
    timeLeft > 12
      ? "text-chart-3"
      : timeLeft > 6
        ? "text-chart-4"
        : "text-destructive";

  const letterKeys = scrambled[wordIndex]
    .split("")
    .map((ch, i) => `letter-w${wordIndex}-p${i}-${ch}`);

  return (
    <div className="max-w-xl mx-auto">
      <div
        data-ocid="game.timer.panel"
        className="flex items-center justify-between mb-6 glass-card rounded-xl px-5 py-3 border border-border"
      >
        <div className="text-sm text-muted-foreground">
          Word {wordIndex + 1}/{WORDS.length}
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
          key={wordIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          data-ocid="game.canvas_target"
        >
          <div className="glass-card rounded-2xl p-8 border border-border text-center mb-6">
            <p className="text-sm text-muted-foreground mb-3">
              Unscramble the letters:
            </p>
            <div className="flex justify-center gap-2 mb-5 flex-wrap">
              {scrambled[wordIndex].split("").map((letter, i) => (
                <motion.div
                  key={letterKeys[i]}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="w-12 h-14 rounded-xl border-2 border-primary/60 bg-primary/10 flex items-center justify-center font-display font-bold text-2xl neon-text-purple"
                >
                  {letter}
                </motion.div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground italic">
              Hint: {current.hint}
            </p>
          </div>

          <div
            className={`rounded-xl border-2 mb-4 overflow-hidden ${
              status === "correct"
                ? "border-chart-3"
                : status === "wrong"
                  ? "border-destructive"
                  : "border-border focus-within:border-primary/60"
            }`}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              disabled={status !== "idle"}
              placeholder="Type your answer..."
              className="w-full bg-transparent px-5 py-4 font-display font-bold text-2xl text-center tracking-widest outline-none placeholder:text-muted-foreground/40"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={status !== "idle" || input.trim().length === 0}
            className="w-full py-4 rounded-xl font-display font-bold text-lg neon-text-green border-2 neon-border-green glass-card disabled:opacity-40 disabled:cursor-not-allowed hover:bg-chart-3/10 transition-all"
          >
            {status === "correct"
              ? "✓ Correct!"
              : status === "wrong"
                ? "✗ Wrong"
                : "Submit"}
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
