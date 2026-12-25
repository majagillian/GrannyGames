// Solitär (Klondike): reine Spielregeln, ohne Oberfläche.
import type { Spiel, Stufe } from '../../kern/spiel';
import { gemischt, zufallAus } from '../../kern/zufall';
import { einfachGewinnbar, einfacherZug, loese } from './loeser';

// Karte = Zahl 0 bis 51. Farbe = Karte / 13 (Kreuz, Pik, Herz, Karo), Wert = Rest (0 = Ass, 12 = König).
export type Karte = number;
export const farbe = (k: Karte) => Math.floor(k / 13);
export const wert = (k: Karte) => k % 13;
export const istRot = (k: Karte) => k >= 26;

export interface Spalte { zu: Karte[]; offen: Karte[] }
export interface Tisch {
  ziehen: 1 | 3;
  stapel: Karte[]; // verdeckt, oberste Karte am Ende
  ablage: Karte[]; // offen, oberste Karte am Ende
  ziele: number[]; // je Farbe: Anzahl der abgelegten Karten
  spalten: Spalte[];
  /** Zusätzliches freies Feld (Joker): fehlt, ist leer (null) oder hält eine Karte. */
  frei?: Karte | null;
}

/** 'stapel' = Karte ziehen (oder Ablage umdrehen, wenn der Stapel leer ist). */
export type Ort = { art: 'ablage' } | { art: 'spalte'; nr: number } | { art: 'ziel'; nr: number } | { art: 'frei' };
export type Zug =
  | { art: 'stapel' }
  | { art: 'freifeld'; joker: string }
  | { art: 'karte'; von: Ort; anzahl: number; nach: Ort };

export function passtAufZiel(t: Tisch, k: Karte): boolean {
  return t.ziele[farbe(k)] === wert(k);
}

export function passtAufSpalte(s: Spalte, k: Karte): boolean {
  if (s.offen.length === 0) return s.zu.length === 0 && wert(k) === 12;
  const unten = s.offen[s.offen.length - 1];
  return istRot(unten) !== istRot(k) && wert(unten) === wert(k) + 1;
}

/** Die Karten, die ein Zug bewegen würde (leer, wenn nicht möglich). */
export function kartenVon(t: Tisch, von: Ort, anzahl: number): Karte[] {
  if (anzahl < 1) return [];
  if (von.art === 'ablage') return anzahl === 1 ? t.ablage.slice(-1) : [];
  if (von.art === 'ziel') {
    return anzahl === 1 && t.ziele[von.nr] > 0 ? [von.nr * 13 + t.ziele[von.nr] - 1] : [];
  }
  if (von.art === 'frei') return anzahl === 1 && typeof t.frei === 'number' ? [t.frei] : [];
  const s = t.spalten[von.nr];
  return s && anzahl <= s.offen.length ? s.offen.slice(-anzahl) : [];
}

export function ziehe(t: Tisch, z: Zug): Tisch | null {
  if (z.art === 'stapel') {
    if (t.stapel.length > 0) {
      const n = Math.min(t.ziehen, t.stapel.length);
      const rest = t.stapel.slice(0, t.stapel.length - n);
      return { ...t, stapel: rest, ablage: t.ablage.concat(t.stapel.slice(-n).reverse()) };
    }
    if (t.ablage.length === 0) return null;
    return { ...t, stapel: t.ablage.slice().reverse(), ablage: [] };
  }

  if (z.art === 'freifeld') return t.frei === undefined ? { ...t, frei: null } : null;

  const karten = kartenVon(t, z.von, z.anzahl);
  if (karten.length === 0) return null;
  const erste = karten[0];
  if (z.nach.art === 'ablage') return null;
  if (z.nach.art === 'frei') {
    if (t.frei !== null || karten.length !== 1 || z.von.art === 'frei') return null;
  } else if (z.nach.art === 'ziel') {
    if (z.von.art === 'ziel' || karten.length !== 1 || z.nach.nr !== farbe(erste) || !passtAufZiel(t, erste)) return null;
  } else {
    if (z.von.art === 'spalte' && z.von.nr === z.nach.nr) return null;
    const s = t.spalten[z.nach.nr];
    if (!s || !passtAufSpalte(s, erste)) return null;
  }

  const neu: Tisch = { ...t, ziele: t.ziele.slice(), spalten: t.spalten.slice() };
  if (z.von.art === 'ablage') neu.ablage = t.ablage.slice(0, -1);
  else if (z.von.art === 'ziel') neu.ziele[z.von.nr]--;
  else if (z.von.art === 'frei') neu.frei = null;
  else {
    const s = t.spalten[z.von.nr];
    let offen = s.offen.slice(0, s.offen.length - z.anzahl);
    let zu = s.zu;
    if (offen.length === 0 && zu.length > 0) { // verdeckte Karte aufdecken
      offen = [zu[zu.length - 1]];
      zu = zu.slice(0, -1);
    }
    neu.spalten[z.von.nr] = { zu, offen };
  }
  if (z.nach.art === 'frei') neu.frei = erste;
  else if (z.nach.art === 'ziel') neu.ziele[z.nach.nr]++;
  else {
    const s = neu.spalten[z.nach.nr];
    neu.spalten[z.nach.nr] = { zu: s.zu, offen: s.offen.concat(karten) };
  }
  return neu;
}

export const gewonnen = (t: Tisch) => t.ziele.every((n) => n === 13);

/** Ziele, die für diese Karte wirklich etwas bringen. */
export function sinnvolleZiele(t: Tisch, von: Ort, anzahl: number): Ort[] {
  const karten = kartenVon(t, von, anzahl);
  if (karten.length === 0) return [];
  const ziele: Ort[] = [];
  if (von.art !== 'ziel' && anzahl === 1 && passtAufZiel(t, karten[0])) {
    ziele.push({ art: 'ziel', nr: farbe(karten[0]) });
  }
  let leereGenannt = false;
  t.spalten.forEach((s, nr) => {
    if (von.art === 'spalte' && von.nr === nr) return;
    if (!passtAufSpalte(s, karten[0])) return;
    if (s.offen.length === 0) {
      // König von einer leeren Spalte in die nächste zu legen bringt nichts;
      // mehrere leere Spalten sind gleichwertig.
      const quelle = von.art === 'spalte' ? t.spalten[von.nr] : null;
      if (leereGenannt || (quelle && quelle.zu.length === 0 && quelle.offen.length === anzahl)) return;
      leereGenannt = true;
    }
    ziele.push({ art: 'spalte', nr });
  });
  return ziele;
}

/** Alles liegt offen: Der Rest lässt sich sicher von allein ablegen. */
export function sicherGewonnen(t: Tisch): boolean {
  if (gewonnen(t) || t.spalten.some((s) => s.zu.length > 0)) return false;
  return t.ziehen === 1 || t.stapel.length + t.ablage.length === 0;
}

/** Nächster Zug beim automatischen Ablegen. */
export function ablegeZug(t: Tisch): Zug | null {
  for (let nr = 0; nr < 7; nr++) {
    const offen = t.spalten[nr].offen;
    if (offen.length && passtAufZiel(t, offen[offen.length - 1])) {
      return { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach: { art: 'ziel', nr: farbe(offen[offen.length - 1]) } };
    }
  }
  if (typeof t.frei === 'number' && passtAufZiel(t, t.frei)) {
    return { art: 'karte', von: { art: 'frei' }, anzahl: 1, nach: { art: 'ziel', nr: farbe(t.frei) } };
  }
  const oben = t.ablage[t.ablage.length - 1];
  if (oben !== undefined && passtAufZiel(t, oben)) {
    return { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: { art: 'ziel', nr: farbe(oben) } };
  }
  return t.stapel.length + t.ablage.length > 0 ? { art: 'stapel' } : null;
}

export function geben(startwert: number, ziehen: 1 | 3): Tisch {
  const karten = gemischt(Array.from({ length: 52 }, (_, i) => i), zufallAus(startwert));
  const spalten: Spalte[] = [];
  for (let i = 0; i < 7; i++) {
    const zu = karten.splice(0, i);
    spalten.push({ zu, offen: karten.splice(0, 1) });
  }
  return { ziehen, stapel: karten, ablage: [], ziele: [0, 0, 0, 0], spalten };
}

// So viele Stellungen prüft der Löser höchstens.
const PRUEFTIEFE_NEU = 1500;
const PRUEFTIEFE_HINWEIS = 6000;
const PRUEFTIEFE_FEST = 3000;

export const solitaer: Spiel<Tisch, Zug> = {
  id: 'solitaer',
  // Leicht: eine Karte ziehen, gewinnbar schon mit einfachem Spiel ohne Vorausdenken.
  // Mittel: eine Karte ziehen, vom Löser geprüft. Schwer: drei Karten ziehen, geprüft.
  neu(startwert: number, stufe: Stufe) {
    const zufall = zufallAus(startwert);
    for (;;) {
      const t = geben(Math.floor(zufall() * 4294967296), stufe === 3 ? 3 : 1);
      if (stufe === 1 ? einfachGewinnbar(t) : loese(t, PRUEFTIEFE_NEU).art === 'geloest') return t;
    }
  },
  zug: ziehe,
  hinweis(t) {
    if (gewonnen(t)) return null;
    // Führt schon die einfache Spielweise zum Sieg, ist ihr nächster Zug auch am leichtesten zu verstehen.
    if (einfachGewinnbar(t)) return einfacherZug(t) || { art: 'stapel' };
    const e = loese(t, PRUEFTIEFE_HINWEIS);
    if (e.art === 'geloest') return e.zuege[0];
    // Kein sicherer Weg gefunden: wenigstens einen brauchbaren Zug zeigen.
    const orte: Ort[] = t.spalten.map((_, nr): Ort => ({ art: 'spalte', nr })).concat([{ art: 'ablage' }, { art: 'frei' }]);
    for (const von of orte) {
      const anzahl = von.art === 'spalte' ? t.spalten[von.nr].offen.length : 1;
      const ziele = sinnvolleZiele(t, von, anzahl);
      if (ziele.length) return { art: 'karte', von, anzahl, nach: ziele[0] };
    }
    return t.stapel.length + t.ablage.length > 0 ? { art: 'stapel' } : null;
  },
  gewonnen,
  festgefahren: (t) => !gewonnen(t) && loese(t, PRUEFTIEFE_FEST).art === 'unloesbar',
  joker: [{
    id: 'freifeld', titel: 'Freies Feld', text: 'Du bekommst einen zusätzlichen Platz, auf dem du eine Karte ablegen kannst.',
    zug: (t) => (t.frei === undefined ? { art: 'freifeld', joker: 'freifeld' } : null),
  }],
};
