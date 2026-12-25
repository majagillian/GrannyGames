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
  joker: <path d="M14 3l2.800 8.200L25 14l-8.200 2.800L14 25l-2.800-8.200L3 14l8.200-2.800z" />,
  mischen: <path d="M4 8h4l11 12h5M4 20h4l3-3.300M16 11.300L19 8h5M21 5l3 3-3 3M21 17l3 3-3 3" />,
  karten: <path d="M4 7h12v17H4zM10 7V4h13v17h-7" />,
  haus: <path d="M4 14L14 5l10 9M7 12v11h14V12" />,
};
export function Icon({ n, g = 28 }: { n: string; g?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={g} height={g} className="icon" aria-hidden="true" focusable="false" fill="none"
      stroke="currentColor" strokeWidth="2.100" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
  );
}

/** Messinglampe mit warmem Licht, darunter ein Kartenfächer: Bild für Startseite und Begrüßung */
export function Lampe() {
  return (
    <svg viewBox="0 0 170 150" className="lampe" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="licht" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFC57E" stopOpacity=".6" /><stop offset=".5" stopColor="#FB923C" stopOpacity=".22" /><stop offset="1" stopColor="#FB923C" stopOpacity="0" /></radialGradient>
        <linearGradient id="messing" x1="0" x2="1"><stop offset="0" stopColor="#7A5220" /><stop offset=".4" stopColor="#F0CB86" /><stop offset="1" stopColor="#7A5220" /></linearGradient>
        <linearGradient id="schirm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C0228" /><stop offset="1" stopColor="#B80A55" /></linearGradient>
      </defs>
      <ellipse cx="85" cy="84" rx="85" ry="66" fill="url(#licht)" />
      <path d="M81 60h8v70h-8z" fill="url(#messing)" />
      <path d="M58 138c0-8 12-10 27-10s27 2 27 10v4H58z" fill="url(#messing)" />
      <circle cx="85" cy="84" r="5.500" fill="url(#messing)" /><circle cx="85" cy="118" r="5" fill="url(#messing)" />
      <path d="M28 64C30 36 50 22 85 22s55 14 57 42z" fill="url(#schirm)" stroke="#E0A95F" strokeWidth="1.800" />
      <path d="M44 56C47 42 58 33 72 30" fill="none" stroke="#FFD9EE" strokeWidth="3" strokeLinecap="round" opacity=".45" />
      <path d="M26 62h118v5H26z" fill="url(#messing)" />
      <path d="M80 12h10v11H80z" fill="url(#messing)" /><circle cx="85" cy="10" r="5" fill="url(#messing)" />
      <path d="M116 67v18" stroke="#E0A95F" strokeWidth="1.500" /><circle cx="116" cy="88" r="3" fill="url(#messing)" />
    </svg>
  );
}

export function Stern({ voll = true }: { voll?: boolean }) {
  return (
    <svg viewBox="0 0 60 60" className="stern" aria-hidden="true" focusable="false">
      <circle cx="30" cy="30" r="27" fill={voll ? '#7A0336' : 'none'} stroke="var(--messing)" strokeWidth="2.500" strokeDasharray={voll ? undefined : '4 4'} />
      <path d="M30 11l5.600 12.200 13.300 1.600-9.800 9.100 2.600 13.200L30 40.600l-11.700 6.500 2.600-13.200-9.800-9.100 13.300-1.600z" fill={voll ? '#F0B765' : 'none'} stroke={voll ? '#F0B765' : 'var(--messing)'} strokeWidth="1.500" strokeLinejoin="round" />
    </svg>
  );
}

const w = { stroke: '#3A2A2E', strokeWidth: 1.600, strokeLinejoin: 'round' as const };
/** Vorschaubilder der Spiele, die noch kommen */
export const kommendeSpiele: { titel: string; bild: ReactNode }[] = [
  {
    titel: 'Sudoku',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><rect x="36" y="16" width="88" height="88" rx="6" fill="#FBF4E2" {...w} /><path d="M80 16v88M36 60h88" {...w} strokeWidth="4" /><path d="M58 16v88M102 16v88M36 38h88M36 82h88" stroke="#3A2A2E" strokeWidth="1.500" /><g fontSize="20" fontWeight="600" fill="#9F0447" textAnchor="middle"><text x="47" y="34">4</text><text x="91" y="56">1</text><text x="69" y="78">3</text><text x="113" y="100">2</text></g></svg>,
  },
  {
    titel: 'Memory',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><g ><rect x="24" y="30" width="50" height="60" rx="8" fill="#FBF4E2" {...w} /><path d="M49 76C34 64 33 48 42 48c4 0 6 3 7 6 1-3 3-6 7-6 9 0 8 16-7 28z" fill="#A8132B" {...w} /></g><g ><rect x="86" y="30" width="50" height="60" rx="6" fill="#7A0336" stroke="#D6A03C" strokeWidth="1.600" /><text x="111" y="73" fontSize="36" fontWeight="600" fill="#E9C078" textAnchor="middle">?</text></g></svg>,
  },
  {
    titel: 'Wortsuche',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true"><rect x="22" y="14" width="116" height="92" rx="8" fill="#FBF4E2" {...w} /><rect x="28" y="45" width="104" height="30" rx="15" fill="#E9C078" {...w} /><g fontSize="22" fontWeight="600" fill="#3A2A2E" textAnchor="middle">{['KRBEL', 'KATZE', 'MOSUN'].map((z, r) => z.split('').map((b, i) => <text key={r + '-' + i} x={42 + i * 19.500} y={38 + r * 30}>{b}</text>))}</g></svg>,
  },
  {
    titel: 'Flüssigkeiten',
    bild: <svg viewBox="0 0 160 120" aria-hidden="true">{[[26, ['#A8132B', '#D6A03C', '#1B437F']], [68, ['#D6A03C', '#A8132B']], [110, ['#1B437F', '#1B437F', '#A8132B']]].map(([x, f]) => <g key={x as number}>{(f as string[]).map((c, i) => <rect key={i} x={x as number} y={80 - i * 23} width="26" height="23" fill={c} />)}<path d={`M${x} 14v78a13 13 0 0 0 26 0V14`} fill="none" stroke="#E9DCCB" strokeWidth="3" /></g>)}</svg>,
  },
];
