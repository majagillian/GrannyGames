// Sudoku in drei Größen: reine Spielregeln, ohne Oberfläche.
import type { Spiel, Stufe } from '../../kern/spiel';
import { gemischt, zufallAus } from '../../kern/zufall';
import type { Zufall } from '../../kern/zufall';

export interface Gitter {
  n: number; // 4, 6 oder 9
  vorgabe: number[]; // 0 = leer
  werte: number[];
  notizen: number[]; // je Feld eine Bitmaske: Bit 1 für die Eins und so weiter
  loesung: number[];
}
export type SZug =
  | { art: 'zahl'; feld: number; zahl: number; joker?: string } // Zahl 0 löscht das Feld samt Notizen
  | { art: 'notiz'; feld: number; zahl: number };

export const blockBreite = (n: number) => (n === 4 ? 2 : 3);
export const blockHoehe = (n: number) => (n === 9 ? 3 : 2);

const nachbarn: { [n: number]: number[][] } = {};
/** Alle Felder in derselben Zeile, Spalte oder im selben Block. */
export function nachbarnVon(n: number): number[][] {
  if (nachbarn[n]) return nachbarn[n];
  const bb = blockBreite(n), bh = blockHoehe(n);
  const block = (i: number) => Math.floor(Math.floor(i / n) / bh) * n + Math.floor((i % n) / bb);
  const alle = Array.from({ length: n * n }, (_, i) => i);
  nachbarn[n] = alle.map((i) => alle.filter((j) => j !== i && (i % n === j % n || Math.floor(i / n) === Math.floor(j / n) || block(i) === block(j))));
  return nachbarn[n];
}

export function moeglich(n: number, werte: number[], feld: number): number[] {
  let maske = 0;
  for (const j of nachbarnVon(n)[feld]) maske |= 1 << werte[j];
  const liste: number[] = [];
  for (let z = 1; z <= n; z++) if (!(maske & (1 << z))) liste.push(z);
  return liste;
}

/** Zählt Lösungen, hört bei "grenze" auf. Füllt "werte" mit der letzten gefundenen, wenn grenze 1 ist. */
export function zaehleLoesungen(n: number, werte: number[], grenze: number, zufall?: Zufall): number {
  let feld = -1;
  let beste: number[] = [];
  for (let i = 0; i < werte.length; i++) {
    if (werte[i]) continue;
    const m = moeglich(n, werte, i);
    if (m.length === 0) return 0;
    if (feld < 0 || m.length < beste.length) { feld = i; beste = m; }
    if (m.length === 1) break;
  }
  if (feld < 0) return 1;
  let summe = 0;
  for (const z of zufall ? gemischt(beste, zufall) : beste) {
    werte[feld] = z;
    summe += zaehleLoesungen(n, werte, grenze - summe, zufall);
    if (summe >= grenze) {
      if (!zufall) werte[feld] = 0;
      return summe;
    }
  }
  werte[feld] = 0;
  return summe;
}

/** Ein Feld, dessen Zahl sich ohne Raten ergibt: nur eine Zahl passt, oder die Zahl passt nur hier. */
export function sichererSchritt(n: number, werte: number[]): { feld: number; zahl: number } | null {
  const offen = werte.map((_, i) => i).filter((i) => !werte[i]);
  const m = offen.map((i) => moeglich(n, werte, i));
  for (let k = 0; k < offen.length; k++) if (m[k].length === 1) return { feld: offen[k], zahl: m[k][0] };
  const bb = blockBreite(n), bh = blockHoehe(n);
  const gruppe = [(i: number) => Math.floor(i / n), (i: number) => i % n, (i: number) => Math.floor(Math.floor(i / n) / bh) * n + Math.floor((i % n) / bb)];
  for (const g of gruppe) {
    for (let k = 0; k < offen.length; k++) {
      for (const z of m[k]) {
        if (!offen.some((j, l) => l !== k && g(j) === g(offen[k]) && m[l].indexOf(z) >= 0)) return { feld: offen[k], zahl: z };
      }
    }
  }
  return null;
}

function ohneRatenLoesbar(n: number, start: number[]): boolean {
  const w = start.slice();
  for (;;) {
    const s = sichererSchritt(n, w);
    if (!s) return w.every(Boolean);
    w[s.feld] = s.zahl;
  }
}

// So viele Zahlen bleiben mindestens stehen: [Leicht, Mittel, Schwer]
const VORGABEN: { [n: number]: number[] } = { 4: [7, 6, 5], 6: [18, 15, 12], 9: [44, 36, 29] };

function erzeuge(n: number, stufe: Stufe, zufall: Zufall): Gitter {
  const loesung = Array.from({ length: n * n }, () => 0);
  zaehleLoesungen(n, loesung, 1, zufall);
  const vorgabe = loesung.slice();
  let uebrig = n * n;
  for (const i of gemischt(vorgabe.map((_, k) => k), zufall)) {
    if (uebrig <= VORGABEN[n][stufe - 1]) break;
    const merke = vorgabe[i];
    vorgabe[i] = 0;
    // Leicht und Mittel gehen immer ohne Raten. Schwer hat nur eine einzige Lösung.
    const gut = stufe === 3 ? zaehleLoesungen(n, vorgabe.slice(), 2) === 1 : ohneRatenLoesbar(n, vorgabe);
    if (gut) uebrig--;
    else vorgabe[i] = merke;
  }
  return { n, vorgabe, werte: vorgabe.slice(), notizen: vorgabe.map(() => 0), loesung };
}

const gewonnen = (g: Gitter) => g.werte.every((w, i) => w === g.loesung[i]);

export const sudoku: Spiel<Gitter, SZug> = {
  id: 'sudoku',
  neu: (startwert, stufe, variante) => erzeuge(Number(variante) || (stufe === 1 ? 6 : 9), stufe, zufallAus(startwert)),
  zug(g, z) {
    if (g.vorgabe[z.feld] !== 0 || z.zahl < 0 || z.zahl > g.n) return null; // auch für unbekannte Felder
    const notizen = g.notizen.slice();
    if (z.art === 'notiz') {
      if (z.zahl === 0 || g.werte[z.feld]) return null;
      notizen[z.feld] ^= 1 << z.zahl;
      return { ...g, notizen };
    }
    if (z.zahl === g.werte[z.feld] && (z.zahl !== 0 || !notizen[z.feld])) return null;
    const werte = g.werte.slice();
    werte[z.feld] = z.zahl;
    notizen[z.feld] = 0;
    // Erledigte Notizen in Zeile, Spalte und Block verschwinden von selbst.
    if (z.zahl) nachbarnVon(g.n)[z.feld].forEach((i) => { notizen[i] &= ~(1 << z.zahl); });
    return { ...g, werte, notizen };
  },
  hinweis(g) {
    // Zuerst eine falsche Zahl berichtigen, sonst das nächste Feld, das sich sicher ergibt.
    const falsch = g.werte.findIndex((w, i) => w !== 0 && w !== g.loesung[i]);
    if (falsch >= 0) return { art: 'zahl', feld: falsch, zahl: g.loesung[falsch] };
    const s = sichererSchritt(g.n, g.werte);
    if (s) return { art: 'zahl', ...s };
    const leer = g.werte.indexOf(0);
    return leer < 0 ? null : { art: 'zahl', feld: leer, zahl: g.loesung[leer] };
  },
  gewonnen,
  festgefahren: () => false, // jede Zahl lässt sich jederzeit ändern
  joker: [{
    id: 'aufdecken', titel: 'Feld aufdecken', text: 'Die App trägt für dich eine richtige Zahl ein.',
    zug(g) {
      const h = sudoku.hinweis(g);
      return h && h.art === 'zahl' ? { ...h, joker: 'aufdecken' } : null;
    },
  }],
};
