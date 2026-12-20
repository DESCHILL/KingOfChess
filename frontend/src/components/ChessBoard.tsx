import { memo, useMemo, useState } from "react";
import type { Square } from "chess.js";
import { Chess } from "chess.js";
const CHECK_GLOW = "radial-gradient(circle closest-side, #ff2020 0%, #ef4444 50%, rgba(239,68,68,0.8) 80%, rgba(239,68,68,0.45) 100%)";
export type ChessBoardMove = { from: Square; to: Square; promotion?: string };
export const ChessBoard = memo(function ChessBoard({ chess, color, disabled, onMove }: {
    chess: Chess;
    color: "white" | "black" | null;
    disabled: boolean;
    onMove?: (move: ChessBoardMove) => void;
}) {
    const [selection, setSelection] = useState<{ from: Square; fen: string } | null>(null);
    const [promotion, setPromotion] = useState<{ from: Square; to: Square; fen: string } | null>(null);
    const { board, fen, lastMove, checkedKingSquare, gameOver } = useMemo(() => {
        const board = chess.board();
        return {
            board, fen: chess.fen(), lastMove: chess.history({ verbose: true }).at(-1),
            checkedKingSquare: chess.inCheck() ? board.flat().find(p => p?.type === "k" && p.color === chess.turn())?.square : undefined,
            gameOver: chess.isGameOver(),
        };
    }, [chess]);
    const from = selection?.fen === fen ? selection.from : null;
    const legalMoves = useMemo(() => new Set(from && !disabled ? chess.moves({ square: from, verbose: true }).map(move => move.to) : []), [chess, from, disabled]);
    const myColor = color === "white" ? "w" : "b";
    const isBlack = color === "black";
    const displayBoard = isBlack ? [...board].reverse().map(row => [...row].reverse()) : board;
    const canMove = !disabled && Boolean(onMove) && color !== null && chess.turn() === myColor && !gameOver;
    const sendMove = (move: ChessBoardMove) => {
        if (!canMove) return;
        onMove?.(move);
        setSelection(null);
        setPromotion(null);
    };
    return (<div className="w-full max-w-[512px] [view-transition-name:board]">
            {promotion?.fen === fen && canMove && <div role="group" aria-label="Chọn quân phong cấp" className="mb-3 rounded-xl border border-slate-300 bg-white p-3">
                <p className="font-semibold mb-2">Chọn quân phong cấp</p>
                <div className="grid grid-cols-4 gap-2">{([['q', 'Hậu'], ['r', 'Xe'], ['b', 'Tượng'], ['n', 'Mã']] as const).map(([piece, name]) => <button type="button" key={piece} className="room-secondary" onClick={() => sendMove({ from: promotion.from, to: promotion.to, promotion: piece })}>{name}</button>)}</div>
                <button type="button" className="mt-2 text-sm text-slate-600 underline" onClick={() => setPromotion(null)}>Hủy chọn</button>
            </div>}
            {displayBoard.map((row, i) => {
            return <div key={i} className="flex">
                    {row.map((square, j) => {
                    const fileIndex = isBlack ? 7 - j : j;
                    const rankIndex = isBlack ? i + 1 : 8 - i;
                    const squareRepresentation = (String.fromCharCode(97 + fileIndex) + "" + rankIndex) as Square;
                    const isSelected = from === squareRepresentation;
                    const isLastMove = lastMove?.from === squareRepresentation || lastMove?.to === squareRepresentation;
                    const isInCheck = checkedKingSquare === squareRepresentation;
                    return (<button type="button" aria-label={squareRepresentation} disabled={!canMove || (promotion?.fen === fen)} onClick={() => {
                            if (!canMove)
                                return;
                            if (chess.turn() !== myColor)
                                return;
                            if (square?.color === myColor) {
                                if (from === squareRepresentation) {
                                    setSelection(null);
                                    return;
                                }
                                setSelection({ from: squareRepresentation, fen });
                                return;
                            }
                            if (!from)
                                return;
                            if (!legalMoves.has(squareRepresentation)) {
                                setSelection(null);
                                return;
                            }
                            const piece = chess.get(from);
                            const isPromotion = piece?.type === "p" &&
                                (squareRepresentation[1] === "8" || squareRepresentation[1] === "1");
                            if (isPromotion) setPromotion({ from, to: squareRepresentation, fen });
                            else sendMove({ from, to: squareRepresentation });
                        }} key={j} className={`w-[12.5%] aspect-square relative focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-950 ${(i + j) % 2 === 0 ? 'bg-[#ebecd0]' : 'bg-[#739552]'}`} style={isInCheck ? { backgroundImage: CHECK_GLOW } : undefined}>
                                
                                <span className={`w-full h-full flex items-center justify-center ${isSelected ? "bg-yellow-300/70" : isLastMove ? "bg-yellow-300/40" : ""}`}>
                                    {square ? (<img className="w-[75%] h-[75%]" src={`/${square.color}${square.type}.svg`} alt={`${square.color} ${square.type}`}/>) : null}
                                </span>

                                
                                
                                {legalMoves.has(squareRepresentation) && (<span className="absolute top-0 left-0 w-full h-full flex justify-center items-center pointer-events-none">
                                        <span className="w-[25%] h-[25%] bg-slate-800 rounded-full opacity-50"></span>
                                    </span>)}
                            </button>);
                })}
                </div>;
        })}
        </div>);
});
