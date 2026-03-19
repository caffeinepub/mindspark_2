import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import type { GameResult } from "../App";

const QUESTIONS = [
  { sequence: [2, 4, null, 8, 16], answer: 6, options: [5, 6, 7, 9] },
  { sequence: [1, 3, 6, null, 15], answer: 10, options: [8, 9, 10, 12] },
  { sequence: [100, 50, null, 12, 6], answer: 25, options: [20, 25, 30, 24] },
  { sequence: [3, 6, 12, null, 48], answer: 24, options: [18, 24, 36, 20] },
  { sequence: [1, 4, 9, null, 25], answer: 16, options: [12, 15, 16, 20] },
];

interface Props {
  levelId: number;
  onComplete: (result: GameResult) => void;
}

export default function NumberSequence({ levelId, onComplete }: Props) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [answered, setAnswered] = useState<number | null>(null);
  const [startTime] = useState(Date.now());
  const [done, setDone] = useState(false);

  const q = QUESTIONS[questionIndex];

  const advance = useCallback(
    (correct: boolean) => {
      if (done) return;
      const newScore = correct ? score + 20 : score;
      if (questionIndex + 1 >= QUESTIONS.length) {
        setDone(true);
        onComplete({
          levelId: `level_${levelId}`,
          levelName: "Number Sequence",
          score: newScore,
          maxScore: 100,
          timeTaken: Math.round((Date.now() - startTime) / 1000),
        });
      } else {
        setScore(newScore);
        setTimeout(() => {
          setQuestionIndex((i) => i + 1);
          setTimeLeft(10);
          setAnswered(null);
        }, 700);
      }
    },
    [done, score, questionIndex, levelId, onComplete, startTime],
  );

  useEffect(() => {
    if (answered !== null || done) return;
    if (timeLeft <= 0) {
      setAnswered(-1);
      advance(false);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, answered, done, advance]);

  function handleAnswer(opt: number) {
    if (answered !== null) return;
    setAnswered(opt);
    advance(opt === q.answer);
  }

  const timerColor =
    timeLeft > 5
      ? "text-chart-3"
      : timeLeft > 3
        ? "text-chart-4"
        : "text-destructive";

  const seqKeys = q.sequence.map((_, i) => `seq-q${questionIndex}-p${i}`);

  return (
    <div className="max-w-xl mx-auto">
      <div
        data-ocid="game.timer.panel"
        className="flex items-center justify-between mb-6 glass-card rounded-xl px-5 py-3 border border-border"
      >
        <div className="text-sm text-muted-foreground">
          Q {questionIndex + 1}/{QUESTIONS.length}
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
          key={questionIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          data-ocid="game.canvas_target"
        >
          <div className="glass-card rounded-2xl p-8 border border-border mb-6">
            <p className="text-sm text-muted-foreground text-center mb-5">
              Complete the sequence:
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {q.sequence.map((n, i) => (
                <div
                  key={seqKeys[i]}
                  className={`w-14 h-14 rounded-xl flex items-center justify-center font-display font-bold text-2xl border-2 ${
                    n === null
                      ? "border-primary neon-border-purple bg-primary/10 neon-text-purple"
                      : "border-border bg-card text-foreground"
                  }`}
                >
                  {n === null ? "?" : n}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt) => (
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
                      : "border-border bg-card hover:border-primary/60 hover:bg-primary/10"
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
