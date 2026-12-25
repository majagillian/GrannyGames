import type { SpielEintrag } from '../eintrag';
import { MahjongFeld } from './feld';
import { mahjong } from './logik';
import type { Feld, MZug } from './logik';
import { muster } from './muster';
import type { MusterName } from './muster';
import { Steinbild, steinName } from './stein';

const S = ({ b, x, y, w = 50, dreh = 0, zu = false }: { b: number; x: number; y: number; w?: number; dreh?: number; zu?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${dreh} ${w / 2} ${w * 0.65})`}>
    <rect x="4" y="4" width={w} height={w * 1.3} rx="6" fill="#7A4A22" />
    <svg width={w} height={w * 1.3} viewBox="0 0 100 130"><Steinbild bild={b} ziffer={false} /></svg>
    {zu && <rect width={w} height={w * 1.3} rx="5" fill="#1C0D12" opacity=".5" />}
  </g>
);

export const mahjongEintrag: SpielEintrag<Feld, MZug> = {
  spiel: mahjong,
  titel: 'Mahjong',
  Feld: MahjongFeld,
  mischText: 'Die Steine werden aufgebaut …',
  hinweisText: (f, z) => ('art' in z ? '' : `Diese beiden passen zusammen: ${steinName(f.steine[z.a].bild)}.`),
  // Auf dem Handy immer das kleine Muster, auf dem Tablet je nach Schwierigkeit mehr Steine.
  standardVariante: (stufe, _level, schmal) => (schmal ? 'treppe' : ['treppe', 'garten', 'schildkroete'][stufe - 1]),
  variantenFrage: 'Welches Muster?',
  varianten: (Object.keys(muster) as MusterName[]).map((id) => ({ id, titel: muster[id].titel, text: muster[id].text })),
  bild: (
    <svg viewBox="0 0 160 120" aria-hidden="true"><S b={4} x={10} y={28} w={46} /><S b={35} x={58} y={28} w={46} /><S b={31} x={106} y={28} w={46} /></svg>
  ),
  regeln: [
    {
      titel: 'Das Ziel',
      text: 'Suche immer zwei gleiche Steine. Tippe beide an, dann verschwinden sie. Sind alle Steine weg, hast du gewonnen.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><S b={34} x={76} y={20} w={66} /><S b={34} x={160} y={20} w={66} /></svg>,
    },
    {
      titel: 'Freie Steine',
      text: 'Du darfst nur freie Steine nehmen. Ein Stein ist frei, wenn links oder rechts Platz ist und nichts auf ihm liegt. Eingeklemmte Steine sind dunkler.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><S b={6} x={48} y={20} w={66} /><S b={33} x={114} y={20} w={66} zu /><S b={12} x={180} y={20} w={66} /></svg>,
    },
    {
      titel: 'Ein guter Rat',
      text: 'Fang mit den Steinen an, die oben liegen. So werden schnell neue Steine frei. Mit „Rückgängig“ holst du die letzten beiden Steine zurück.',
      bild: <svg viewBox="0 0 300 130" aria-hidden="true"><S b={2} x={76} y={34} w={62} /><S b={24} x={138} y={34} w={62} zu /><S b={35} x={104} y={14} w={62} /></svg>,
    },
  ],
};
