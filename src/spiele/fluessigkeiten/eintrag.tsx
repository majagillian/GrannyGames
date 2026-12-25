import type { SpielEintrag } from '../eintrag';
import { FluessigkeitenFeld } from './feld';
import { SORTEN } from './glas';
import { fluessigkeiten } from './logik';
import type { GZug, Regal } from './logik';

function Glas({ x, y = 12, teile, dreh = 0 }: { x: number; y?: number; teile: number[]; dreh?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${dreh} 20 50)`}>
      {teile.map((f, i) => (
        <g key={i}><rect x="1" y={76 - i * 22} width="38" height="22" fill={SORTEN[f].farbe} />
          <svg x="13" y={80 - i * 22} width="14" height="14" viewBox="0 0 24 24"><path d={SORTEN[f].pfad} fill={SORTEN[f].zeichen} fillRule="evenodd" /></svg></g>
      ))}
      <path d="M0 0v88a12 12 0 0 0 12 12h16a12 12 0 0 0 12-12V0" fill="none" stroke="#E9DCCB" strokeWidth="3.500" />
    </g>
  );
}
const pfeil = (x: number) => <path d={`M${x} 62h34m-10-9l10 9-10 9`} fill="none" stroke="#D09A5B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />;

export const fluessigkeitenEintrag: SpielEintrag<Regal, GZug> = {
  spiel: fluessigkeiten,
  titel: 'Gläser sortieren',
  Feld: FluessigkeitenFeld,
  mischText: 'Die Gläser werden gefüllt …',
  hinweisText: (_, z) => ('von' in z ? 'Tippe zuerst auf das markierte Glas, dann auf das gestrichelte.' : ''),
  bild: <svg viewBox="0 0 160 120" aria-hidden="true"><Glas x={12} y={10} teile={[0, 1, 2]} /><Glas x={60} y={10} teile={[1, 0]} /><Glas x={108} y={10} teile={[2, 2, 0]} /></svg>,
  regeln: [
    { titel: 'Das Ziel', text: 'Sortiere die Getränke. Am Ende ist in jedem Glas nur noch eine Farbe.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Glas x={60} teile={[0, 0, 0, 0]} /><Glas x={130} teile={[1, 1, 1, 1]} /><Glas x={200} teile={[2, 2, 2, 2]} /></svg> },
    { titel: 'So spielst du', text: 'Tippe auf ein Glas. Tippe dann auf das Glas, in das du gießen möchtest.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Glas x={70} teile={[2, 1, 0]} />{pfeil(134)}<Glas x={190} teile={[1, 0]} /></svg> },
    { titel: 'Was erlaubt ist', text: 'Du darfst in ein leeres Glas gießen. Oder auf die gleiche Farbe, wenn noch Platz ist.', bild: <svg viewBox="0 0 300 130" aria-hidden="true"><Glas x={40} teile={[]} /><Glas x={130} teile={[2, 0]} /><Glas x={220} teile={[1, 0, 0]} /></svg> },
  ],
};
