import type { SpielEintrag } from '../eintrag';
import { memoryBilder, Motiv } from './bilder';
import { MemoryFeld } from './feld';
import { memory } from './logik';
import type { EZug, Tafel } from './logik';

function Karte({ x, y = 22, g = 74, nr }: { x: number; y?: number; g?: number; nr?: number }) {
  return (
    <svg x={x} y={y} width={g} height={g * 1.16} viewBox="0 0 100 116">
      <rect x="2" y="2" width="96" height="112" rx="8" fill={nr === undefined ? '#7A0336' : '#FBF4E2'} stroke="#D6A03C" strokeWidth="3" />
      {nr === undefined ? <path d="M50 24l20 34-20 34-20-34z" fill="none" stroke="#D6A03C" strokeWidth="3" /> : <svg x="12" y="20" width="76" height="76" viewBox="0 0 100 100"><Motiv nr={nr} /></svg>}
    </svg>
  );
}

export const memoryEintrag: SpielEintrag<Tafel, EZug> = {
  spiel: memory,
  titel: 'Memory',
  Feld: MemoryFeld,
  mischText: 'Die Karten werden gemischt …',
  hinweisText: (t, z) => (!('karte' in z) ? '' : t.offen.length === 1 ? `Unter der markierten Karte liegt: ${memoryBilder[t.karten[z.karte]].name}. Das passt!` : 'Tippe auf die markierte Karte.'),
  meldungOben: (t, z) => 'karte' in z && z.karte >= t.karten.length / 2,
  variantenFrage: 'Wie viele Karten?',
  varianten: [
    { id: '6', titel: '12 Karten', text: 'Klein und gemütlich' },
    { id: '10', titel: '20 Karten', text: 'Mittelgroß' },
    { id: '15', titel: '30 Karten', text: 'Für ein gutes Gedächtnis' },
  ],
  standardVariante: (stufe) => ['6', '10', '15'][stufe - 1],
  bild: <svg viewBox="0 0 160 120" aria-hidden="true"><Karte x={10} y={20} g={66} nr={0} /><Karte x={84} y={20} g={66} /></svg>,
  regeln: [
    { titel: 'Das Ziel', text: 'Jedes Bild gibt es zweimal. Finde alle Paare.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Karte x={70} nr={5} /><Karte x={156} nr={5} /></svg> },
    { titel: 'So spielst du', text: 'Tippe auf eine Karte, sie dreht sich um. Tippe dann auf eine zweite. Sind beide gleich, hast du ein Paar gefunden.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Karte x={27} nr={3} /><Karte x={113} /><Karte x={199} /></svg> },
    { titel: 'Kein Paar?', text: 'Dann bleiben beide Karten offen liegen. Schau sie dir in Ruhe an. Sie drehen sich erst zurück, wenn du weiterspielst.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Karte x={27} nr={3} /><Karte x={113} nr={15} /><Karte x={199} /></svg> },
  ],
};
