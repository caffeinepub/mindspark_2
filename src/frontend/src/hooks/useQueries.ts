import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { GameLevel, Score } from "../backend";
import { useActor } from "./useActor";

export function useLeaderboard() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlayerCount() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["playerCount"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getPlayerCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlayerProgress() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["playerProgress"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPlayerProgress();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveLevelScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      level,
      score,
    }: { level: GameLevel; score: Score }) => {
      if (!actor) return;
      return actor.saveLevelScore(level, score);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playerProgress"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}
