import { performance } from "node:perf_hooks";
import { Chess } from "chess.js";
import { RoomManager } from "../dist/RoomManager.js";
import { FAMOUS_GAME } from "../../frontend/src/data/famousGame.ts";

// In-memory workload: no SQL Server, accounts or live rooms are touched.
const roomCount = 3, spectators = 8, ticks = 20;
const board = new Chess();
for (const move of FAMOUS_GAME.moves.slice(0, 40)) board.move(move);
const pgn = board.pgn();
const now = 1000000;
const rooms = Array.from({ length: roomCount }, (_, index) => ({
    code: `BENCH${index}`, gameId: `game-${index}`, mode: "room",
    white: { id: `white-${index}`, username: "White" },
    black: { id: `black-${index}`, username: "Black" },
    members: [`white-${index}`, `black-${index}`, ...Array.from({ length: spectators }, (_, i) => `viewer-${index}-${i}`)],
    status: "playing", pgn, result: null, round: 1, revision: 1,
    minutes: 10, whiteMs: 600000, blackMs: 600000, turnAt: now,
    offline: {}, restart: [], createdAt: now, updatedAt: now,
}));
const manager = new RoomManager({
    load: async () => structuredClone(rooms), save: async () => {}, remove: async () => {},
}, () => now);
await manager.initialize();
let messages = 0;
for (const room of rooms) for (const id of room.members) {
    await manager.connect({ id, username: id, isGuest: false }, { readyState: 1, send() { messages++; } });
}
await manager.tick();
messages = 0;
const started = performance.now();
for (let tick = 0; tick < ticks; tick++) await manager.tick();
console.log(JSON.stringify({
    rooms: roomCount, spectatorsPerRoom: spectators, plies: 40, ticks, messages,
    durationMs: Number((performance.now() - started).toFixed(2)), node: process.version,
}, null, 2));
