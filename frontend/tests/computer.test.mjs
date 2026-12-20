import { test } from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { chooseComputerMove } from "../src/game/computerEngine.ts";
import { newComputerSession, parseComputerSession } from "../src/game/computerSession.ts";

test("computer returns legal moves for both colors at every level", () => {
    for (const level of ["easy", "medium", "hard"]) {
        const game = new Chess();
        for (let ply = 0; ply < 4; ply++) {
            const before = game.pgn();
            const move = chooseComputerMove(before, level);
            assert.ok(move);
            assert.doesNotThrow(() => game.move(move));
        }
        assert.equal(game.history().length, 4);
    }
});

test("computer takes immediate checkmate and does not move after game over", () => {
    for (const level of ["easy", "medium", "hard"]) {
        const game = new Chess();
        for (const move of ["f3", "e5", "g4"]) game.move(move);
        game.move(chooseComputerMove(game.pgn(), level));
        assert.equal(game.isCheckmate(), true);
        assert.equal(chooseComputerMove(game.pgn(), level), null);
    }
    const drawn = new Chess("8/8/8/8/8/8/8/K1k5 w - - 0 1");
    assert.equal(chooseComputerMove(drawn.pgn(), "hard"), null);
});

test("computer handles promotion and preserves repetition history", () => {
    const promotion = new Chess("7k/P7/8/8/8/8/8/7K w - - 0 1");
    const move = chooseComputerMove(promotion.pgn(), "medium");
    assert.equal(move.promotion, "q");
    assert.doesNotThrow(() => promotion.move(move));
    const repeated = new Chess();
    for (const move of ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8"]) repeated.move(move);
    assert.equal(chooseComputerMove(repeated.pgn(), "medium"), null);
});

test("saved computer game restores moves, side, difficulty and resignation", () => {
    const game = new Chess(); game.move("e4"); game.move("e5");
    const saved = { pgn: game.pgn(), color: "black", level: "hard", started: true, resigned: true, round: 3 };
    assert.deepEqual(parseComputerSession(JSON.stringify(saved)), saved);
    for (const raw of [null, "bad json", "null", "{}", JSON.stringify({ ...saved, pgn: "bad moves" }), JSON.stringify({ ...saved, level: "invalid" })]) {
        assert.deepEqual(parseComputerSession(raw), newComputerSession());
    }
});
