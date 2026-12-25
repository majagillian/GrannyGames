// Memory: reine Spielregeln. Aufgedeckte Karten bleiben offen liegen, bis die nächste angetippt wird. Kein Zeitdruck.
import type { Spiel } from '../../kern/spiel';
import { gemischt, zufallAus } from '../../kern/zufall';

export const BILDER = 18;
export interface Tafel {
  karten: number[]; // Bildnummer je Platz
  offen: number[]; // aufgedeckte, noch nicht gefundene Karten (höchstens zwei)
  gefunden: boolean[];
}
export type EZug = { karte: number } | { a: number; b: number; joker: string };

const partner = (t: Tafel, i: number) => t.karten.findIndex((b, j) => j !== i && b === t.karten[i]);
/** Liegt genau eine Karte offen, wird ihr Partner gesucht. */
export const wartet = (t: Tafel) => (t.offen.length === 1 ? t.offen[0] : null);

function finde(t: Tafel, a: number, b: number): Tafel {
  const gefunden = t.gefunden.slice();
  gefunden[a] = gefunden[b] = true;
  return { ...t, gefunden, offen: [] };
}

export const memory: Spiel<Tafel, EZug> = {
  id: 'memory',
  neu(startwert, stufe, variante) {
    const zufall = zufallAus(startwert);
    const paare = Number(variante) || [6, 10, 15][stufe - 1];
    const bilder = gemischt(Array.from({ length: BILDER }, (_, i) => i), zufall).slice(0, paare);
    const karten = gemischt(bilder.concat(bilder), zufall);
    return { karten, offen: [], gefunden: karten.map(() => false) };
  },
  zug(t, z) {
    if ('joker' in z) {
      return z.a !== z.b && t.karten[z.a] === t.karten[z.b] && t.gefunden[z.a] === false && t.gefunden[z.b] === false ? finde(t, z.a, z.b) : null;
    }
    const i = z.karte;
    if (t.gefunden[i] !== false) return null; // schon gefunden oder kein Platz
    const erste = wartet(t);
    if (erste === i) return null;
    if (erste === null) return { ...t, offen: [i] };
    return t.karten[erste] === t.karten[i] ? finde(t, erste, i) : { ...t, offen: [erste, i] };
  },
  hinweis(t) {
    const erste = wartet(t);
    if (erste !== null) return { karte: partner(t, erste) };
    const i = t.gefunden.indexOf(false);
    return i < 0 ? null : { karte: i };
  },
  gewonnen: (t) => t.gefunden.every(Boolean),
  festgefahren: () => false,
  joker: [{
    id: 'paar', titel: 'Paar aufdecken', text: 'Die App findet ein Paar für dich.',
    zug(t) {
      const erste = wartet(t);
      const a = erste !== null ? erste : t.gefunden.indexOf(false);
      return a < 0 ? null : { a, b: partner(t, a), joker: 'paar' };
    },
  }],
};
