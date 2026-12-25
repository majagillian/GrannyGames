// Selbst gezeichnete Mahjong-Steine.
import { memo } from 'react';
import type { ReactNode } from 'react';

const ROT = '#A8132B', GRUEN = '#1F6B3F', BLAU = '#1B437F', DUNKEL = '#241A1E', GOLD = '#C98F2B';
const ZAHLWORT = ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun'];
const WINDE = ['Ostwind', 'Südwind', 'Westwind', 'Nordwind'];
const DRACHEN = ['Roter Drache', 'Grüner Drache', 'Weißer Drache'];
const BLUMEN = ['Pflaumenblüte', 'Chrysantheme', 'Orchidee', 'Bambusblatt'];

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
    return <g><circle cx="50" cy="68" r="32" fill={BLAU} /><circle cx="50" cy="68" r="27" fill="none" stroke="#FBF4E2" strokeWidth="2" /><circle cx="50" cy="68" r="22" fill="#FBF4E2" /><circle cx="50" cy="68" r="17" fill={ROT} /><circle cx="50" cy="68" r="7" fill={GOLD} /></g>;
  }
  const r = n <= 5 ? 17 : 14;
  return <g>{P[n - 1].map(([s, z], i) => {
    const c = [BLAU, ROT, GRUEN][i % 3], x = 20 + s * 30, y = 36 + z * 66;
    return <g key={i}><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x} cy={y} r={r * 0.74} fill="none" stroke="#FBF4E2" strokeWidth="1.800" /><circle cx={x} cy={y} r={r * 0.36} fill="#FBF4E2" /></g>;
  })}</g>;
}

function Bambus({ n }: { n: number }) {
  const stab = (x: number, y: number, h: number, c: string, key: number) => (
    <g key={key}><rect x={x - 7} y={y - h / 2} width="14" height={h} rx="5" fill={c} /><path d={`M${x - 9} ${y}h18`} stroke={c} strokeWidth="5" strokeLinecap="round" /><path d={`M${x} ${y - h / 2 + 5}v${h / 2 - 9}`} stroke="#FBF4E2" strokeWidth="1.800" strokeLinecap="round" /></g>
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

const kreis = (n: number, el: (w: number, i: number) => ReactNode) => Array.from({ length: n }, (_, i) => el((i * 360) / n, i));
const Bluete = ({ n }: { n: number }) => {
  const s = { stroke: DUNKEL, strokeWidth: 1.300, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (n === 0) return <g {...s}>{/* fünf runde Blütenblätter am Zweig */}
    <path d="M20 112C34 104 40 92 52 84C64 78 74 82 84 74" fill="none" stroke="#5A3A20" strokeWidth="6" />
    {kreis(5, (w) => <circle key={w} cx="50" cy="35" r="14.500" fill={ROT} transform={`rotate(${w} 50 53)`} />)}
    {kreis(10, (w) => <path key={w} d="M50 53V42" stroke="#F3D9A0" strokeWidth="1.600" transform={`rotate(${w} 50 53)`} />)}<circle cx="50" cy="53" r="5" fill={GOLD} />
    <circle cx="80" cy="92" r="7" fill={ROT} /><circle cx="28" cy="94" r="5.500" fill={ROT} />
  </g>;
  if (n === 1) return <g {...s}>{/* viele schmale Blütenblätter */}
    <path d="M50 80V114M50 104C38 104 30 98 27 90C38 90 46 95 50 104ZM50 104C62 104 70 98 73 90C62 90 54 95 50 104Z" fill={GRUEN} />
    {kreis(16, (w) => <path key={w} d="M50 54C43 40 45 24 50 18C55 24 57 40 50 54Z" fill={GOLD} transform={`rotate(${w} 50 54)`} />)}
    {kreis(10, (w) => <path key={w} d="M50 54C46 46 47 38 50 34C53 38 54 46 50 54Z" fill="#E6B95C" transform={`rotate(${w + 18} 50 54)`} />)}<circle cx="50" cy="54" r="5" fill="#8A5A1C" />
  </g>;
  if (n === 2) return <g {...s}>{/* drei spitze und zwei breite Blätter, lange Halme */}
    <path d="M46 114C44 90 30 72 16 66M52 114C56 92 70 80 86 78M49 114V72" fill="none" stroke={GRUEN} strokeWidth="4.500" />
    {[0, 125, 235].map((w) => <path key={w} d="M50 48C42 38 43 24 50 14C57 24 58 38 50 48Z" fill="#5B4A9C" transform={`rotate(${w} 50 48)`} />)}
    {[62, 298].map((w) => <path key={w} d="M50 48C37 38 38 22 50 18C62 22 63 38 50 48Z" fill="#8576C4" transform={`rotate(${w} 50 48)`} />)}
    <path d="M50 46C44 52 44 60 50 66C56 60 56 52 50 46Z" fill="#F3E3B8" />
  </g>;
  return <g {...s}>{/* Bambusblätter am Halm */}
    <path d="M36 116V20" stroke={GRUEN} strokeWidth="8" /><path d="M31 48h10M31 82h10" stroke="#FBF4E2" strokeWidth="2.500" />
    {[[40, 44, -32], [40, 56, 8], [40, 78, -22], [40, 90, 18]].map(([x, y, w]) => <path key={y} d="M0 0C12-11 32-10 46 0C32 7 12 8 0 0Z" fill={GRUEN} transform={`translate(${x} ${y}) rotate(${w})`} />)}
  </g>;
};

function motiv(b: number): ReactNode {
  if (b < 9) return <Kreise n={b + 1} />;
  if (b < 18) return <Bambus n={b - 8} />;
  if (b < 27) return <Zahl n={b - 17} />;
  if (b < 31) return <g transform="translate(-6 6) scale(1.12)">{strich(WIND[b - 27], DUNKEL, 5.500)}</g>;
  if (b === 31) return <g>{strich('M26 46h48v28H26ZM50 26v80', ROT, 9)}</g>;
  if (b === 32) return <g transform="translate(-10 -4) scale(1.2)">{strich('M34 26L28 44H74M50 24C48 56 40 80 24 96M40 60H66C62 78 48 92 34 98M42 62C48 78 60 90 76 96M62 26L70 34', GRUEN, 6.500)}</g>;
  if (b === 33) return <g fill="none" stroke={BLAU}><rect x="20" y="28" width="60" height="78" rx="6" strokeWidth="7" /><rect x="32" y="40" width="36" height="54" rx="3" strokeWidth="3" /></g>;
  return <Bluete n={b - 34} />;
}

export const STEIN_HOEHE = 1.3;

export const Steinbild = memo(function Steinbild({ bild, ziffer }: { bild: number; ziffer: boolean }) {
  const text = bild < 27 ? String((bild % 9) + 1) : bild < 31 ? 'OSWN'[bild - 27] : '';
  const mitZiffer = ziffer && text !== '';
  return (
    <svg viewBox="0 0 100 130" className="steinbild" aria-hidden="true" focusable="false">
      <rect x="1.500" y="1.500" width="97" height="127" rx="8" fill="#FBF4E2" stroke="#4A3324" strokeWidth="1.800" />
      <g transform={mitZiffer ? bild < 18 ? 'translate(16 25) scale(.8)' : 'translate(23 22) scale(.77)' : undefined}>{motiv(bild)}</g>
      {mitZiffer && <text x="7" y="40" fontSize="43" fontWeight="700" fill={DUNKEL}>{text}</text>}
    </svg>
  );
});
