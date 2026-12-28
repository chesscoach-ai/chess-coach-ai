import type { Square } from "chess.js";

/** Original, fixed instructional positions. These are not engine recommendations. */
export type AcademyLesson = {
  id: string;
  title: string;
  fen: string;
  rule: string;
  task: string;
  from: Square;
  to: Square;
  hint: string;
  success: string;
  goal?: "checkmate";
};

export const ACADEMY_LESSONS: readonly AcademyLesson[] = [
  {
    id: "pawn-step",
    title: "Ton premier déplacement",
    fen: "7k/8/8/8/8/8/4P3/K7 w - - 0 1",
    rule: "Le pion blanc avance droit devant lui, jamais en arrière.",
    task: "Déplace ton pion de e2 vers e3.",
    from: "e2", to: "e3",
    hint: "Touche le pion blanc en e2, puis la case juste au-dessus.",
    success: "Bien joué ! Tu as avancé ton pion d’une case. Les Blancs jouent en premier.",
  },
  {
    id: "pawn-double",
    title: "Deux cases pour commencer",
    fen: "7k/8/8/8/8/8/4P3/K7 w - - 0 1",
    rule: "Depuis sa case de départ, un pion peut avancer d’une ou deux cases si le chemin est libre.",
    task: "Avance le pion de e2 à e4.",
    from: "e2", to: "e4",
    hint: "Le pion peut franchir e3 et arriver en e4, car les deux cases sont libres.",
    success: "Exact. Ce double pas est possible uniquement depuis la case de départ.",
  },
  {
    id: "pawn-capture",
    title: "Prendre une pièce",
    fen: "7k/8/8/3p4/4P3/8/8/K7 w - - 0 1",
    rule: "Le pion avance tout droit, mais prend une pièce adverse en diagonale, une case devant lui.",
    task: "Prends le pion noir en d5 avec ton pion en e4.",
    from: "e4", to: "d5",
    hint: "Cette fois, avance d’une case en diagonale vers la gauche.",
    success: "Bien vu ! La pièce noire quitte le plateau. C’est une prise.",
  },
  {
    id: "rook",
    title: "La tour trace des lignes",
    fen: "7k/8/8/8/3R4/8/8/K7 w - - 0 1",
    rule: "La tour se déplace horizontalement ou verticalement, aussi loin que le chemin est libre.",
    task: "Déplace la tour blanche de d4 vers d7.",
    from: "d4", to: "d7",
    hint: "Reste sur la colonne d : tu avances de trois cases.",
    success: "La tour a parcouru une ligne droite. Elle ne saute pas par-dessus les pièces.",
  },
  {
    id: "bishop",
    title: "Le fou suit les diagonales",
    fen: "k7/7p/8/8/3B4/8/8/K7 w - - 0 1",
    rule: "Le fou se déplace en diagonale, sans franchir une pièce. Il reste sur des cases de la même couleur.",
    task: "Amène ton fou de d4 vers g7.",
    from: "d4", to: "g7",
    hint: "Suis la diagonale d4, e5, f6, g7.",
    success: "Exact ! Ton fou a avancé en diagonale et reste sur une case de la même couleur.",
  },
  {
    id: "knight",
    title: "Le saut du cavalier",
    fen: "7k/7p/8/8/3N4/8/8/K7 w - - 0 1",
    rule: "Le cavalier se déplace en L : deux cases dans un sens, puis une perpendiculairement. Il peut sauter les pièces.",
    task: "Déplace ton cavalier de d4 vers f5.",
    from: "d4", to: "f5",
    hint: "Deux cases vers la droite, puis une vers le haut.",
    success: "C’est le mouvement en L du cavalier. Nox a un faible pour cette pièce !",
  },
  {
    id: "queen",
    title: "La dame combine les directions",
    fen: "k7/8/8/8/3Q4/8/8/K7 w - - 0 1",
    rule: "La dame combine les déplacements de la tour et du fou : lignes droites et diagonales libres.",
    task: "Déplace ta dame de d4 vers g7.",
    from: "d4", to: "g7",
    hint: "Comme avec le fou, suis la diagonale jusqu’en g7.",
    success: "Exact ! La dame peut aussi partir tout droit, sans sauter les pièces.",
  },
  {
    id: "king",
    title: "Protège ton roi",
    fen: "7k/8/5p2/8/3K4/8/8/8 w - - 0 1",
    rule: "Le roi se déplace d’une case dans toutes les directions, mais ne peut pas aller sur une case attaquée.",
    task: "Déplace ton roi de d4 vers e4, en sécurité.",
    from: "d4", to: "e4",
    hint: "Le pion noir en f6 attaque e5. Choisis e4, juste à droite de ton roi.",
    success: "Bien joué : e4 n’est pas attaquée. Le roi doit toujours rester en sécurité.",
  },
  {
    id: "checkmate",
    title: "Ton premier échec et mat",
    fen: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1",
    rule: "Un roi est en échec quand il est attaqué. Si aucun coup légal ne le sauve, c’est un échec et mat : la partie prend fin.",
    task: "Déplace ta dame de g6 vers g7 pour faire mat.",
    from: "g6", to: "g7",
    hint: "Ton roi en f6 protège g7. La dame en g7 attaquera le roi noir et contrôlera ses cases de fuite.",
    success: "Échec et mat ! La dame attaque le roi noir, ton roi la protège, et les Noirs n’ont aucun coup légal.",
    goal: "checkmate",
  },
] as const;
