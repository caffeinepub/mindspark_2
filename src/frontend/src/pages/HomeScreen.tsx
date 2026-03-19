import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Lock, Star, Trophy, Unlock, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  useLeaderboard,
  usePlayerCount,
  usePlayerProgress,
} from "../hooks/useQueries";

const LEVELS = [
  {
    id: 1,
    name: "Memory Match",
    description: "Find all pairs before time runs out",
    color: "purple",
    icon: "🧠",
    maxScore: 600,
  },
  {
    id: 2,
    name: "Number Sequence",
    description: "Complete the missing pattern",
    color: "cyan",
    icon: "🔢",
    maxScore: 100,
  },
  {
    id: 3,
    name: "Pattern Recognition",
    description: "Find what belongs in the grid",
    color: "green",
    icon: "🎨",
    maxScore: 100,
  },
  {
    id: 4,
    name: "Quick Math",
    description: "Solve arithmetic at lightning speed",
    color: "orange",
    icon: "⚡",
    maxScore: 120,
  },
  {
    id: 5,
    name: "Word Unscramble",
    description: "Unravel the hidden word",
    color: "purple",
    icon: "📝",
    maxScore: 100,
  },
];

const colorMap = {
  purple: {
    border: "neon-border-purple",
    text: "neon-text-purple",
    badge: "bg-primary/20 text-primary border-primary/40",
  },
  cyan: {
    border: "neon-border-cyan",
    text: "neon-text-cyan",
    badge: "bg-accent/20 text-accent border-accent/40",
  },
  green: {
    border: "neon-border-green",
    text: "neon-text-green",
    badge: "bg-chart-3/20 text-chart-3 border-chart-3/40",
  },
  orange: {
    border: "",
    text: "text-chart-4",
    badge: "bg-chart-4/20 text-chart-4 border-chart-4/40",
  },
};

interface Props {
  onStartGame: (levelId: number) => void;
}

export default function HomeScreen({ onStartGame }: Props) {
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const { data: progress = [] } = usePlayerProgress();
  const { data: playerCount = BigInt(0) } = usePlayerCount();
  const { data: leaderboard = [] } = useLeaderboard();

  const progressMap = new Map<string, number>();
  for (const [level, score] of progress) {
    progressMap.set(level, Number(score));
  }

  function isUnlocked(levelId: number): boolean {
    if (levelId === 1) return true;
    const prevScore = progressMap.get(`level_${levelId - 1}`) ?? 0;
    return prevScore >= 40;
  }

  function getBestScore(levelId: number): number | null {
    const s = progressMap.get(`level_${levelId}`);
    return s !== undefined ? s : null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen flex flex-col"
    >
      <header className="flex items-center justify-between px-6 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center">
            <Zap
              className="w-5 h-5"
              style={{ color: "oklch(0.65 0.28 300)" }}
            />
          </div>
          <span className="font-display font-bold text-xl neon-text-purple">
            MindSpark
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Users className="w-4 h-4" />
            <span>{Number(playerCount).toLocaleString()} players</span>
          </div>
          <Dialog open={leaderboardOpen} onOpenChange={setLeaderboardOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                data-ocid="home.leaderboard.button"
                className="flex items-center gap-2 px-4 py-2 rounded-lg glass-card border neon-border-cyan text-accent hover:bg-accent/10 transition-colors text-sm font-medium"
              >
                <Trophy className="w-4 h-4" />
                Leaderboard
              </button>
            </DialogTrigger>
            <DialogContent className="glass-card border-border max-w-md">
              <DialogHeader>
                <DialogTitle className="font-display neon-text-cyan flex items-center gap-2">
                  <Trophy className="w-5 h-5" /> Leaderboard
                </DialogTitle>
              </DialogHeader>
              {leaderboard.length === 0 ? (
                <div
                  data-ocid="leaderboard.empty_state"
                  className="text-center py-10 text-muted-foreground"
                >
                  <Trophy className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p>No scores yet. Be the first!</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {leaderboard.slice(0, 10).map(([principal, score], i) => (
                    <li
                      key={principal.toString()}
                      className="flex items-center justify-between px-4 py-2 rounded-lg bg-muted/30"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono font-bold text-sm w-6 ${i === 0 ? "text-chart-4" : "text-muted-foreground"}`}
                        >
                          #{i + 1}
                        </span>
                        <span className="text-sm font-mono text-muted-foreground truncate max-w-[140px]">
                          {principal.toString().slice(0, 8)}...
                        </span>
                      </div>
                      <span className="font-display font-bold neon-text-purple">
                        {Number(score)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <section className="text-center pt-14 pb-8 px-6">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <h1 className="font-display font-bold text-5xl md:text-7xl mb-4 leading-none">
            <span className="neon-text-purple">Mind</span>
            <span className="neon-text-cyan">Spark</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-lg mx-auto">
            Five levels. Infinite challenges. Only your mind can unlock them
            all.
          </p>
        </motion.div>
      </section>

      <main className="flex-1 px-4 md:px-8 pb-16">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {LEVELS.map((level, i) => {
            const unlocked = isUnlocked(level.id);
            const bestScore = getBestScore(level.id);
            const colors = colorMap[level.color as keyof typeof colorMap];
            const completed = bestScore !== null && bestScore > 0;

            return (
              <motion.div
                key={level.id}
                data-ocid={`home.level.card.${level.id}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
                onClick={() => unlocked && onStartGame(level.id)}
                className={`relative glass-card rounded-xl p-6 border transition-all duration-200 ${
                  unlocked
                    ? `cursor-pointer hover:scale-[1.02] ${colors.border}`
                    : "opacity-50 cursor-not-allowed border-border"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">{level.icon}</span>
                  <div className="flex items-center gap-2">
                    {completed && (
                      <Badge className={`text-xs ${colors.badge} border`}>
                        <Star className="w-3 h-3 mr-1" />
                        {bestScore}
                      </Badge>
                    )}
                    {unlocked ? (
                      <Unlock className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </div>
                <div className="mb-1">
                  <span className="text-xs font-mono text-muted-foreground">
                    LVL {level.id}
                  </span>
                </div>
                <h3
                  className={`font-display font-bold text-xl mb-1 ${colors.text}`}
                >
                  {level.name}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {level.description}
                </p>
                {!unlocked && (
                  <div className="absolute inset-0 rounded-xl flex items-end justify-center pb-5">
                    <span className="text-xs text-muted-foreground">
                      Complete Level {level.id - 1} to unlock
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </main>

      <footer className="text-center py-5 text-muted-foreground text-sm border-t border-border">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </motion.div>
  );
}
