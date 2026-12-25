// Was ein Spiel an Oberfläche mitbringen muss, um in der App zu erscheinen.
import type { ComponentType, ReactNode } from 'react';
import type { Spiel, Stufe } from '../kern/spiel';
import type { Einstellungen } from '../speicher/daten';

export interface FeldProps<Z, B> {
  zustand: Z;
  ziehen(zug: B): void;
  hinweis: B | null;
  /** Zeigt der Spielerin einen kurzen Satz. */
  sag(text: string): void;
  e: Einstellungen;
}

export interface SpielEintrag<Z = any, B = any> {
  spiel: Spiel<Z, B>;
  titel: string;
  Feld: ComponentType<FeldProps<Z, B>>;
  /** Der Hinweis als ganzer Satz. */
  hinweisText(zustand: Z, zug: B): string;
  /** Im Querformat: liegt der Hinweis unten, erscheint die Meldung oben, damit sie ihn nicht verdeckt. */
  meldungOben?(zustand: Z, zug: B): boolean;
  /** Höchstens drei bebilderte Schritte in einfacher Sprache. */
  regeln: { bild: ReactNode; titel: string; text: string }[];
  bild: ReactNode;
  mischText: string;
  /** Welche Variante ohne eigene Wahl gespielt wird. schmal = Handy */
  standardVariante?(stufe: Stufe, level: number, schmal: boolean): string;
  variantenFrage?: string;
  varianten?: { id: string; titel: string; text: string }[];
}
