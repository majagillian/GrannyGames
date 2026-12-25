// Gemeinsame Schnittstelle: Jedes Spiel liefert genau diese Funktionen.
// Z = Zustand des Spielfelds, B = ein Spielzug (beides als JSON speicherbar).
export type Stufe = 1 | 2 | 3; // Leicht, Mittel, Schwer

export interface Spiel<Z, B> {
  id: string;
  /** Erzeugt eine nachweislich lösbare Partie. */
  neu(startwert: number, stufe: Stufe, variante?: string): Z;
  /** Führt einen Zug aus. Gibt null zurück, wenn der Zug nicht erlaubt ist. */
  zug(zustand: Z, zug: B): Z | null;
  /** Ein sinnvoller nächster Zug, oder null, wenn keiner möglich ist. */
  hinweis(zustand: Z): B | null;
  gewonnen(zustand: Z): boolean;
  /** true nur dann, wenn die Partie sicher nicht mehr zu gewinnen ist. */
  festgefahren(zustand: Z): boolean;
  /** Erspielte Helfer. Ihr Zug trägt den Namen des Jokers, damit Rückgängig ihn zurückgeben kann. */
  joker: Joker<Z, B>[];
  /** Kostenloser Ausweg aus einer festgefahrenen Lage, falls es im Spiel einen gibt. */
  mischen?(zustand: Z): B | null;
}

export interface Joker<Z, B> {
  id: string;
  titel: string;
  text: string;
  /** Der Zug, den der Joker ausführt, oder null, wenn er gerade nichts bringt. */
  zug(zustand: Z): B | null;
}
