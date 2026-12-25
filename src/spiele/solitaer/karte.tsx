// Selbst gezeichnetes Kartendeck (französisches Blatt, deutsche Werte B, D, K, A).
import { memo } from 'react';
import type { ReactNode } from 'react';
import { farbe, wert } from './logik';

export const FARBNAMEN = ['Kreuz', 'Pik', 'Herz', 'Karo'];
export const WERTNAMEN = ['Ass', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Bube', 'Dame', 'König'];
const WERTE = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K'];
export const kartenName = (k: number) => FARBNAMEN[farbe(k)] + ' ' + WERTNAMEN[wert(k)];

const FORMEN = [
  'M50 5a21 21 0 0 1 17 33.400a21 21 0 1 1-11 28.600c1 13 5 21 13 27H31c8-6 12-14 13-27a21 21 0 1 1-11-28.600A21 21 0 0 1 50 5Z',
  'M50 5C57 25 91 38 91 62c0 13-11 20-22 18-6-1-11-5-14-10 1 11 4 19 11 25H34c7-6 10-14 11-25-3 5-8 9-14 10C20 82 9 75 9 62 9 38 43 25 50 5Z',
  'M50 92C20 66 7 50 7 32 7 18 18 8 30 8c10 0 17 6 20 14C53 14 60 8 70 8c12 0 23 10 23 24 0 18-13 34-43 60Z',
  'M50 4c8 19 20 33 35 46C70 63 58 77 50 96 42 77 30 63 15 50 30 37 42 23 50 4Z',
];
const ZWEI = ['#1F171B', '#1F171B', '#B00F2E', '#B00F2E'];
const VIER = ['#1D4E9E', '#1F171B', '#B00F2E', '#B04A00'];

export function Symbol({ f, x, y, g, fuell, kopf }: { f: number; x: number; y: number; g: number; fuell: string; kopf?: boolean }) {
  // x und y sind die Mitte, g ist die Größe
  return <path d={FORMEN[f]} fill={fuell} transform={`translate(${x} ${y}) ${kopf ? 'rotate(180) ' : ''}scale(${g / 100}) translate(-50 -50)`} />;
}

// Anordnung der Symbole auf den Zahlenkarten: [Spalte, Zeile], Zeile von 0 (oben) bis 1 (unten)
const L = 0, M = 1, R = 2;
const AUGEN: [number, number][][] = [
  [], [[M, 0], [M, 1]], [[M, 0], [M, 0.5], [M, 1]], [[L, 0], [R, 0], [L, 1], [R, 1]],
  [[L, 0], [R, 0], [M, 0.5], [L, 1], [R, 1]], [[L, 0], [R, 0], [L, 0.5], [R, 0.5], [L, 1], [R, 1]],
  [[L, 0], [R, 0], [M, 0.25], [L, 0.5], [R, 0.5], [L, 1], [R, 1]],
  [[L, 0], [R, 0], [M, 0.25], [L, 0.5], [R, 0.5], [M, 0.75], [L, 1], [R, 1]],
  [[L, 0], [R, 0], [L, 0.333], [R, 0.333], [M, 0.5], [L, 0.667], [R, 0.667], [L, 1], [R, 1]],
  [[L, 0], [R, 0], [M, 0.167], [L, 0.333], [R, 0.333], [L, 0.667], [R, 0.667], [M, 0.833], [L, 1], [R, 1]],
];

const HAUT = '#F1D8BE', GOLD = '#D6A03C', ROT = '#9E1230', BLAU = '#1F3A68', STRICH = '#241A1E';
const spiegel = (el: ReactNode) => <>{el}<g transform="matrix(-1 0 0 1 100 0)">{el}</g></>;

/** Obere Hälfte einer Bildkarte im Stil alter Kupferstiche; die untere ist dieselbe, auf den Kopf gestellt. */
function Figur({ w, f }: { w: number; f: number }) {
  const s = { stroke: STRICH, strokeWidth: 0.9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const kleid = f % 2 ? BLAU : ROT;
  const zweite = f % 2 ? ROT : BLAU;
  const haar = ['#7A4A22', '#A8692A', '#DDD3C4'][w - 10];
  return (
    <g {...s}>
      {/* Gewand mit Borte, Rauten und Kragen */}
      <path d="M14 72V67C20 60 31 57 41 56L50 66 59 56C69 57 80 60 86 67V72Z" fill={kleid} />
      {spiegel(<>
        <path d="M22 62L29 72M27.500 59.700L36 72" stroke={GOLD} strokeWidth="1.800" />
        <path d="M18.500 65.500l2 3-2 3-2-3zM39.500 60.500l2.200 3.500-2.200 3.500-2.200-3.500z" fill={GOLD} strokeWidth=".5" />
        <path d="M41 55.500C43 61 46.500 66 50 72C44 70 38 64 36.500 57Z" fill="#FFFDF6" />
        <path d="M40 60v1.600M42.500 64v1.600M45.500 67.500v1.600" strokeWidth="1.300" />
      </>)}
      <path d="M46 66.500L50 72 54 66.500 50 61Z" fill={zweite} />
      {w === 10 && <g>{/* Bube: Barett mit Feder, Hellebarde */}
        {spiegel(<path d="M43 44C38.500 48 38.500 55 41 58.500C44 58 45 55 44.500 51Z" fill={haar} />)}
        <ellipse cx="50" cy="50.500" rx="7.300" ry="8.700" fill={HAUT} />
        <path d="M40 45C38.500 38 46 36 52 36.200C60 36.500 62.500 41 60.500 45C54 42.300 46 42.300 40 45Z" fill={zweite} />
        <path d="M40 45C46 42.300 54 42.300 60.500 45L60 47C54 44.400 46 44.400 40.500 47Z" fill={GOLD} />
        <path d="M58 40C62 35 70 35.500 74 40.500C69 39.500 64 41.500 60.500 43.500Z" fill="#FFFDF6" /><path d="M60 42C64 39 69 38.500 72.500 39.800" fill="none" strokeWidth=".6" />
        <path d="M25 72V38" stroke="#6B4423" strokeWidth="1.800" /><path d="M25 36l2 5h5c0 4-2 7-6 8h-1l-3-3 1-5z" fill="#C9C6C0" /><circle cx="25" cy="62" r="2.600" fill={HAUT} />
      </g>}
      {w === 11 && <g>{/* Dame: langes Haar, Perlenkrone, Rose */}
        {spiegel(<path d="M44 43C37 47 40 55 35.500 61C40 64 45.500 60 44.800 51Z" fill={haar} />)}
        <ellipse cx="50" cy="50.500" rx="7.200" ry="8.700" fill={HAUT} />
        <path d="M42.500 48C43 41.500 57 41.500 57.500 48C55 45 52 44 50 43.800C48 44 45 45 42.500 48Z" fill={haar} />
        <path d="M42 43.500L41 38l4.500 2.500L50 36.500l4.500 4L59 38l-1 5.500C53 41.800 47 41.800 42 43.500Z" fill={GOLD} />
        <g fill="#FFFDF6" strokeWidth=".6"><circle cx="41" cy="37.600" r="1.200" /><circle cx="50" cy="36.300" r="1.300" /><circle cx="59" cy="37.600" r="1.200" /></g>
        <path d="M74 66V54" stroke="#2C5B37" strokeWidth="1.400" /><path d="M74 60c3-3 5-2 6-1-1 2-4 3-6 1z" fill="#2C5B37" strokeWidth=".5" />
        <circle cx="74" cy="50" r="4.600" fill={zweite} /><path d="M71.500 50.500a2.600 2.600 0 1 1 3 2.200M73.200 50a1.200 1.200 0 1 1 1.500 1" fill="none" stroke="#FFFDF6" strokeWidth=".8" /><circle cx="74" cy="65" r="2.500" fill={HAUT} />
      </g>}
      {w === 12 && <g>{/* König: Bart, hohe Krone, Schwert */}
        {spiegel(<path d="M43 45C38.500 48 39 54 38 58C41 60 45 57 44.500 51Z" fill={haar} />)}
        <ellipse cx="50" cy="50" rx="7.300" ry="8.500" fill={HAUT} />
        <path d="M42.800 51C42.500 60 46 66 50 67.500C54 66 57.500 60 57.200 51C55.500 54.500 53.500 53.600 50 53.600C46.500 53.600 44.500 54.500 42.800 51Z" fill={haar} />
        <path d="M47 58v5M50 58.500v7M53 58v5" strokeWidth=".6" fill="none" />
        <path d="M41.500 44.500L39.500 37l5 3.200L50 35.200l5.500 5 5-3.200-2 7.500C53 42.800 47 42.800 41.500 44.500Z" fill={GOLD} /><path d="M42 43C47 41.300 53 41.300 58 43" fill="none" stroke={ROT} strokeWidth="1.300" />
        <path d="M24.500 60V39l1.500-3 1.500 3v21z" fill="#D8D5CF" /><path d="M21.500 59.500h9" stroke={GOLD} strokeWidth="2.200" /><path d="M26 60v7" stroke="#6B4423" strokeWidth="2" /><circle cx="26" cy="64" r="2.600" fill={HAUT} />
      </g>}
      {/* Gesicht: ruhig, feine Linien */}
      <path d="M45.200 47.300q1.700-1 3.200-.2M51.600 47.100q1.500-.8 3.200.2M50 48.500l-.9 3.600h1.500" fill="none" strokeWidth=".7" />
      <circle cx="46.900" cy="49" r=".75" fill={STRICH} stroke="none" /><circle cx="53.100" cy="49" r=".75" fill={STRICH} stroke="none" />
      <path d="M48.300 55.200h3.400" stroke={ROT} strokeWidth="1" />
    </g>
  );
}

function Ecke({ w, f, fuell }: { w: number; f: number; fuell: string }) {
  const zehn = w === 9;
  return (
    <g>
      <text x="6" y="30" fontSize="32" fontWeight="700" fill={fuell} textLength={zehn ? 30 : undefined} lengthAdjust="spacingAndGlyphs">{WERTE[w]}</text>
      <Symbol f={f} x={zehn ? 48 : 38} y={19} g={20} fuell={fuell} />
    </g>
  );
}

function Klassisch({ k, fuell }: { k: number; fuell: string }) {
  const w = wert(k), f = farbe(k);
  let mitte: ReactNode;
  if (w === 0) mitte = <Symbol f={f} x={50} y={72} g={50} fuell={fuell} />;
  else if (w < 10) {
    mitte = AUGEN[w].map(([s, z], i) => (
      <Symbol key={i} f={f} x={[29, 50, 71][s]} y={47 + z * 52} g={17} fuell={fuell} kopf={z > 0.5} />
    ));
  } else {
    mitte = (
      <g>
        <rect x="13" y="34" width="74" height="76" fill="#FBF3DF" stroke={STRICH} strokeWidth="1.200" />
        <Figur w={w} f={f} />
        <g transform="rotate(180 50 72)"><Figur w={w} f={f} /></g>
        <path d="M14 72H86" stroke={STRICH} strokeWidth="2.600" /><path d="M14 72H86" stroke={GOLD} strokeWidth="1.500" />
      </g>
    );
  }
  return (
    <g>
      <Ecke w={w} f={f} fuell={fuell} />
      <g transform="rotate(180 50 72)"><Ecke w={w} f={f} fuell={fuell} /></g>
      {mitte}
    </g>
  );
}

function Gross({ k, fuell }: { k: number; fuell: string }) {
  const w = wert(k), f = farbe(k);
  return (
    <g>
      <text x="5" y="46" fontSize="54" fontWeight="700" fill={fuell} textLength={w === 9 ? 52 : undefined} lengthAdjust="spacingAndGlyphs">{WERTE[w]}</text>
      <Symbol f={f} x={77} y={26} g={w === 9 ? 33 : 37} fuell={fuell} />
      <Symbol f={f} x={50} y={97} g={66} fuell={fuell} />
    </g>
  );
}

// Rautengitter der Rückseite als eine einzige Linie, damit viele Karten schnell gezeichnet werden.
let GITTER = '';
for (let r = 0; r < 12; r++) for (let c = 0; c < 7; c++) GITTER += `M${14 + c * 10.300 + 5.100} ${14 + r * 9.700}l5.100 4.850-5.100 4.850-5.100-4.850z`;

function Ruecken() {
  return (
    <g>
      <rect x="6" y="6" width="88" height="132" rx="5" fill="#7A0336" />
      <rect x="9" y="9" width="82" height="126" rx="3.500" fill="none" stroke="#D6A03C" strokeWidth="1.600" />
      <path d={GITTER} fill="none" stroke="#D6A03C" strokeWidth=".8" opacity=".75" />
      <path d="M50 44C68 50 74 62 74 72S68 94 50 100C32 94 26 82 26 72S32 50 50 44Z" fill="#5C0228" stroke="#D6A03C" strokeWidth="1.600" />
      <Symbol f={1} x={50} y={61} g={15} fuell="#E9C078" /><Symbol f={1} x={50} y={83} g={15} fuell="#E9C078" kopf />
      <Symbol f={3} x={36} y={72} g={11} fuell="#E9C078" /><Symbol f={3} x={64} y={72} g={11} fuell="#E9C078" />
    </g>
  );
}

export const KARTE_HOEHE = 1.44; // Höhe geteilt durch Breite

export const Kartenbild = memo(function Kartenbild({ k, offen, gross, vier }: { k: number; offen: boolean; gross: boolean; vier: boolean }) {
  const fuell = (vier ? VIER : ZWEI)[farbe(k)];
  return (
    <svg viewBox="0 0 100 144" className="kartenbild" aria-hidden="true" focusable="false">
      <rect x="1.500" y="1.500" width="97" height="141" rx="7" fill="#FFFDF6" stroke="#3A2A2E" strokeWidth="1.600" />
      {!offen ? <Ruecken /> : gross ? <Gross k={k} fuell={fuell} /> : <Klassisch k={k} fuell={fuell} />}
    </svg>
  );
});

/** Kreuzform für leere Ablageplätze */
export function LeererPlatz({ f, stern }: { f?: number; stern?: boolean }) {
  return (
    <svg viewBox="0 0 100 144" className="kartenbild" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="94" height="138" rx="7" fill="rgba(0,0,0,.16)" stroke="var(--messing)" strokeWidth="2.200" />
      {stern && <path d="M50 48l7 16 17 2-13 12 3.500 17L50 86.500 35.500 95 39 78 26 66l17-2z" fill="var(--messing)" opacity=".7" />}
      {f !== undefined && <g opacity=".7"><Symbol f={f} x={50} y={72} g={46} fuell="var(--messing)" /></g>}
    </svg>
  );
}
