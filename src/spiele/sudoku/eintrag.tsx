import type { SpielEintrag } from '../eintrag';
import { SudokuFeld } from './feld';
import { sudoku } from './logik';
import type { Gitter, SZug } from './logik';

/** Kleines Gitter als Bild. Hervorgehobene Felder stehen in "hell". */
function Bild({ x, y, g, zahlen, hell = [], neu = -1 }: { x: number; y: number; g: number; zahlen: string; hell?: number[]; neu?: number }) {
  const s = g / 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={g} height={g} fill="#FBF4E2" />
      {hell.map((i) => <rect key={i} x={(i % 4) * s} y={Math.floor(i / 4) * s} width={s} height={s} fill="#F0CB86" />)}
      {[1, 2, 3].map((i) => <path key={i} d={`M${i * s} 0V${g}M0 ${i * s}H${g}`} stroke="#3A2A2E" strokeWidth={i === 2 ? 2.500 : 0.800} />)}
      <rect width={g} height={g} fill="none" stroke="#3A2A2E" strokeWidth="2.500" />
      {zahlen.split('').map((z, i) => z !== '.' && <text key={i} x={(i % 4 + 0.500) * s} y={(Math.floor(i / 4) + 0.760) * s} fontSize={s * 0.740} fontWeight="700" textAnchor="middle" fill={i === neu ? '#9F0447' : '#1F171B'}>{z}</text>)}
    </g>
  );
}

export const sudokuEintrag: SpielEintrag<Gitter, SZug> = {
  spiel: sudoku,
  titel: 'Sudoku',
  Feld: SudokuFeld,
  mischText: 'Das Rätsel wird vorbereitet …',
  hinweisText: (g, z) => (g.werte[z.feld] ? `Hier stimmt etwas nicht. In das markierte Feld gehört die ${z.zahl}.` : `In das markierte Feld gehört die ${z.zahl}.`),
  meldungOben: (g, z) => z.feld >= (g.n * g.n) / 2,
  variantenFrage: 'Welche Größe?',
  varianten: [
    { id: '4', titel: '4 mal 4', text: 'Klein, gut zum Kennenlernen' },
    { id: '6', titel: '6 mal 6', text: 'Mittelgroß, mit großen Feldern' },
    { id: '9', titel: '9 mal 9', text: 'Das klassische Sudoku' },
  ],
  standardVariante: (stufe, level) => (stufe > 1 ? '9' : level < 3 ? '4' : '6'),
  bild: <svg viewBox="0 0 160 120" aria-hidden="true"><Bild x={34} y={14} g={92} zahlen="4.1..2.43..1.4.3" hell={[4]} /></svg>,
  regeln: [
    {
      titel: 'Das Ziel',
      text: 'Fülle alle leeren Felder mit Zahlen. In jeder Zeile und in jeder Spalte darf jede Zahl nur einmal vorkommen.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Bild x={90} y={5} g={120} zahlen="1234............" hell={[0, 1, 2, 3]} /></svg>,
    },
    {
      titel: 'Die Kästen',
      text: 'Das Gitter ist in Kästen geteilt, du erkennst sie an den dicken Linien. Auch in jedem Kasten darf jede Zahl nur einmal vorkommen.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Bild x={90} y={5} g={120} zahlen="12..34.........." hell={[0, 1, 4, 5]} /></svg>,
    },
    {
      titel: 'So spielst du',
      text: 'Tippe auf ein leeres Feld. Tippe dann unten auf die Zahl. Bist du unsicher? Mit „Notiz“ schreibst du dir kleine Zahlen als Merkhilfe hinein.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Bild x={50} y={5} g={120} zahlen="12.4............" hell={[2]} /><path d="M218 62h-34m9-9l-9 9 9 9" fill="none" stroke="var(--messing)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><rect x="228" y="40" width="46" height="46" rx="6" fill="#9F0447" stroke="#D09A5B" /><text x="251" y="74" fontSize="32" fontWeight="700" textAnchor="middle" fill="#fff">3</text></svg>,
    },
  ],
};
