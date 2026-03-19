import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import type { GameResult } from "../App";

function generateQuestion() {
  const ops = ["+", "-", "×"] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a: number;
  let b: number;
  let answer: number;
  if (op === "+") {
    a = Math.floor(Math.random() * 50) + 10;
    b = Math.floor(Math.random() * 50) + 10;
    answer = a + b;
  } else if (op === "-") {
    a = Math.floor(Math.random() * 50) + 30;
    b = Math.floor(Math.random() * 29) + 1;
    answer = a - b;
  } else {
    a = Math.floor(Math.random() * 9) + 2;
    b = Math.floor(Math.random() * 9) + 2;
    answer = a * b;
  }
  const wrongs = new Set<number>();
  while (wrongs.size < 3) {
    const w = answer + (Math.floor(Math.random() * 10) - 5);
    if (w !== answer && w > 0) wrongs.add(w);
  }
  const opts = [...wrongs, answer].sort(() => Math.random() - 0.5);
  return { a, b, op, answer, opts };
}

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
}

export default function QuickMath({ levelId, onComplete }: Props) {
  const [questions] = useState(() =>
    Array.from({ length: 8 }, generateQuestion),
  );
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [answered, setAnswered] = useState<number | null>(null);
  const [startTime] = useState(Date.now());
  const [done, setDone] = useState(false);

  const q = questions[qIndex];

  const advance = useCallback(
    (correct: boolean, timeBonus: number) => {
      if (done) return;
      const pts = correct ? 12 + timeBonus : 0;
      const newScore = score + pts;
      if (qIndex + 1 >= questions.length) {
        setDone(true);
        onComplete({
          levelId: `level_${levelId}`,
          levelName: "Quick Math",
          score: newScore,
          maxScore: 120,
          timeTaken: Math.round((Date.now() - startTime) / 1000),
        });
      } else {
        setScore(newScore);
        setTimeout(() => {
          setQIndex((i) => i + 1);
          setTimeLeft(8);
          setAnswered(null);
        }, 600);
      }
    },
    [done, score, qIndex, questions.length, levelId, onComplete, startTime],
  );

  useEffect(() => {
    if (answered !== null || done) return;
    if (timeLeft <= 0) {
      setAnswered(-1);
      advance(false, 0);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, answered, done, advance]);

  function handleAnswer(opt: number) {
    if (answered !== null) return;
    setAnswered(opt);
    advance(opt === q.answer, Math.floor(timeLeft / 2));
  }

  const timerColor =
    timeLeft > 4
      ? "text-chart-3"
      : timeLeft > 2
        ? "text-chart-4"
        : "text-destructive";

  return (
    <div className="max-w-xl mx-auto">
      <div
        data-ocid="game.timer.panel"
        className="flex items-center justify-between mb-6 glass-card rounded-xl px-5 py-3 border border-border"
      >
        <div className="text-sm text-muted-foreground">Q {qIndex + 1}/8</div>
        <div className={`font-display font-bold text-3xl ${timerColor}`}>
          {timeLeft}s
        </div>
        <div className="text-sm text-muted-foreground">
          Score: <span className="font-bold neon-text-purple">{score}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={qIndex}
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          data-ocid="game.canvas_target"
        >
          <div className="glass-card rounded-2xl p-10 border border-border text-center mb-6">
            <div className="font-display font-bold text-5xl md:text-6xl">
              <span className="neon-text-cyan">{q.a}</span>
              <span className="text-muted-foreground mx-3">{q.op}</span>
              <span className="neon-text-cyan">{q.b}</span>
              <span className="text-muted-foreground mx-3">=</span>
              <span className="text-muted-foreground">?</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {q.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                disabled={answered !== null}
                className={`py-5 rounded-xl font-display font-bold text-3xl border-2 transition-all ${
                  answered === opt
                    ? opt === q.answer
                      ? "border-chart-3 bg-chart-3/20 text-chart-3"
                      : "border-destructive bg-destructive/20 text-destructive"
                    : answered !== null && opt === q.answer
                      ? "border-chart-3 bg-chart-3/10 text-chart-3"
                      : "border-border bg-card hover:border-accent/60 hover:bg-accent/10"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
