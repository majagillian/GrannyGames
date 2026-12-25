// Selbst gezeichnete Symbole und Bilder.
import type { ReactNode } from 'react';

const ICONS: { [name: string]: ReactNode } = {
  spiele: <path d="M5 8.500l9-2.500 4 14-9 2.500zM14 6l5-1 3 13-4 2M9 13l2-2 2.500 1.500-1 3z" />,
  erfolge: <path d="M14 4l3.200 6.500 7 1-5.200 5 1.300 7L14 20.200 7.700 23.500l1.300-7-5.200-5 7-1z" />,
  einstellungen: <g><path d="M4 8h9M19 8h5M4 20h5M15 20h9" /><circle cx="16" cy="8" r="3" /><circle cx="12" cy="20" r="3" /></g>,
  zurueck: <path d="M10 5L4 11l6 6M5 11h11a7 6 0 0 1 0 12h-4" />,
  hinweis: <g><path d="M10 20c0-3-4-4-4-9a8 8 0 0 1 16 0c0 5-4 6-4 9zM11 24h6" /></g>,
  menue: <path d="M5 8h18M5 14h18M5 20h18" />,
  haken: <path d="M5 15l6 6L23 7" />,
  weiter: <path d="M9 5l10 9-10 9z" fill="currentColor" />,
  schloss: <g><rect x="6" y="12" width="16" height="12" rx="3" /><path d="M9 12V9a5 5 0 0 1 10 0v3" /></g>,
  neu: <path d="M23 14a9 9 0 1 1-3-6.700M21 3v5h-5" />,
  regeln: <path d="M14 7c-3-3-7-3-10-2v17c3-1 7-1 10 2 3-3 7-3 10-2V5c-3-1-7-1-10 2zM14 7v17" />,
  karten: <path d="M4 7h12v17H4zM10 7V4h13v17h-7" />,
  haus: <path d="M4 14L14 5l10 9M7 12v11h14V12" />,
};
export function Icon({ n, g = 28 }: { n: string; g?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={g} height={g} className="icon" aria-hidden="true" focusable="false" fill="none"
      stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
  );
}

/** Die Granny: Maskottchen der App */
export function Granny({ winkt }: { winkt?: boolean }) {
  const s = { stroke: '#1F1B2E', strokeWidth: 3.500, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 170 150" className="granny" aria-hidden="true" focusable="false">
      <path d="M22 150c2-30 24-40 60-40s58 10 62 40z" fill="#FB923C" {...s} />
      <path d="M62 112c5 13 34 13 40 0l-3-10H65z" fill="#fff" {...s} />
      <circle cx="82" cy="17" r="14" fill="#E9E4EC" {...s} />
      <path d="M70 15c6-5 15-6 22 0M73 22c5-3 12-3 17 0" fill="none" {...s} strokeWidth="2" />
      <path d="M42 74C33 44 50 26 82 26s50 18 41 48c-3 12-10 16-10 16H52s-7-4-10-16z" fill="#E9E4EC" {...s} />
      <path d="M50 66c0-14 12-20 32-20s33 6 33 20c0 27-13 43-33 43S50 93 50 66z" fill="#FBE0CC" {...s} />
      <path d="M49 66c8-4 20-10 27-20 10 10 24 15 40 18-2-16-16-25-34-25S50 49 49 66z" fill="#E9E4EC" {...s} />
      <circle cx="67" cy="73" r="11" fill="#fff" {...s} stroke="#9F0447" /><circle cx="98" cy="73" r="11" fill="#fff" {...s} stroke="#9F0447" />
      <path d="M78 72c3-2 6-2 9 0M56 71l-6-3M109 71l6-3" fill="none" {...s} stroke="#9F0447" />
      <circle cx="68" cy="74" r="3" fill="#1F1B2E" /><circle cx="97" cy="74" r="3" fill="#1F1B2E" />
      <circle cx="59" cy="89" r="5" fill="#FFB8E1" /><circle cx="106" cy="89" r="5" fill="#FFB8E1" />
      <path d="M71 92c6 7 17 7 23 0" fill="none" {...s} />
      {winkt && <g><path d="M136 128c14-8 18-22 17-36" fill="none" stroke="#1F1B2E" strokeWidth="19" strokeLinecap="round" /><path d="M136 128c14-8 18-22 17-36" fill="none" stroke="#FB923C" strokeWidth="12" strokeLinecap="round" /><path d="M143 88c-6-8-7-16-3-17 3-1 5 5 6 7-1-7 0-14 4-14s4 7 4 13c1-6 4-11 7-10 4 2 1 11-1 21-3 9-13 8-17 0z" fill="#FBE0CC" {...s} strokeWidth="3" /></g>}
    </svg>
  );
}

export function Stern({ voll = true }: { voll?: boolean }) {
  return (
    <svg viewBox="0 0 60 60" className="stern" aria-hidden="true" focusable="false">
      <path d="M30 5c3 6 5 12 8 17 6 1 12 1 18 3-4 5-9 8-13 13 1 6 3 12 3 18-6-2-11-6-16-8-6 2-11 6-17 8 1-6 3-12 3-18C12 33 7 30 4 25c6-2 12-2 18-3 3-5 5-11 8-17z"
        fill={voll ? '#FB923C' : '#fff'} stroke={voll ? '#1F1B2E' : '#6B6580'} strokeWidth="3" strokeLinejoin="round" strokeDasharray={voll ? undefined : '5 5'} />
    </svg>
  );
}

const w = { stroke: '#1F1B2E', strokeWidth: 2.500, strokeLinejoin: 'round' as const };
/** Vorschaubilder der Spiele, die noch kommen */
export const kommendeSpiele: { titel: string; bild: ReactNode }[] = [
  {
    titel: 'Sudoku',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><rect x="36" y="16" width="88" height="88" rx="6" fill="#fff" {...w} /><path d="M80 16v88M36 60h88" {...w} strokeWidth="4" /><path d="M58 16v88M102 16v88M36 38h88M36 82h88" stroke="#1F1B2E" strokeWidth="1.500" /><g fontSize="20" fontWeight="600" fill="#9F0447" textAnchor="middle"><text x="47" y="34">4</text><text x="91" y="56">1</text><text x="69" y="78">3</text><text x="113" y="100">2</text></g></svg>,
  },
  {
    titel: 'Memory',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><g transform="rotate(-6 80 60)"><rect x="24" y="30" width="50" height="60" rx="8" fill="#fff" {...w} /><path d="M49 76C34 64 33 48 42 48c4 0 6 3 7 6 1-3 3-6 7-6 9 0 8 16-7 28z" fill="#C4122F" {...w} /></g><g transform="rotate(6 80 60)"><rect x="86" y="30" width="50" height="60" rx="8" fill="#9F0447" {...w} /><text x="111" y="73" fontSize="36" fontWeight="600" fill="#FFB8E1" textAnchor="middle">?</text></g></svg>,
  },
  {
    titel: 'Wortsuche',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><rect x="22" y="14" width="116" height="92" rx="8" fill="#fff" {...w} /><rect x="28" y="45" width="104" height="30" rx="15" fill="#FDBA74" {...w} /><g fontSize="22" fontWeight="600" fill="#1F1B2E" textAnchor="middle">{['KRBEL', 'KATZE', 'MOSUN'].map((z, r) => z.split('').map((b, i) => <text key={r + '-' + i} x={42 + i * 19.500} y={38 + r * 30}>{b}</text>))}</g></svg>,
  },
  {
    titel: 'Flüssigkeiten',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true">{[[26, ['#C4122F', '#F5B93F', '#1D4E9E']], [68, ['#F5B93F', '#C4122F']], [110, ['#1D4E9E', '#1D4E9E', '#C4122F']]].map(([x, f]) => <g key={x as number}>{(f as string[]).map((c, i) => <rect key={i} x={x as number} y={80 - i * 23} width="26" height="23" fill={c} />)}<path d={`M${x} 14v78a13 13 0 0 0 26 0V14`} fill="none" {...w} strokeWidth="4" /></g>)}</svg>,
  },
];
