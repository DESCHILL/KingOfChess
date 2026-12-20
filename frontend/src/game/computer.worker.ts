import { chooseComputerMove, type Level } from "./computerEngine";

self.onmessage = (event: MessageEvent<{ pgn: string; level: Level }>) => {
    try { self.postMessage({ move: chooseComputerMove(event.data.pgn, event.data.level) }); }
    catch { self.postMessage({ error: "Máy chưa tính được nước đi. Hãy thử lại." }); }
};
