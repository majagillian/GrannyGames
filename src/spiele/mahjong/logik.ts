// Mahjong-Solitär: reine Spielregeln, ohne Oberfläche.
import type { Spiel, Stufe } from '../../kern/spiel';
import { gemischt, neuerStartwert, zufallAus } from '../../kern/zufall';
import type { Zufall } from '../../kern/zufall';
import { muster } from './muster';
import type { MusterName, Platz } from './muster';

// Bild = 0 bis 37: 0-8 Kreise, 9-17 Bambus, 18-26 Zahlen, 27-30 Winde, 31-33 Drachen, 34-37 Blumen.
export interface Stein extends Platz { bild: number }
export interface Feld { muster: MusterName; steine: Stein[]; weg: boolean[] }
export interface Paar { a: number; b: number }
/** Paar wegnehmen, Joker "beliebiges Paar" oder alle übrigen Steine neu verteilen */
export type MZug = Paar | { art: 'paar'; a: number; b: number; joker: string } | { art: 'mischen'; bilder: number[]; joker?: string };

const ueberlappt = (a: Platz, b: Platz) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;

/** Frei = nichts liegt darauf, und links oder rechts ist Platz. */
export function istFrei(plaetze: readonly Platz[], weg: readonly boolean[], nr: number): boolean {
  const p = plaetze[nr];
  let links = false;
  let rechts = false;
  for (let i = 0; i < plaetze.length; i++) {
    if (i === nr || weg[i]) continue;
    const q = plaetze[i];
    if (q.z > p.z && ueberlappt(p, q)) return false;
    if (q.z === p.z && Math.abs(q.y - p.y) < 2) {
      if (q.x === p.x - 2) links = true;
      if (q.x === p.x + 2) rechts = true;
    }
  }
  return !(links && rechts);
}

export function freieSteine(f: Feld): number[] {
  return f.steine.map((_, i) => i).filter((i) => !f.weg[i] && istFrei(f.steine, f.weg, i));
}

export function freiePaare(f: Feld): Paar[] {
  const frei = freieSteine(f);
  const paare: Paar[] = [];
  frei.forEach((a, i) => frei.slice(i + 1).forEach((b) => {
    if (f.steine[a].bild === f.steine[b].bild) paare.push({ a, b });
  }));
  return paare;
}

/**
 * Baut das Feld rückwärts auf: Es werden immer zwei freie Plätze gewählt, bekommen
 * dasselbe Bild und werden weggenommen. Damit gibt es sicher einen Weg zum Sieg.
 */
export function verteile(plaetze: Platz[], zufall: Zufall, paare = paarBilder(plaetze.length / 2, zufall)): { bilder: number[]; weg: Paar[] } | null {
  const bilder = gemischt(paare, zufall);
  const ergebnis: number[] = plaetze.map(() => 0);
  const weg = plaetze.map(() => false);
  const reihenfolge: Paar[] = [];
  for (const bild of bilder) {
    const frei = gemischt(plaetze.map((_, i) => i).filter((i) => !weg[i] && istFrei(plaetze, weg, i)), zufall);
    if (frei.length < 2) return null; // Sackgasse, neuer Versuch
    for (const i of frei.slice(0, 2)) {
      ergebnis[i] = bild;
      weg[i] = true;
    }
    reihenfolge.push({ a: frei[0], b: frei[1] });
  }
  return { bilder: ergebnis, weg: reihenfolge };
}

/** Je Paar ein Bild. Volles Spiel: jedes Bild zweimal, Blumen einmal (= 72 Paare). */
function paarBilder(anzahl: number, zufall: Zufall): number[] {
  const alle = Array.from({ length: 38 }, (_, i) => i);
  if (anzahl >= 72) return alle.concat(alle.slice(0, 34));
  const wahl = gemischt(alle, zufall);
  const verschieden = Math.min(38, Math.ceil(anzahl * 0.7));
  return Array.from({ length: anzahl }, (_, i) => wahl[i % verschieden]);
}

/** Sucht einen Weg, bei dem alles verschwindet. undefined = Suchgrenze erreicht. */
function loesung(f: Feld, grenze: number): Paar | null | undefined {
  const tot = new Set<string>();
  let rest = grenze;
  const suche = (g: Feld): Paar | null | undefined => {
    const paare = freiePaare(g);
    for (const p of paare) {
      const n = nimm(g, p) as Feld;
      if (gewonnen(n)) return p;
      const s = n.weg.map((w) => (w ? 1 : 0)).join('');
      if (tot.has(s)) continue;
      if (rest-- <= 0) return undefined;
      const e = suche(n);
      if (e) return p;
      if (e === undefined) return undefined;
      tot.add(s);
    }
    return null;
  };
  return suche(f);
}

function nimm(f: Feld, { a, b }: Paar): Feld | null {
  if (a === b || !f.steine[a] || !f.steine[b] || f.weg[a] || f.weg[b]) return null;
  if (f.steine[a].bild !== f.steine[b].bild) return null;
  if (!istFrei(f.steine, f.weg, a) || !istFrei(f.steine, f.weg, b)) return null;
  const weg = f.weg.slice();
  weg[a] = weg[b] = true;
  return { ...f, weg };
}

/** Verteilt die Bilder der übrigen Steine so, dass es wieder sicher einen Weg gibt. */
function mischen(f: Feld): number[] | null {
  const da = f.steine.map((_, i) => i).filter((i) => !f.weg[i]);
  const sortiert = da.map((i) => f.steine[i].bild).sort((a, b) => a - b);
  const zufall = zufallAus(neuerStartwert());
  for (let versuch = 0; versuch < 200; versuch++) {
    const v = verteile(da.map((i) => f.steine[i]), zufall, sortiert.filter((_, i) => i % 2 === 0));
    if (!v) continue;
    const bilder = f.steine.map((s) => s.bild);
    da.forEach((i, k) => { bilder[i] = v.bilder[k]; });
    return bilder;
  }
  return null; // liegen z. B. nur noch zwei Steine übereinander, hilft Mischen nicht
}

function ziehe(f: Feld, z: MZug): Feld | null {
  if (!('art' in z)) return nimm(f, z);
  if (z.art === 'mischen') {
    const art = (l: number[]) => l.filter((_, i) => !f.weg[i]).sort((a, b) => a - b).join();
    if (z.bilder.length !== f.steine.length || art(z.bilder) !== art(f.steine.map((s) => s.bild))) return null;
    return { ...f, steine: f.steine.map((s, i) => ({ ...s, bild: z.bilder[i] })) };
  }
  const { a, b } = z;
  if (a === b || !f.steine[a] || !f.steine[b] || f.weg[a] || f.weg[b] || f.steine[a].bild !== f.steine[b].bild) return null;
  const weg = f.weg.slice();
  weg[a] = weg[b] = true;
  return { ...f, weg };
}

/** Ein Paar, von dem mindestens ein Stein noch eingeklemmt ist; sonst irgendein Paar. */
function festesPaar(f: Feld): Paar | null {
  const frei = freieSteine(f);
  let ersatz: Paar | null = null;
  for (const a of frei) {
    for (let b = 0; b < f.steine.length; b++) {
      if (b === a || f.weg[b] || f.steine[b].bild !== f.steine[a].bild) continue;
      if (frei.indexOf(b) < 0) return { a, b };
      ersatz = ersatz || { a, b };
    }
  }
  return ersatz;
}

const gewonnen = (f: Feld) => f.weg.every(Boolean);

export const mahjong: Spiel<Feld, MZug> = {
  id: 'mahjong',
  neu(startwert: number, stufe: Stufe, variante?: string) {
    const name = (variante || (stufe === 1 ? 'treppe' : 'garten')) as MusterName;
    const plaetze = muster[name].plaetze;
    const zufall = zufallAus(startwert);
    for (;;) {
      const v = verteile(plaetze, zufall);
      if (v) {
        return { muster: name, steine: plaetze.map((p, i) => ({ ...p, bild: v.bilder[i] })), weg: plaetze.map(() => false) };
      }
    }
  },
  zug: ziehe,
  hinweis: (f) => loesung(f, 400) || freiePaare(f)[0] || null,
  gewonnen,
  festgefahren: (f) => !gewonnen(f) && loesung(f, 200) === null,
  mischen(f) {
    const bilder = mischen(f);
    return bilder && { art: 'mischen', bilder };
  },
  joker: [
    {
      id: 'mischen', titel: 'Mischen', text: 'Alle übrigen Steine bekommen einen neuen Platz.',
      zug(f) {
        const bilder = mischen(f);
        return bilder && { art: 'mischen', bilder, joker: 'mischen' };
      },
    },
    {
      id: 'paar', titel: 'Paar entfernen', text: 'Zwei gleiche Steine verschwinden, auch wenn einer eingeklemmt ist.',
      zug(f) {
        const p = festesPaar(f);
        return p && { art: 'paar', ...p, joker: 'paar' };
      },
    },
  ],
};
