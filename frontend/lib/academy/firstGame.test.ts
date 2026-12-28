import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { matchStep, outcome, practicePosition, promptFor, replyControl } from "./firstGame";

const line = (uci: string) => practicePosition(uci.split(" ").map(m => ({ from: m.slice(0, 2), to: m.slice(2) })));

describe("première partie", () => {
  it("explique le contrôle du pion noir sur la position exacte", () => {
    const { board, moves } = line("e2e4 e7e5");
    expect(replyControl(board, moves.at(-1))).toEqual(["d4", "f4"]);
    expect(promptFor(board, 2)).toContain("attaque");
    board.move("Nf3");
    expect(replyControl(board, moves.at(-1))).toEqual([]);
    expect(promptFor(board, 3)).toBeNull();
  });
  it("refuse les réponses adverses illégales et distingue les promotions", () => {
    const board = new Chess("8/8/8/8/8/4K3/p7/7k b - - 0 1");
    const legal = board.moves({ verbose: true });
    const move = { from: "a2", to: "a1" };
    expect(matchStep(legal, move)).toBeUndefined();
    expect(matchStep(legal, { ...move, promotion: "n" })?.san).toBe("a1=N");
    expect(matchStep(legal, { from: "a2", to: "b2" })).toBeUndefined();
  });
  it("ne donne plus de piste après un mat", () => {
    const { board } = line("f2f3 e7e5 g2g4 d8h4");
    expect(outcome(board)).toContain("Noirs gagnent");
    expect(promptFor(board, 4)).toBeNull();
    expect(outcome(line("e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7").board)).toContain("Tu as gagné");
  });
  it("conserve l’historique de répétition et distingue le pat", () => {
    const { board } = line("g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8");
    expect(outcome(board)).toContain("répétition");
    expect(outcome(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"))).toContain("pat");
  });
  it("privilégie la protection du roi en échec", () => {
    const { board } = line("d2d4 c7c6 e2e4 d8a5");
    expect(board.inCheck()).toBe(true);
    expect(promptFor(board, 4)).toContain("échec");
  });
});
