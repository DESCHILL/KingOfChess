import { useEffect, useState } from "react";
import { Button } from "./Button";
import type { ReactNode } from "react";
export type GameResult = {
    winner: "white" | "black" | null;
    reason: string;
};
export type PanelStatus = "connecting" | "idle" | "searching" | "playing" | "over";
const DRAW_REASONS: Record<string, string> = {
    stalemate: "By stalemate.",
    repetition: "By threefold repetition.",
    insufficient_material: "Neither side can checkmate.",
    fifty_moves: "By the 50-move rule.",
};
function resultText(result: GameResult, color: "white" | "black" | null) {
    if (result.reason === "connection_lost") {
        return { title: "Connection lost.", subtitle: "Your connection dropped, so the game ended." };
    }
    if (result.winner === null) {
        return { title: "Draw.", subtitle: DRAW_REASONS[result.reason] ?? "The game is a draw." };
    }
    if (result.reason === "opponent_left") {
        return { title: "Opponent left.", subtitle: "You win." };
    }
    return { title: "Checkmate.", subtitle: result.winner === color ? "You win." : "You lose." };
}
function SearchTimer() {
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(id);
    }, []);
    const minutes = Math.floor(seconds / 60);
    const secs = String(seconds % 60).padStart(2, "0");
    return <p className="mt-1 text-sm text-slate-500 tabular-nums">{minutes}:{secs}</p>;
}
export const GamePanel = ({ status, color, isMyTurn, moveNumber, result, onFindMatch, children }: {
    status: PanelStatus;
    color: "white" | "black" | null;
    isMyTurn: boolean;
    moveNumber: number;
    result: GameResult | null;
    onFindMatch: () => void;
    children?: ReactNode;
}) => {
    const ended = result ? resultText(result, color) : null;
    return (<aside className="w-full lg:w-[22rem] min-h-[340px] pointer-events-auto rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-300/40 p-8 flex flex-col justify-center">

            {status === "connecting" && (<div className="flex flex-col items-center text-center">
                    <div className="w-10 h-10 border-2 border-emerald-600 border-t-transparent rounded-full motion-safe:animate-spin"/>
                    <p className="mt-6 text-lg text-slate-800">Connecting to the server</p>
                    <p className="mt-2 text-sm text-slate-600 max-w-xs">
                        If it was asleep, this can take up to a minute.
                    </p>
                </div>)}

            {status === "idle" && (<div>
                    <h2 className="font-display text-5xl font-bold text-slate-950 leading-none">Ready to play?</h2>
                    <p className="mt-4 text-slate-600 leading-relaxed">
                        You'll be paired with the next player who's looking for a game.
                    </p>
                    <div className="mt-8">
                        <Button onClick={onFindMatch}>Find a match</Button>
                    </div>
                </div>)}

            {status === "searching" && (<div className="flex flex-col items-center text-center">
                    <img src="/wn.svg" alt="" className="w-16 h-16 motion-safe:animate-pulse"/>
                    <p className="mt-6 text-lg text-slate-800">Finding an opponent</p>
                    <SearchTimer />
                </div>)}

            {status === "playing" && (<div>
                    <div className="flex items-center gap-3 text-slate-600">
                        <img src={color === "white" ? "/wk.svg" : "/bk.svg"} alt="" className="w-8 h-8"/>
                        <span>You're playing {color}</span>
                    </div>
                    
                    <div className="mt-10 grid">
                        <h2 aria-hidden={!isMyTurn} className={`[grid-area:1/1] font-display text-6xl font-bold leading-none text-slate-950 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${isMyTurn ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
                            Your move.
                        </h2>
                        <h2 aria-hidden={isMyTurn} className={`[grid-area:1/1] font-display text-6xl font-bold leading-none text-slate-500 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${isMyTurn ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"}`}>
                            Their move.
                        </h2>
                    </div>
                    <p className="mt-6 text-sm text-slate-500 tabular-nums">Move {moveNumber}</p>
                </div>)}

            {status === "over" && ended && (<div>
                    <h2 className="font-display text-5xl font-bold text-slate-950 leading-none">{ended.title}</h2>
                    <p className="mt-4 text-lg text-slate-700">{ended.subtitle}</p>
                </div>)}
            {children}
        </aside>);
};
