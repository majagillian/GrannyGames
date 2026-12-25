// Wortsuche: reine Spielregeln. Erster und letzter Buchstabe werden angetippt.
import type { Spiel, Stufe } from '../../kern/spiel';
import { gemischt, zufallAus } from '../../kern/zufall';
import type { Zufall } from '../../kern/zufall';
import { THEMEN } from './woerter';

export interface Wort { wort: string; von: number; bis: number }
export interface Suche { n: number; thema: string; buchstaben: string; woerter: Wort[]; gefunden: boolean[] }
export interface WZug { von: number; bis: number; joker?: string }

const FUELLUNG = 'EEEEENNNNRRRIIISSSTTTAAAHHDDUULLGGMMKKBBWWFFZZPPVÄÖÜ';
const NICHT_ZUFAELLIG = ['ARSCH', 'FICK', 'HURE', 'NAZI', 'HITLER', 'SEX', 'NUTTE', 'KREBS', 'MORD', 'TOD', 'SARG'];
const ALLE_RICHTUNGEN = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

/** Alle Felder von einem Feld zum anderen, falls sie auf einer Linie liegen. */
export function linie(n: number, von: number, bis: number): number[] {
  const x = von % n, y = Math.floor(von / n);
  const dx = (bis % n) - x, dy = Math.floor(bis / n) - y;
  const laenge = Math.max(Math.abs(dx), Math.abs(dy));
  if (laenge === 0 || (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy))) return [];
  return Array.from({ length: laenge + 1 }, (_, i) => (y + (dy / laenge) * i) * n + x + (dx / laenge) * i);
}

/** Wie oft ein Wort im Gitter steht, in allen acht Richtungen. */
export function wieOft(n: number, buchstaben: string[] | string, wort: string): number {
  let zahl = 0;
  for (let i = 0; i < n * n; i++) {
    if (buchstaben[i] !== wort[0]) continue;
    for (const [dx, dy] of ALLE_RICHTUNGEN) {
      const ex = (i % n) + dx * (wort.length - 1), ey = Math.floor(i / n) + dy * (wort.length - 1);
      if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue;
      let k = 1;
      while (k < wort.length && buchstaben[i + k * (dy * n + dx)] === wort[k]) k++;
      if (k === wort.length) zahl++;
    }
  }
  return zahl;
}

function versuche(stufe: Stufe, zufall: Zufall): Suche | null {
  const n = [6, 7, 8][stufe - 1];
  const anzahl = [5, 7, 9][stufe - 1];
  const richtungen = ALLE_RICHTUNGEN.slice(0, [2, 3, 4][stufe - 1]); // Leicht nur waagerecht und senkrecht, nie rückwärts
  const thema = THEMEN[Math.floor(zufall() * THEMEN.length)];
  const liste: string[] = [];
  for (const w of gemischt(thema.woerter, zufall)) {
    if (w.length <= n && liste.length < anzahl && !liste.some((l) => l.indexOf(w) >= 0 || w.indexOf(l) >= 0)) liste.push(w);
  }
  liste.sort((a, b) => b.length - a.length); // lange Wörter zuerst, sie brauchen am meisten Platz
  const feld: string[] = Array.from({ length: n * n }, () => '');
  const woerter: Wort[] = [];
  for (const wort of liste) {
    let gelegt = false;
    for (let v = 0; v < 120 && !gelegt; v++) {
      const [dx, dy] = richtungen[Math.floor(zufall() * richtungen.length)];
      const von = Math.floor(zufall() * n * n);
      const ex = (von % n) + dx * (wort.length - 1), ey = Math.floor(von / n) + dy * (wort.length - 1);
      if (ex < 0 || ey < 0 || ex >= n || ey >= n) continue;
      const weg = linie(n, von, ey * n + ex);
      if (weg.some((f, i) => feld[f] !== '' && feld[f] !== wort[i])) continue;
      weg.forEach((f, i) => { feld[f] = wort[i]; });
      woerter.push({ wort, von, bis: ey * n + ex });
      gelegt = true;
    }
    if (!gelegt) return null;
  }
  for (let v = 0; v < 20; v++) {
    const voll = feld.map((b) => b || FUELLUNG[Math.floor(zufall() * FUELLUNG.length)]);
    if (woerter.every((w) => wieOft(n, voll, w.wort) === 1) && !NICHT_ZUFAELLIG.some((w) => wieOft(n, voll, w))) {
      woerter.sort((a, b) => a.wort.localeCompare(b.wort));
      return { n, thema: thema.name, buchstaben: voll.join(''), woerter, gefunden: woerter.map(() => false) };
    }
  }
  return null;
}

const offenes = (s: Suche) => {
  const i = s.gefunden.indexOf(false);
  return i < 0 ? null : { von: s.woerter[i].von, bis: s.woerter[i].bis };
};

export const wortsuche: Spiel<Suche, WZug> = {
  id: 'wortsuche',
  neu(startwert, stufe) {
    const zufall = zufallAus(startwert);
    for (;;) {
      const s = versuche(stufe, zufall);
      if (s) return s;
    }
  },
  zug(s, z) {
    const i = s.woerter.findIndex((w) => (w.von === z.von && w.bis === z.bis) || (w.von === z.bis && w.bis === z.von));
    if (i < 0 || s.gefunden[i]) return null;
    const gefunden = s.gefunden.slice();
    gefunden[i] = true;
    return { ...s, gefunden };
  },
  hinweis: offenes,
  gewonnen: (s) => s.gefunden.every(Boolean),
  festgefahren: () => false,
  joker: [{
    id: 'wort', titel: 'Wort finden', text: 'Die App findet ein Wort für dich.',
    zug(s) { const w = offenes(s); return w && { ...w, joker: 'wort' }; },
  }],
};
