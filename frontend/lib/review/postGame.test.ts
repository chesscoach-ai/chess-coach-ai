import { replayMove, replaySolution } from "./replay";
import { ChessEngine } from "@/services/chess/ChessEngine";
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import type { MoveReviewResponse } from "@/services/api/ApiService";
import { postGameReview, reviewLimit } from "./postGame";

function fixture(line = "e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#", start?: string) {
  const board = new Chess(start);
  const moves = line.split(" ").map(san => {
    const m = board.move(san);
    return { san: m.san, uci: m.lan, from: m.from, to: m.to, fenBefore: m.before, fenAfter: m.after };
  });
  const reviews: MoveReviewResponse[] = moves.map(m => ({
    played_move: m.uci, played_move_san: m.san, played_move_piece: "",
    best_move: m.uci, best_move_san: m.san, best_move_piece: "",
    is_best_move: true, evaluation_before: 0, evaluation_before_type: "centipawn",
    evaluation_after: 0, evaluation_after_type: "centipawn", evaluation_loss: 0,
    classification: "excellent", classification_label: "", explanation: "",
    best_variation: [m.san], best_variation_uci: [m.uci],
    played_move_gives_check: false, played_move_is_capture: false,
    played_move_is_castling: false, played_move_is_promotion: false,
  }));
  function mistake(index: number, uci: string, loss = 1.5) {
    const best = new Chess(moves[index].fenBefore).move(uci);
    Object.assign(reviews[index], {
      best_move: best.lan, best_move_san: best.san, best_variation_uci: [best.lan],
      classification: loss > 2 ? "blunder" : "mistake", is_best_move: false,
      evaluation_before: 0.5, evaluation_after: 0.5 - loss, evaluation_loss: loss,
    });
  }
  return { moves, reviews, mistake };
}

describe("Revue après la partie", () => {
  it("compare les pertes déjà orientées au joueur, jamais leur valeur absolue", () => {
    const { moves, reviews, mistake } = fixture();
    mistake(2, "g1f3");
    mistake(3, "g8f6", 2.5);
    expect(postGameReview(moves, reviews, "white")).toMatchObject({ index: 2, side: "Blancs", loss: 1.5 });
    expect(postGameReview(moves, reviews)).toMatchObject({ index: 3, side: "Noirs", loss: 2.5 });
    reviews[3].evaluation_after = 3;
    expect(postGameReview(moves, reviews, "black").state).toBe("none");
    reviews[2].classification = "good";
    expect(postGameReview(moves, reviews).state).toBe("none");
  });
  it("isole un mat concédé sans convertir sa distance en pions", () => {
    const { moves, reviews, mistake } = fixture();
    mistake(5, "g7g6", 1000);
    Object.assign(reviews[5], { evaluation_after_type: "mate", evaluation_after: -1 });
    expect(postGameReview(moves, reviews)).toMatchObject({
      index: 5, side: "Noirs", loss: null, concept: "king_safety", alternative: "pion de g7 à g6",
    });
    reviews[5].evaluation_after = 1;
    expect(postGameReview(moves, reviews).state).toBe("none");
  });
  it("refuse un résultat périmé, une variante incohérente ou un coup inventé", () => {
    const { moves, reviews, mistake } = fixture();
    mistake(5, "g7g6");
    reviews[5].best_variation_uci = ["b2b4"];
    expect(postGameReview(moves, reviews).state).toBe("partial");
    reviews[5].best_move = "g7g3";
    reviews[5].best_variation_uci = ["g7g3"];
    expect(postGameReview(moves, reviews).state).toBe("partial");
    mistake(5, "g7g6");
    reviews[5].played_move = "a7a5";
    expect(postGameReview(moves, reviews).state).toBe("partial");
  });
  it("distingue données manquantes, partie courte, limite et absence de tournant", () => {
    const { moves, reviews } = fixture();
    expect(postGameReview(moves, {}).state).toBe("partial");
    expect(postGameReview(moves.slice(0, 4), reviews).state).toBe("short");
    expect(postGameReview(moves, reviews).state).toBe("none");
    expect(postGameReview(Array(reviewLimit + 1).fill(moves[0]), {}).state).toBe("limit");
    reviews[1].evaluation_loss = NaN;
    expect(postGameReview(moves, reviews).state).toBe("partial");
  });
  it("nomme le roque légal", () => {
    const { moves, reviews, mistake } = fixture("e4 e5 Nf3 Nc6 Bc4 Bc5 d3");
    mistake(6, "e1g1");
    expect(postGameReview(moves, reviews)).toMatchObject({ alternative: "Petit roque · roi de e1 à g1" });
  });
  it("respecte la pièce de promotion proposée", () => {
    const { moves, reviews, mistake } = fixture("Kb2 Kg7 Ka3 Kh6 Kb4 Kg5 a8=N", "7k/P7/8/8/8/8/8/K7 w - - 0 1");
    mistake(6, "a7a8q");
    expect(postGameReview(moves, reviews)).toMatchObject({ alternative: "pion de a7 à a8, promotion en dame" });
  });
});

it("conserve un PGN nul après un import invalide sans inventer de tournant", () => {
  const engine = new ChessEngine();
  expect(engine.loadPGN("1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 1/2-1/2")).toBe(true);
  expect(engine.loadPGN("1. e5")).toBe(false);
  expect(engine.getResult()).toBe("1/2-1/2");
  const { moves, reviews } = fixture("Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8");
  expect(postGameReview(moves, reviews).state).toBe("none");
});

describe("rejouer une alternative vérifiée", () => {
  function blackMoment() {
    const { moves, reviews, mistake } = fixture();
    mistake(5, "g7g6");
    const result = postGameReview(moves, reviews, "black");
    if (result.state !== "moment") throw new Error(result.state);
    return result;
  }

  it("distingue illégal, autre légal et solution, sans modifier la position noire", () => {
    const moment = blackMoment();
    expect(moment.turn).toBe("b");
    expect(replayMove(moment, "g7", "g4").kind).toBe("illegal");
    expect(replayMove(moment, "g8", "f6").kind).toBe("other");
    const expected = new Chess(moment.fen).move("g6").after;
    expect(replayMove(moment, "g7", "g6")).toEqual({ kind: "verified", fen: expected });
    expect(replaySolution(moment)).toBe(expected);
    expect(new Chess(moment.fen).get("g7")?.color).toBe("b");
  });

  it("rejette les positions et solutions périmées ou illégales", () => {
    const m = blackMoment();
    for (const change of [{ fen: "invalid" }, { fen: new Chess().fen() }, { solution: "g7g5" }, { solution: "g7g3" }, { solution: "g7g6q" }]) {
      expect(replaySolution({ ...m, ...change })).toBeNull();
    }
  });

  it("attend le choix de promotion et vérifie le suffixe UCI", () => {
    const { moves, reviews, mistake } = fixture("Kb2 Kg7 Ka3 Kh6 Kb4 Kg5 a8=N", "7k/P7/8/8/8/8/8/K7 w - - 0 1");
    mistake(6, "a7a8q");
    const m = postGameReview(moves, reviews);
    if (m.state !== "moment") throw new Error(m.state);
    expect(replayMove(m, "a7", "a8").kind).toBe("promotion");
    expect(replayMove(m, "a7", "a8", "n").kind).toBe("other");
    expect(replayMove(m, "a7", "a8", "q").kind).toBe("verified");
  });
});
