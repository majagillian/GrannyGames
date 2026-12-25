import type { SpielEintrag } from '../eintrag';
import { SolitaerFeld } from './feld';
import { FARBNAMEN, Kartenbild, kartenName } from './karte';
import { kartenVon, solitaer } from './logik';
import type { Tisch, Zug } from './logik';

const K = ({ k, x, y, b = 50, dreh = 0, offen = true, gross = true }: { k: number; x: number; y: number; b?: number; dreh?: number; offen?: boolean; gross?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${dreh} ${b / 2} ${b * 0.72})`}>
    <svg width={b} height={b * 1.44} viewBox="0 0 100 144"><Kartenbild k={k} offen={offen} gross={gross} vier={false} /></svg>
  </g>
);
const Pfeil = ({ d }: { d: string }) => (
  <path d={d} fill="none" stroke="var(--messing)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
);

export const solitaerEintrag: SpielEintrag<Tisch, Zug> = {
  spiel: solitaer,
  titel: 'Solitär',
  Feld: SolitaerFeld,
  mischText: 'Die Karten werden gemischt …',
  hinweisText(t, z) {
    if (z.art === 'stapel') return t.stapel.length ? 'Tippe auf den Stapel und zieh eine neue Karte.' : 'Tippe auf den leeren Stapel. Dann beginnt er von vorn.';
    if (z.art === 'freifeld') return '';
    const name = kartenName(kartenVon(t, z.von, z.anzahl)[0]);
    if (z.nach.art === 'ziel') return `Lege ${name} auf den Ablageplatz für ${FARBNAMEN[z.nach.nr]}.`;
    if (z.nach.art === 'frei') return `Lege ${name} auf das freie Feld.`;
    const offen = z.nach.art === 'spalte' ? t.spalten[z.nach.nr].offen : [];
    return offen.length ? `Lege ${name} auf ${kartenName(offen[offen.length - 1])}.` : `Lege ${name} auf den leeren Platz.`;
  },
  bild: (
    <svg viewBox="0 0 160 120" aria-hidden="true">
      <K k={13} x={20} y={24} b={58} dreh={-14} gross={false} /><K k={51} x={80} y={24} b={58} dreh={14} gross={false} /><K k={37} x={50} y={16} b={60} gross={false} />
    </svg>
  ),
  regeln: [
    {
      titel: 'Das Ziel',
      text: 'Es gibt vier Ablageplätze: Kreuz, Pik, Herz und Karo. Lege dort alle Karten der Reihe nach ab. Zuerst das Ass, dann die Zwei, dann die Drei, bis zum König.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><K k={26} x={16} y={18} b={62} /><K k={27} x={118} y={18} b={62} /><K k={28} x={220} y={18} b={62} /><Pfeil d="M86 63h22m-8-8l8 8-8 8" /><Pfeil d="M188 63h22m-8-8l8 8-8 8" /></svg>,
    },
    {
      titel: 'Karten anlegen',
      text: 'In den Reihen legst du immer die nächstkleinere Karte an. Rot kommt auf Schwarz, Schwarz kommt auf Rot. Auf einen leeren Platz darf nur ein König.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><K k={13 + 7} x={62} y={8} b={62} /><K k={26 + 6} x={176} y={30} b={62} /><Pfeil d="M168 74h-34m9-9l-9 9 9 9" /></svg>,
    },
    {
      titel: 'So spielst du',
      text: 'Tippe eine Karte an. Sie legt sich von selbst an den richtigen Platz. Gibt es mehrere Plätze, tippst du einen davon an. Geht nichts mehr, tippe auf den Stapel. Dort bekommst du neue Karten.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><K k={0} x={62} y={18} b={62} offen={false} /><K k={37} x={176} y={18} b={62} /><Pfeil d="M134 63h32m-9-9l9 9-9 9" /></svg>,
    },
  ],
};
