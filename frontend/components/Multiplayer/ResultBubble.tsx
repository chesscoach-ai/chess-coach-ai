import NoxAvatar from "@/components/Nox/NoxAvatar";
import { reaction } from "@/lib/multiplayer/reaction";
import type { GameResult, PlayerColor } from "@/lib/multiplayer/types";
import styles from "./ResultBubble.module.css";

const lines = {
  win: ["Victoire !", "Bravo ! On revoit ta partie ensemble ?"],
  loss: ["Défaite", "Je reste avec toi. On reprend à ton rythme ?"],
  draw: ["Partie nulle", "Un demi-point chacun. On revoit la partie ?"],
  shared: ["Échec et mat !", "Bravo à vous deux ! On revoit le mat ?"],
  neutral: ["Partie terminée", "Je suis là pour la revue."],
};

export default function ResultBubble({ result, side, hasMoves = true }: {
  result: GameResult | null;
  side?: PlayerColor;
  hasMoves?: boolean;
}) {
  const mood = reaction(result, side);
  const [title, line] = lines[mood];
  return (
    <div role="status" data-reaction={mood} className={styles.bubble}>
      <div aria-hidden="true" className={styles.avatar}>
        <NoxAvatar size="compact" showState={false} state={mood === "win" ? "success" : "idle"} />
      </div>
      <div>
        <p className="text-sm font-black">Nox · {title}</p>
        <p className="text-sm leading-5 text-slate-100">{hasMoves ? line : "Aucun coup à revoir."}</p>
      </div>
    </div>
  );
}
