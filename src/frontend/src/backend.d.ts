import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type GameLevel = string;
export type Score = bigint;
export interface backendInterface {
    getLeaderboard(): Promise<Array<[Principal, Score]>>;
    getPlayerCount(): Promise<bigint>;
    getPlayerProgress(): Promise<Array<[GameLevel, Score]>>;
    saveLevelScore(level: GameLevel, score: Score): Promise<void>;
}
