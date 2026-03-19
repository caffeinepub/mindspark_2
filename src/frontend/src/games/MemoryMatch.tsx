import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import type { GameResult } from "../App";

const EMOJIS = ["🦊", "🐬", "🦄", "🎸", "🍕", "🚀", "🌊", "🎯"];

interface Card {
  id: number;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
}

export default function MemoryMatch({ levelId, onComplete }: Props) {
  const [cards, setCards] = useState<Card[]>(() =>
    shuffle(
      [...EMOJIS, ...EMOJIS].map((emoji, id) => ({
        id,
        emoji,
        flipped: false,
        matched: false,
      })),
    ),
  );
  const [selected, setSelected] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [startTime] = useState(Date.now());
  const [locked, setLocked] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const matchedCount = cards.filter((c) => c.matched).length;
  const allMatched = matchedCount === cards.length;

  const finishGame = useCallback(
    (remainingTime: number) => {
      if (gameOver) return;
      setGameOver(true);
      const score = Math.max(0, remainingTime * 10);
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      onComplete({
        levelId: `level_${levelId}`,
        levelName: "Memory Match",
        score,
        maxScore: 600,
        timeTaken,
      });
    },
    [gameOver, levelId, onComplete, startTime],
  );

  // Timer
  useEffect(() => {
    if (allMatched || gameOver) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          finishGame(0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [allMatched, gameOver, finishGame]);

  // Win condition
  useEffect(() => {
    if (allMatched && !gameOver) {
      finishGame(timeLeft);
    }
  }, [allMatched, gameOver, finishGame, timeLeft]);

  // Check pair
  useEffect(() => {
    if (selected.length === 2) {
      setLocked(true);
      const [a, b] = selected;
      const cardA = cards[a];
      const cardB = cards[b];
      if (cardA.emoji === cardB.emoji) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === cardA.id || c.id === cardB.id
              ? { ...c, matched: true }
              : c,
          ),
        );
        setSelected([]);
        setLocked(false);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === cardA.id || c.id === cardB.id
                ? { ...c, flipped: false }
                : c,
            ),
          );
          setSelected([]);
          setLocked(false);
        }, 800);
      }
    }
  }, [selected, cards]);

  function handleCardClick(index: number) {
    if (locked || gameOver) return;
    const card = cards[index];
    if (card.flipped || card.matched || selected.length === 2) return;
    setCards((prev) =>
      prev.map((c, i) => (i === index ? { ...c, flipped: true } : c)),
    );
    setSelected((prev) => [...prev, index]);
  }

  const timerColor =
    timeLeft > 30
      ? "text-chart-3"
      : timeLeft > 15
        ? "text-chart-4"
        : "text-destructive";

  return (
    <div className="max-w-xl mx-auto">
      {/* HUD */}
      <div
        data-ocid="game.timer.panel"
        className="flex items-center justify-between mb-6 glass-card rounded-xl px-5 py-3 border border-border"
      >
        <div className="text-sm text-muted-foreground">
          Pairs:{" "}
          <span className="font-bold text-foreground">
            {matchedCount / 2}/{EMOJIS.length}
          </span>
        </div>
        <div className={`font-display font-bold text-3xl ${timerColor}`}>
          {timeLeft}s
        </div>
        <div className="text-sm text-muted-foreground">
          Score:{" "}
          <span className="font-bold neon-text-purple">{timeLeft * 10}</span>
        </div>
      </div>

      {/* Grid */}
      <div data-ocid="game.canvas_target" className="grid grid-cols-4 gap-3">
        {cards.map((card, i) => (
          <motion.button
            key={card.id}
            onClick={() => handleCardClick(i)}
            className={`aspect-square rounded-xl text-3xl flex items-center justify-center border-2 transition-colors ${
              card.matched
                ? "border-chart-3/60 bg-chart-3/10 cursor-default"
                : card.flipped
                  ? "border-primary/60 bg-primary/10"
                  : "border-border bg-card hover:border-primary/40 cursor-pointer"
            }`}
            whileTap={{ scale: card.flipped || card.matched ? 1 : 0.93 }}
            animate={{ rotateY: card.flipped || card.matched ? 0 : 180 }}
            transition={{ duration: 0.25 }}
          >
            <AnimatePresence mode="wait">
              {card.flipped || card.matched ? (
                <motion.span
                  key="front"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {card.emoji}
                </motion.span>
              ) : (
                <motion.span
                  key="back"
                  className="text-muted-foreground/40 text-xl"
                >
                  ?
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
