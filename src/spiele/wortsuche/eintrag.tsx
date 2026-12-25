import type { SpielEintrag } from '../eintrag';
import { WortsucheFeld } from './feld';
import { wortsuche } from './logik';
import type { Suche, WZug } from './logik';

function Zeilen({ x, y, zeilen, strich, punkte = [] }: { x: number; y: number; zeilen: string[]; strich?: number; punkte?: number[][] }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-14" y="-15" width={zeilen[0].length * 26 + 2} height={zeilen.length * 30 + 2} rx="5" fill="#FBF4E2" stroke="#3A2A2E" strokeWidth="2" />
      {strich !== undefined && <path d={`M0 ${strich * 30}H${(zeilen[0].length - 1) * 26}`} stroke="#E9B84A" strokeWidth="22" strokeLinecap="round" />}
      {punkte.map(([a, b]) => <circle key={a + '-' + b} cx={a * 26} cy={b * 30} r="13" fill="none" stroke="#9F0447" strokeWidth="3.500" />)}
      {zeilen.map((z, r) => z.split('').map((c, i) => <text key={r + '-' + i} x={i * 26} y={r * 30 + 7} fontSize="20" fontWeight="700" fill="#1F171B" textAnchor="middle">{c}</text>))}
    </g>
  );
}

export const wortsucheEintrag: SpielEintrag<Suche, WZug> = {
  spiel: wortsuche,
  titel: 'Wortsuche',
  Feld: WortsucheFeld,
  mischText: 'Die Wörter werden versteckt …',
  hinweisText(s, z) {
    const w = s.woerter.find((x) => x.von === z.von && x.bis === z.bis);
    return w ? `Das Wort ${w.wort}: Tippe auf die beiden markierten Buchstaben.` : '';
  },
  bild: <svg viewBox="0 0 160 120" aria-hidden="true"><Zeilen x={29} y={30} zeilen={['KRBEL', 'KATZE', 'MOSUN']} strich={1} /></svg>,
  regeln: [
    { titel: 'Das Ziel', text: 'Zwischen den Buchstaben sind Wörter versteckt. Neben oder unter dem Feld steht, welche du suchst.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Zeilen x={98} y={35} zeilen={['KRBEL', 'KATZE', 'MOSUN']} /></svg> },
    { titel: 'So spielst du', text: 'Tippe auf den ersten Buchstaben des Wortes. Tippe dann auf den letzten.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Zeilen x={98} y={35} zeilen={['KRBEL', 'KATZE', 'MOSUN']} punkte={[[0, 1], [4, 1]]} /></svg> },
    { titel: 'Gefunden!', text: 'Das Wort wird angestrichen. Bei „Leicht“ stehen die Wörter waagerecht oder senkrecht, sonst auch schräg. Rückwärts steht nie eines.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Zeilen x={98} y={35} zeilen={['KRBEL', 'KATZE', 'MOSUN']} strich={1} /></svg> },
  ],
};
