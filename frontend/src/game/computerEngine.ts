import { Chess, type Move, type PieceSymbol } from "chess.js";

export type Level = "easy" | "medium" | "hard";
export type BoardMove = { from: string; to: string; promotion?: string };
const values: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const settings = { easy: { depth: 1, nodes: 800 }, medium: { depth: 2, nodes: 4000 }, hard: { depth: 3, nodes: 16000 } };

function evaluate(game: Chess) {
    let score = 0;
    for (const piece of game.board().flat()) {
        if (!piece) continue;
        const file = piece.square.charCodeAt(0) - 97;
        const rank = Number(piece.square[1]) - 1;
        const center = 7 - Math.abs(file - 3.5) - Math.abs(rank - 3.5);
        const advance = piece.color === "w" ? rank : 7 - rank;
        const position = piece.type === "p" ? advance * 8 + center * 2 : piece.type === "n" || piece.type === "b" ? center * 10 : center * 2;
        score += (values[piece.type] + position) * (piece.color === "w" ? 1 : -1);
    }
    return score * (game.turn() === "w" ? 1 : -1);
}

function ordered(game: Chess) {
    const priority = (move: Move) => (move.captured ? values[move.captured] * 10 - values[move.piece] : 0) + (move.promotion ? values[move.promotion] : 0) + (move.san.includes("+") ? 30 : 0);
    return game.moves({ verbose: true }).sort((a, b) => priority(b) - priority(a));
}

export function chooseComputerMove(pgn: string, level: Level): BoardMove | null {
    const game = new Chess();
    if (pgn) game.loadPgn(pgn);
    if (game.isGameOver()) return null;
    const config = settings[level];
    let nodes = 0;
    const search = (depth: number, alpha: number, beta: number, ply: number): number => {
        nodes++;
        if (game.isCheckmate()) return -100000 + ply;
        if (game.isDraw()) return 0;
        if (depth <= 0 || nodes >= config.nodes) return evaluate(game);
        let best = -Infinity;
        for (const move of ordered(game)) {
            game.move(move);
            const score = -search(depth - 1, -beta, -alpha, ply + 1);
            game.undo();
            best = Math.max(best, score);
            alpha = Math.max(alpha, score);
            if (alpha >= beta || nodes >= config.nodes) break;
        }
        return best;
    };
    const moves = ordered(game);
    let bestMove = moves[0];
    for (let depth = 1; depth <= config.depth; depth++) {
        let bestScore = -Infinity;
        let candidate = bestMove;
        let complete = true;
        for (const move of moves) {
            if (nodes >= config.nodes) { complete = false; break; }
            game.move(move);
            const score = -search(depth - 1, -Infinity, -bestScore, 1);
            game.undo();
            if (score > bestScore) { bestScore = score; candidate = move; }
        }
        if (complete) bestMove = candidate;
        else break;
    }
    return bestMove ? { from: bestMove.from, to: bestMove.to, ...(bestMove.promotion ? { promotion: bestMove.promotion } : {}) } : null;
}
