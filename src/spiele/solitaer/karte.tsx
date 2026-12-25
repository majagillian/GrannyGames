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
const ZWEI = ['#1F1B2E', '#1F1B2E', '#C4122F', '#C4122F'];
const VIER = ['#1D4E9E', '#1F1B2E', '#C4122F', '#B84E00'];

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

const HAUT = '#FBE0CC', GOLD = '#F5B93F', STRICH = '#1F1B2E';

/** Obere Hälfte einer Bildkarte; die untere ist dieselbe, auf den Kopf gestellt. */
function Figur({ w, f, fuell }: { w: number; f: number; fuell: string }) {
  const s = { stroke: STRICH, strokeWidth: 1.2, strokeLinejoin: 'round' as const };
  const zweite = f >= 2 ? '#3A5BA9' : '#9F0447';
  const haar = ['#8A4B22', '#D98A2B', '#E9E4DC'][w - 10];
  return (
    <g>
      {/* Mantel mit Kragen */}
      <path d="M17 72C19 63 30 59 41 58L50 64 59 58C70 59 81 63 83 72Z" fill={fuell === STRICH ? '#4B4468' : fuell} {...s} />
      <path d="M41 58L50 72 59 58 55 56H45Z" fill="#fff" {...s} />
      <path d="M27 61L33 72M73 61L67 72" stroke={GOLD} strokeWidth="2.600" />
      <path d="M22 65L26 72M78 65L74 72" stroke={zweite} strokeWidth="2.600" />
      {w === 10 && <g>{/* Bube: Federhut und Locken */}
        <path d="M39 48c-3 5-2 9 1 10M61 48c3 5 2 9-1 10" stroke={haar} strokeWidth="4.500" fill="none" strokeLinecap="round" />
        <ellipse cx="50" cy="50" rx="9" ry="9.500" fill={HAUT} {...s} />
        <path d="M37 45c2-7 24-9 27-1 1 3-26 4-27 1Z" fill={zweite} {...s} />
        <path d="M61 42c6-1 11-3 15 1-4 4-10 5-15 2Z" fill={GOLD} {...s} />
      </g>}
      {w === 11 && <g>{/* Dame: langes Haar, Krone, Blume */}
        <path d="M38 47c-5 8-5 14-1 17 6-2 6-6 5-12M62 47c5 8 5 14 1 17-6-2-6-6-5-12" fill={haar} {...s} />
        <ellipse cx="50" cy="51" rx="9" ry="9.500" fill={HAUT} {...s} />
        <path d="M40 48c3-6 17-6 20 0-6-3-14-3-20 0Z" fill={haar} {...s} />
        <path d="M41 44l-1-6 5 3 5-5 5 5 5-3-1 6c-6-2-12-2-18 0Z" fill={GOLD} {...s} />
        <circle cx="74" cy="55" r="3.500" fill={zweite} {...s} /><circle cx="74" cy="55" r="1.200" fill={GOLD} />
        <path d="M74 59v8" stroke="#2F7A3E" strokeWidth="1.600" />
      </g>}
      {w === 12 && <g>{/* König: Bart, hohe Krone, Zepter */}
        <path d="M40 50c0 14 4 19 10 19s10-5 10-19Z" fill={haar} {...s} />
        <ellipse cx="50" cy="50" rx="9" ry="7.500" fill={HAUT} {...s} />
        <path d="M44 55c3-2 9-2 12 0-2 3-10 3-12 0Z" fill={haar} stroke={STRICH} strokeWidth=".8" />
        <path d="M40 45l-2-8 6 3 6-6 6 6 6-3-2 8c-6-2-14-2-20 0Z" fill={GOLD} {...s} />
        <circle cx="50" cy="40.500" r="1.800" fill={fuell} />
        <path d="M24 70V46" stroke={GOLD} strokeWidth="2.500" /><circle cx="24" cy="44" r="3.500" fill={zweite} {...s} />
      </g>}
      <circle cx="46.500" cy="50" r="1.100" fill={STRICH} /><circle cx="53.500" cy="50" r="1.100" fill={STRICH} />
      {w !== 12 && <path d="M47 55c2 1.500 4 1.500 6 0" stroke={fuell === STRICH ? '#9F0447' : fuell} strokeWidth="1.300" fill="none" strokeLinecap="round" />}
    </g>
  );
}

function Ecke({ w, f, fuell }: { w: number; f: number; fuell: string }) {
  const zehn = w === 9;
  return (
    <g>
      <text x="6" y="30" fontSize="32" fontWeight="600" fill={fuell} textLength={zehn ? 30 : undefined} lengthAdjust="spacingAndGlyphs">{WERTE[w]}</text>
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
        <rect x="14" y="36" width="72" height="72" rx="4" fill="#FFF6E5" stroke={fuell} strokeWidth="1.500" />
        <Figur w={w} f={f} fuell={fuell} />
        <g transform="rotate(180 50 72)"><Figur w={w} f={f} fuell={fuell} /></g>
        <path d="M15 72H85" stroke={GOLD} strokeWidth="2.500" />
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
      <text x="5" y="46" fontSize="54" fontWeight="600" fill={fuell} textLength={w === 9 ? 52 : undefined} lengthAdjust="spacingAndGlyphs">{WERTE[w]}</text>
      <Symbol f={f} x={77} y={26} g={w === 9 ? 33 : 37} fuell={fuell} />
      <Symbol f={f} x={50} y={97} g={66} fuell={fuell} />
    </g>
  );
}

function Ruecken() {
  const punkte: ReactNode[] = [];
  for (let r = 0; r < 6; r++) {
    for (let s = 0; s < 4; s++) punkte.push(<Symbol key={r * 9 + s} f={(r + s) % 2 ? 2 : 3} x={23 + s * 18} y={25 + r * 19} g={9} fuell="#FFB8E1" />);
  }
  return (
    <g>
      <rect x="7" y="7" width="86" height="130" rx="8" fill="#9F0447" />
      <rect x="12" y="12" width="76" height="120" rx="5" fill="none" stroke="#FFB8E1" strokeWidth="1.500" />
      {punkte}
    </g>
  );
}

export const KARTE_HOEHE = 1.44; // Höhe geteilt durch Breite

export const Kartenbild = memo(function Kartenbild({ k, offen, gross, vier }: { k: number; offen: boolean; gross: boolean; vier: boolean }) {
  const fuell = (vier ? VIER : ZWEI)[farbe(k)];
  return (
    <svg viewBox="0 0 100 144" className="kartenbild" aria-hidden="true" focusable="false">
      <rect x="1.500" y="1.500" width="97" height="141" rx="9" fill="#fff" stroke="#1F1B2E" strokeWidth="2.200" />
      {!offen ? <Ruecken /> : gross ? <Gross k={k} fuell={fuell} /> : <Klassisch k={k} fuell={fuell} />}
    </svg>
  );
});

/** Kreuzform für leere Ablageplätze */
export function LeererPlatz({ f }: { f?: number }) {
  return (
    <svg viewBox="0 0 100 144" className="kartenbild" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="94" height="138" rx="9" fill="rgba(255,255,255,.35)" stroke="#5B5570" strokeWidth="2.500" strokeDasharray="8 6" />
      {f !== undefined && <g opacity=".45"><Symbol f={f} x={50} y={72} g={48} fuell="#1F1B2E" /></g>}
    </svg>
  );
}
