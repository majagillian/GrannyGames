// Eine laufende Partie: Anfangszustand plus Liste aller Züge.
// Rückgängig heißt: letzten Zug streichen. Das klappt deshalb immer bis zum Anfang,
// auch nach einem Neustart der App.
import type { Spiel, Stufe } from './spiel';

export const HINWEISE_JE_PARTIE = 5;

export interface Partie<Z = unknown, B = unknown> {
  start: Z;
  zuege: B[];
  stufe: Stufe;
  level: number;
  variante?: string;
  hinweiseVerbraucht: number;
  /** Der zuletzt gezeigte Hinweis und bei welcher Zugzahl er galt. */
  hinweis: { beiZug: number; zug: B } | null;
  sekunden: number;
  gewonnen: boolean;
}

export function neuePartie<Z, B>(
  spiel: Spiel<Z, B>, startwert: number, stufe: Stufe, level: number, variante?: string,
): Partie<Z, B> {
  return vonVorn({
    start: spiel.neu(startwert, stufe, variante), zuege: [], stufe, level, variante,
    hinweiseVerbraucht: 0, hinweis: null, sekunden: 0, gewonnen: false,
  });
}

/** Dieselbe Partie noch einmal von Anfang an. */
export function vonVorn<Z, B>(p: Partie<Z, B>): Partie<Z, B> {
  return { ...p, zuege: [], hinweiseVerbraucht: 0, hinweis: null, sekunden: 0, gewonnen: false };
}

export function zustandVon<Z, B>(spiel: Spiel<Z, B>, p: Partie<Z, B>, anzahl = p.zuege.length): Z {
  let z = p.start;
  for (let i = 0; i < anzahl; i++) {
    const naechster = spiel.zug(z, p.zuege[i]);
    if (naechster === null) return z;
    z = naechster;
  }
  return z;
}

export function ziehen<Z, B>(spiel: Spiel<Z, B>, p: Partie<Z, B>, b: B): Partie<Z, B> | null {
  if (p.gewonnen) return null;
  const danach = spiel.zug(zustandVon(spiel, p), b);
  if (danach === null) return null;
  return { ...p, zuege: p.zuege.concat([b]), hinweis: null, gewonnen: spiel.gewonnen(danach) };
}

/** Nimmt Züge zurück. Verbrauchte Hinweise kommen dadurch nicht wieder. */
export function zurueck<Z, B>(p: Partie<Z, B>, bisZug = p.zuege.length - 1): Partie<Z, B> {
  if (p.zuege.length === 0 || p.gewonnen) return p;
  return { ...p, zuege: p.zuege.slice(0, Math.max(0, bisZug)), hinweis: null };
}

/** Joker, die in diesen Zügen stecken (für die Rückgabe beim Zurücknehmen). */
export function jokerIn(zuege: unknown[]): string[] {
  return zuege.map((z) => (z as { joker?: string }).joker).filter((j): j is string => !!j);
}

export function hinweiseUebrig(p: Partie): number {
  return HINWEISE_JE_PARTIE - p.hinweiseVerbraucht;
}

/** Zeigt einen Hinweis. Wird derselbe noch einmal verlangt, kostet das nichts. */
export function hinweisHolen<Z, B>(spiel: Spiel<Z, B>, p: Partie<Z, B>): Partie<Z, B> {
  if (p.gewonnen || (p.hinweis && p.hinweis.beiZug === p.zuege.length)) return p;
  if (hinweiseUebrig(p) <= 0) return p;
  const zug = spiel.hinweis(zustandVon(spiel, p));
  if (zug === null) return p;
  return { ...p, hinweis: { beiZug: p.zuege.length, zug }, hinweiseVerbraucht: p.hinweiseVerbraucht + 1 };
}

/** Größte Zugzahl, bei der die Partie noch nicht festgefahren war. */
export function letzteGuteStelle<Z, B>(spiel: Spiel<Z, B>, p: Partie<Z, B>): number {
  let gut = 0;
  let schlecht = p.zuege.length;
  while (schlecht - gut > 1) {
    const mitte = (gut + schlecht) >> 1;
    if (spiel.festgefahren(zustandVon(spiel, p, mitte))) schlecht = mitte;
    else gut = mitte;
  }
  return gut;
}
