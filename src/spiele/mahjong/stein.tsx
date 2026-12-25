// Selbst gezeichnete Mahjong-Steine.
import { memo } from 'react';
import type { ReactNode } from 'react';

const ROT = '#C4122F', GRUEN = '#1E7A3C', BLAU = '#1D4E9E', DUNKEL = '#1F1B2E', GOLD = '#F5B93F';
const ZAHLWORT = ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun'];
const WINDE = ['Ostwind', 'Südwind', 'Westwind', 'Nordwind'];
const DRACHEN = ['Roter Drache', 'Grüner Drache', 'Weißer Drache'];
const BLUMEN = ['Tulpe', 'Sonnenblume', 'Glockenblume', 'Kleeblatt'];

export function steinName(b: number): string {
  if (b < 9) return b === 0 ? 'Ein Kreis' : ZAHLWORT[b] + ' Kreise';
  if (b < 18) return 'Bambus ' + ZAHLWORT[b - 9];
  if (b < 27) return 'Zahl ' + ZAHLWORT[b - 18];
  if (b < 31) return WINDE[b - 27];
  if (b < 34) return DRACHEN[b - 31];
  return BLUMEN[b - 34];
}

// Verteilung der Kreise und Stäbe: [Spalte 0-2, Reihe 0-1]
const P: [number, number][][] = [
  [[1, 0.5]], [[1, 0.1], [1, 0.9]], [[0, 0], [1, 0.5], [2, 1]], [[0, 0.1], [2, 0.1], [0, 0.9], [2, 0.9]],
  [[0, 0], [2, 0], [1, 0.5], [0, 1], [2, 1]], [[0, 0], [2, 0], [0, 0.5], [2, 0.5], [0, 1], [2, 1]],
  [[1, 0], [0, 0.5], [1, 0.5], [2, 0.5], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 0.5], [2, 0.5], [0, 1], [1, 1], [2, 1]],
  [[0, 0], [1, 0], [2, 0], [0, 0.5], [1, 0.5], [2, 0.5], [0, 1], [1, 1], [2, 1]],
];

function Kreise({ n }: { n: number }) {
  if (n === 1) {
    return <g><circle cx="50" cy="68" r="32" fill={BLAU} /><circle cx="50" cy="68" r="24" fill="#FFFBEF" /><circle cx="50" cy="68" r="17" fill={ROT} /><circle cx="50" cy="68" r="7" fill={GOLD} /></g>;
  }
  const r = n <= 5 ? 17 : 14;
  return <g>{P[n - 1].map(([s, z], i) => {
    const c = [BLAU, ROT, GRUEN][i % 3], x = 20 + s * 30, y = 36 + z * 66;
    return <g key={i}><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x} cy={y} r={r * 0.55} fill="#FFFBEF" /><circle cx={x} cy={y} r={r * 0.28} fill={c} /></g>;
  })}</g>;
}

function Bambus({ n }: { n: number }) {
  const stab = (x: number, y: number, h: number, c: string, key: number) => (
    <g key={key}><rect x={x - 7} y={y - h / 2} width="14" height={h} rx="5" fill={c} /><path d={`M${x - 9} ${y}h18`} stroke={c} strokeWidth="5" strokeLinecap="round" /><path d={`M${x} ${y - h / 2 + 5}v${h / 2 - 9}`} stroke="#FFFBEF" strokeWidth="1.800" strokeLinecap="round" /></g>
  );
  if (n === 1) {
    return <g>{stab(50, 72, 76, GRUEN, 0)}<path d="M54 60c14-16 26-16 30-14-4 12-16 18-30 18ZM46 80C32 66 20 66 16 68c4 12 16 16 30 16Z" fill={GRUEN} /></g>;
  }
  const h = n <= 4 && n !== 3 ? 38 : 27;
  return <g>{P[n - 1].map(([s, z], i) => stab(20 + s * 30, (n <= 4 ? 38 : 34) + z * (n <= 4 ? 62 : 70), h, s === 1 && n % 2 ? ROT : GRUEN, i))}</g>;
}

const strich = (d: string, c: string, b = 6) => <path d={d} fill="none" stroke={c} strokeWidth={b} strokeLinecap="round" strokeLinejoin="round" />;
// Zahlzeichen eins bis neun, als einfache Striche nachgezeichnet
const ZEICHEN = [
  'M24 44h52', 'M32 32h36M24 56h52', 'M30 26h40M34 42h32M24 58h52', 'M26 28h48v32H26ZM42 28c0 12-3 16-9 20M57 28v16h11',
  'M28 26h44M48 26l-6 34M34 42h32v18M22 60h56', 'M50 20v8M24 34h52M42 42l-14 20M58 42l14 20',
  'M24 42l52-8M46 22v32c0 6 2 7 8 7h18', 'M42 28c0 16-6 26-18 34M54 24c4 18 10 30 24 38', 'M28 34h34v20c0 6 2 7 14 6M44 20c0 22-6 34-20 42',
];
function Zahl({ n }: { n: number }) {
  return <g>{strich(ZEICHEN[n - 1], BLAU)}{strich('M26 78h48M46 78c0 16-6 26-18 34M46 90h22c0 14-2 22-12 20', ROT, 5.500)}</g>;
}

// Windzeichen und passender Buchstabe
const WIND = [
  'M26 32h48M50 20v68M32 44h36v24H32ZM32 56h36M46 70L26 86M54 70l20 16', 'M28 34h44M50 20v24M28 46h44v42M28 46v42M42 54l3 7M58 54l-3 7M38 66h24M36 77h28M50 66v20',
  'M26 28h48M28 44h44v42H28ZM43 28v18c0 10-4 14-12 18M57 28v26c0 6 3 7 14 6', 'M42 24v62M42 46H26M42 72L24 80M58 24v54c0 6 2 8 18 6M76 40L58 52',
];

const Bluete = ({ n }: { n: number }) => {
  const s = { stroke: DUNKEL, strokeWidth: 2.500, strokeLinejoin: 'round' as const };
  const stiel = <path d="M50 66v46M50 100c-16 0-22-8-24-18 14 0 22 6 24 18ZM50 100c16 0 22-8 24-18-14 0-22 6-24 18Z" fill={GRUEN} {...s} />;
  if (n === 0) return <g>{stiel}<path d="M26 28c8 4 10 8 12 12 2-8 6-14 12-20 6 6 10 12 12 20 2-4 4-8 12-12 4 26-4 44-24 44S22 54 26 28Z" fill={ROT} {...s} /></g>;
  if (n === 1) return <g>{stiel}{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx="50" cy="22" rx="7" ry="13" fill={GOLD} {...s} transform={`rotate(${i * 30} 50 46)`} />)}<circle cx="50" cy="46" r="14" fill="#7A4420" {...s} /></g>;
  if (n === 2) return <g>{stiel}<path d="M50 18c18 0 22 16 24 34l10 14-14-3-8 9-12-9-12 9-8-9-14 3 10-14c2-18 6-34 24-34Z" fill="#7C6BD6" {...s} /></g>;
  return <g><path d="M50 72c2 16 8 28 16 38" fill="none" stroke={GRUEN} strokeWidth="6" strokeLinecap="round" />{[0, 90, 180, 270].map((w) => <path key={w} d="M50 66C28 56 28 34 40 32c6-1 10 5 10 9 0-4 4-10 10-9 12 2 12 24-10 34Z" fill={GRUEN} {...s} transform={`rotate(${w + 45} 50 66)`} />)}</g>;
};

function motiv(b: number): ReactNode {
  if (b < 9) return <Kreise n={b + 1} />;
  if (b < 18) return <Bambus n={b - 8} />;
  if (b < 27) return <Zahl n={b - 17} />;
  if (b < 31) return <g transform="translate(-6 6) scale(1.12)">{strich(WIND[b - 27], DUNKEL, 5.500)}</g>;
  if (b === 31) return <g>{strich('M26 46h48v28H26ZM50 26v80', ROT, 9)}</g>;
  // Grüner Drache als kleine Drachenfigur, damit er sich klar vom roten unterscheidet
  if (b === 32) return <g><path d="M24 98c18 12 44 8 46-10 2-16-28-12-28-28 0-12 12-18 24-14l12-10-2 18c2 6-2 12-10 12-6 0-10-2-12 0-2 6 28 6 26 28-2 22-38 30-56 4Z" fill={GRUEN} stroke={DUNKEL} strokeWidth="2.500" strokeLinejoin="round" /><circle cx="66" cy="54" r="3" fill="#FFFBEF" /><path d="M54 40l-4-12 12 8M34 98l-14-6 8 14" fill={GRUEN} stroke={DUNKEL} strokeWidth="2.500" strokeLinejoin="round" /></g>;
  if (b === 33) return <g fill="none" stroke={BLAU}><rect x="20" y="28" width="60" height="78" rx="6" strokeWidth="7" /><rect x="32" y="40" width="36" height="54" rx="3" strokeWidth="3" /></g>;
  return <Bluete n={b - 34} />;
}

export const STEIN_HOEHE = 1.3;

export const Steinbild = memo(function Steinbild({ bild, ziffer }: { bild: number; ziffer: boolean }) {
  const text = bild < 27 ? String((bild % 9) + 1) : bild < 31 ? 'OSWN'[bild - 27] : '';
  const mitZiffer = ziffer && text !== '';
  return (
    <svg viewBox="0 0 100 130" className="steinbild" aria-hidden="true" focusable="false">
      <rect x="1.500" y="1.500" width="97" height="127" rx="10" fill="#FFFBEF" stroke={DUNKEL} strokeWidth="2.500" />
      <g transform={mitZiffer ? bild < 18 ? 'translate(16 25) scale(.8)' : 'translate(23 22) scale(.77)' : undefined}>{motiv(bild)}</g>
      {mitZiffer && <text x="7" y="40" fontSize="43" fontWeight="600" fill={DUNKEL}>{text}</text>}
    </svg>
  );
});
