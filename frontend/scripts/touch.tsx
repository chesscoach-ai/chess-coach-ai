import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Chessboard } from "react-chessboard";
import { ACADEMY_LESSONS } from "../lib/academy/curriculum";
import { evaluateAcademyMove } from "../lib/academy/rules";

function Touch() {
  const [step, change] = useState(0);
  const [fen, finish] = useState("");
  const [message, say] = useState("");
  const [selected, select] = useState(false);
  const lesson = ACADEMY_LESSONS[step];
  function attempt(from: string, to: string, drag: boolean) {
    if (fen) return false;
    select(false);
    const result = evaluateAcademyMove(lesson, from, to);
    if (result.kind !== "correct") {
      say(result.kind === "illegal" ? "Coup impossible. Réessaie." : "Coup légal. Essaie la case demandée.");
      return false;
    }
    if (drag !== Boolean(step)) {
      say(step ? "Essaie maintenant en glissant le pion." : "Essaie en deux pressions séparées.");
      return false;
    }
    finish(result.fen);
    say(step ? "Glisser réussi. Les deux gestes fonctionnent." : "Double sélection réussie. Passe au glisser.");
    return true;
  }
  return <main>
    <div><small>NOX · TEST HORS LIGNE</small>
      <h1>{step ? "2 / 2 · Glisser" : "1 / 2 · Toucher"}</h1>
      <p>{step ? "Glisse le pion de e2 à e4." : "Touche le pion en e2, puis la case e3."}</p>
    </div>
    <section aria-label="Échiquier"><Chessboard key={step} options={{
      position: fen || lesson.fen, showAnimations: false, allowDrawingArrows: false,
      canDragPiece: ({ square }) => !fen && square === lesson.from,
      onPieceDrop: ({ sourceSquare, targetSquare }) => !!targetSquare && attempt(sourceSquare, targetSquare, true),
      onSquareClick: ({ square }) => {
        if (fen) return;
        if (square === lesson.from) { select(true); say("Pion sélectionné."); }
        else if (selected) attempt(lesson.from, square, false);
        else say("Commence en e2.");
      },
      squareStyles: selected ? { e2: { backgroundColor: "#fbbf24" } } : {},
      darkSquareStyle: { backgroundColor: "#556988" },
      lightSquareStyle: { backgroundColor: "#e1e9fa" },
    }} /></section>
    <div><p role="status">{message || "Aucun compte. Aucun résultat enregistré."}</p>
      <button onClick={() => { change(fen && !step ? 1 : 0); finish(""); say(""); select(false); }}>
        {fen && !step ? "Tester le glisser" : "Recommencer"}
      </button>
    </div>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Touch />);
