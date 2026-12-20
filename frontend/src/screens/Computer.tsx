import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import { ChessBoard } from "../components/ChessBoard";
import { SiteNav } from "../components/SiteNav";
import { newComputerSession, parseComputerSession, type ComputerSession } from "../game/computerSession";
import type { BoardMove, Level } from "../game/computerEngine";

const storageKey = "kingofchess-computer";
const levels: Record<Level, string> = { easy: "Dễ", medium: "Vừa", hard: "Khó" };

export const Computer = () => {
    const [session, setSession] = useState<ComputerSession>(() => {
        try { return parseComputerSession(sessionStorage.getItem(storageKey)); }
        catch { return newComputerSession(); }
    });
    const [error, setError] = useState("");
    const [storageError, setStorageError] = useState("");
    const [retry, setRetry] = useState(0);
    const [confirm, setConfirm] = useState<"restart" | "resign" | null>(null);
    const chess = useMemo(() => { const game = new Chess(); if (session.pgn) game.loadPgn(session.pgn); return game; }, [session.pgn]);
    const finished = session.resigned || chess.isGameOver();
    const humanTurn = chess.turn() === (session.color === "white" ? "w" : "b");
    const thinking = session.started && !finished && !humanTurn;

    useEffect(() => {
        const persist = () => {
            try { sessionStorage.setItem(storageKey, JSON.stringify(session)); }
            catch { setStorageError("Trình duyệt không cho lưu ván. Ván này sẽ không được khôi phục khi tải lại trang."); }
        };
        const timer = setTimeout(persist, 0);
        window.addEventListener("pagehide", persist);
        return () => { clearTimeout(timer); window.removeEventListener("pagehide", persist); };
    }, [session]);

    useEffect(() => {
        if (!thinking) return;
        let active = true;
        let worker: Worker | undefined;
        let timeout: ReturnType<typeof setTimeout> | undefined;
        const fail = () => { if (active) setError("Máy chưa trả lời. Bấm Thử lại để tiếp tục ván."); worker?.terminate(); clearTimeout(timeout); };
        try {
            worker = new Worker(new URL("../game/computer.worker.ts", import.meta.url), { type: "module" });
            worker.onmessage = (event: MessageEvent<{ move?: BoardMove; error?: string }>) => {
                if (!active) return;
                clearTimeout(timeout);
                worker?.terminate();
                if (!event.data.move || event.data.error) { fail(); return; }
                const next = new Chess();
                if (session.pgn) next.loadPgn(session.pgn);
                try { next.move(event.data.move); }
                catch { fail(); return; }
                setSession(current => current.pgn === session.pgn && current.round === session.round && !current.resigned ? { ...current, pgn: next.pgn() } : current);
            };
            worker.onerror = fail;
            timeout = setTimeout(fail, 15000);
            worker.postMessage({ pgn: session.pgn, level: session.level });
        } catch { fail(); }
        return () => { active = false; clearTimeout(timeout); worker?.terminate(); };
    }, [thinking, session.pgn, session.level, session.round, retry]);

    const status = !session.started ? "Sẵn sàng bắt đầu" : session.resigned ? "Bạn đã đầu hàng · Máy thắng" : chess.isCheckmate() ? (humanTurn ? "Máy thắng · Chiếu hết" : "Bạn thắng · Chiếu hết") : chess.isStalemate() ? "Hòa · Hết nước đi hợp lệ" : chess.isThreefoldRepetition() ? "Hòa · Lặp lại vị trí ba lần" : chess.isInsufficientMaterial() ? "Hòa · Không đủ quân chiếu hết" : chess.isDraw() ? "Ván cờ hòa" : error ? "Máy tạm dừng" : thinking ? "Máy đang suy nghĩ…" : `Lượt của bạn${chess.inCheck() ? " · Đang bị chiếu" : ""}`;
    const restart = () => { setError(""); setConfirm(null); setSession(current => ({ ...current, pgn: "", resigned: false, started: false, round: current.round + 1 })); };

    return <div className="app-shell pb-12"><SiteNav />
        <main className="max-w-6xl mx-auto px-5 pt-10">
            <h1 className="text-3xl font-bold">Chơi với máy</h1>
            <p className="text-slate-600 mt-3 mb-7">Luyện tập với ba mức độ, không cần đăng nhập. Chọn quân và bắt đầu ván mới.</p>
            <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-8 items-start">
                <section className="flex flex-col items-center gap-4">
                    <p role="status" className="font-semibold text-center">{status}</p>
                    <ChessBoard key={`${session.round}-${session.color}`} board={chess.board()} chess={chess} setBoard={() => {}} socket={null} color={session.color} disabled={!session.started || finished || thinking} onMove={move => {
                        if (!session.started || finished || !humanTurn) return;
                        const next = new Chess();
                        if (session.pgn) next.loadPgn(session.pgn);
                        try { next.move(move); setError(""); setSession(current => ({ ...current, pgn: next.pgn() })); }
                        catch { setError("Nước đi không hợp lệ. Hãy chọn lại quân."); }
                    }} />
                    <p className="text-sm text-slate-600">Ván {session.round} · Bạn cầm quân {session.color === "white" ? "trắng" : "đen"} · Mức {levels[session.level]}</p>
                </section>
                <aside className="rounded-2xl border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-semibold">Thiết lập ván đấu</h2>
                    <fieldset disabled={session.started} className="mt-5"><legend className="text-sm mb-3">Chọn quân</legend><div className="grid grid-cols-2 gap-3">{(["white", "black"] as const).map(color => <button key={color} aria-pressed={session.color === color} onClick={() => setSession(current => ({ ...current, color }))} className={`rounded-xl border py-3 disabled:cursor-not-allowed ${session.color === color ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-300"}`}>{color === "white" ? "♔ Trắng" : "♚ Đen"}</button>)}</div></fieldset>
                    <label htmlFor="computer-level" className="block mt-5 mb-3 text-sm">Độ khó</label>
                    <select id="computer-level" disabled={session.started} value={session.level} onChange={event => setSession(current => ({ ...current, level: event.target.value as Level }))} className="room-input disabled:opacity-60">{Object.entries(levels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
                    {!session.started ? <button className="room-primary mt-6" onClick={() => { setError(""); setSession(current => ({ ...current, started: true })); }}>Bắt đầu ván</button> : <>
                        <button className="room-primary mt-6" onClick={() => finished ? restart() : setConfirm("restart")}>Đấu trận mới</button>
                        {!finished && <button className="room-secondary mt-3" onClick={() => setConfirm("resign")}>Đầu hàng</button>}
                    </>}
                    {confirm && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3" role="group" aria-label="Xác nhận thao tác"><p className="text-sm text-amber-900">{confirm === "restart" ? "Bỏ ván hiện tại để chọn lại quân và bắt đầu ván mới?" : "Bạn muốn đầu hàng ván này?"}</p><div className="flex gap-2 mt-3"><button className="room-secondary" onClick={() => { if (confirm === "restart") restart(); else { setSession(current => ({ ...current, resigned: true })); setConfirm(null); setError(""); } }}>Đồng ý</button><button className="room-secondary" onClick={() => setConfirm(null)}>Hủy</button></div></div>}
                    {error && <div role="alert" className="mt-4 text-amber-800"><p>{error}</p>{thinking && <button className="room-secondary mt-2" onClick={() => { setError(""); setRetry(value => value + 1); }}>Thử lại</button>}</div>}
                    {storageError && <p role="alert" className="mt-4 text-sm text-amber-800">{storageError}</p>}
                    <p className="text-sm text-slate-600 mt-5">Ván luyện tập không tính giờ, được giữ trong tab này khi tải lại trang. Ván đấu máy chưa lưu vào lịch sử tài khoản trên máy chủ.</p>
                    <h3 className="font-semibold mt-5 mb-2">Nước đi</h3>
                    <p className="max-h-48 overflow-auto text-sm font-mono leading-7 break-words">{chess.history().map((move, i) => `${i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ""}${move}`).join(" ") || "Chưa có nước đi"}</p>
                </aside>
            </div>
        </main>
    </div>;
};
