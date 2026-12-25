// Alles, was die App sich merkt, mit Versionsnummer.
import type { Partie } from '../kern/partie';
import type { Stufe } from '../kern/spiel';

export const DATENVERSION = 1;
export type Schriftgroesse = 'normal' | 'gross' | 'sehrgross';

export interface Schwierigkeit { stufe: Stufe; steigend: boolean }
export interface Einstellungen {
  schwierigkeit: Schwierigkeit;
  /** Abweichende Schwierigkeit je Spiel. */
  jeSpiel: { [spiel: string]: Schwierigkeit | undefined };
  schrift: Schriftgroesse;
  augenfreundlich: boolean;
  kontrast: boolean;
  ruhigeHand: boolean;
  grosseKarten: boolean;
  vierFarben: boolean;
  steinZiffern: boolean;
  abdunkeln: boolean;
  sudokuFehler: boolean;
  toene: boolean;
  vibration: boolean;
  animationen: boolean;
  uhr: boolean;
  hand: 'rechts' | 'links';
}
export interface Statistik { gewonnen: number; punkte: number; level: number; gespielt: number }
export interface Spielstand {
  partien: { [spiel: string]: Partie | undefined };
  statistik: { [spiel: string]: Statistik | undefined };
  erfolge: string[];
  /** Erspielte Joker: Spiel -> Joker -> Anzahl */
  joker: { [spiel: string]: { [joker: string]: number } | undefined };
  zuletzt: string | null;
}
export interface Daten extends Spielstand {
  version: number;
  name: string;
  eingerichtet: boolean;
  regelnGesehen: string[];
  einstellungen: Einstellungen;
  /** Gelöschter Spielstand, damit sich das Zurücksetzen rückgängig machen lässt. */
  geloescht: Spielstand | null;
}

export const leererSpielstand = (): Spielstand => ({ partien: {}, statistik: {}, erfolge: [], joker: {}, zuletzt: null });
export const leereStatistik = (): Statistik => ({ gewonnen: 0, punkte: 0, level: 1, gespielt: 0 });

export const vorgabe = (): Daten => ({
  version: DATENVERSION, name: '', eingerichtet: false, regelnGesehen: [], geloescht: null,
  ...leererSpielstand(),
  einstellungen: {
    schwierigkeit: { stufe: 1, steigend: false }, jeSpiel: {}, schrift: 'normal',
    augenfreundlich: false, kontrast: false, ruhigeHand: true, grosseKarten: false, vierFarben: false,
    steinZiffern: true, abdunkeln: true, sudokuFehler: true, toene: true, vibration: true, animationen: true, uhr: false, hand: 'rechts',
  },
});

/** Liest gespeicherte Daten und ergänzt, was in älteren Fassungen noch fehlte. */
export function ausText(text: string | null): Daten {
  const neu = vorgabe();
  if (!text) return neu;
  try {
    const alt = JSON.parse(text);
    if (!alt || typeof alt !== 'object' || typeof alt.version !== 'number') return neu;
    // Umbauten für künftige Versionen kommen hierher: if (alt.version < 2) { ... }
    return { ...neu, ...alt, version: DATENVERSION, einstellungen: { ...neu.einstellungen, ...alt.einstellungen } };
  } catch {
    return neu;
  }
}

/** Schwierigkeit der nächsten Partie: alle fünf Level eine Stufe schwerer, falls gewünscht. */
export function stufeFuer(e: Einstellungen, spiel: string, level: number): Stufe {
  const s = e.jeSpiel[spiel] || e.schwierigkeit;
  if (!s.steigend) return s.stufe;
  return Math.min(3, s.stufe + Math.floor((level - 1) / 5)) as Stufe;
}

export function jokerAendern(d: Daten, spiel: string, ids: string[], menge: number): Daten {
  if (ids.length === 0) return d;
  const neu = { ...d.joker[spiel] };
  ids.forEach((id) => { neu[id] = Math.max(0, (neu[id] || 0) + menge); });
  return { ...d, joker: { ...d.joker, [spiel]: neu } };
}

export const PUNKTE_GEWONNEN = 100;
export const PUNKTE_JE_HINWEIS = 10;
export function punkteFuer(p: Partie, hinweiseUebrig: number): number {
  return PUNKTE_GEWONNEN * p.stufe + PUNKTE_JE_HINWEIS * hinweiseUebrig;
}
