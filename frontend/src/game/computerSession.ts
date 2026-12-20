import { Chess } from "chess.js";
import type { Level } from "./computerEngine";

export type ComputerSession = { pgn: string; color: "white" | "black"; level: Level; started: boolean; resigned: boolean; round: number };
export const newComputerSession = (): ComputerSession => ({ pgn: "", color: "white", level: "easy", started: false, resigned: false, round: 1 });
export function parseComputerSession(raw: string | null): ComputerSession {
    try {
        if (!raw) return newComputerSession();
        const value = JSON.parse(raw);
        if (!value || typeof value.pgn !== "string" || value.pgn.length > 100000 || !["white", "black"].includes(value.color) || !["easy", "medium", "hard"].includes(value.level) || typeof value.started !== "boolean" || typeof value.resigned !== "boolean" || !Number.isSafeInteger(value.round) || value.round < 1) return newComputerSession();
        const game = new Chess();
        if (value.pgn) game.loadPgn(value.pgn);
        return { pgn: value.pgn, color: value.color, level: value.level, started: value.started, resigned: value.resigned, round: value.round };
    } catch { return newComputerSession(); }
}
