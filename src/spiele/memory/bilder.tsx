// 18 selbst gezeichnete Bilder im Stil alter Stiche: dunkle Kontur, wenige satte Farben.
import type { ReactNode } from 'react';

const R = '#A8132B', G = '#D6A03C', B = '#2A5F9E', N = '#3E7A4A', H = '#8A5227', W = '#FFFDF6', L = '#3A2A2E';
export const memoryBilder: { name: string; bild: ReactNode }[] = [
  { name: 'Tasse', bild: <><path d="M22 38h46v24a18 18 0 0 1-18 18H40a18 18 0 0 1-18-18z" fill={R} /><path d="M68 44h6a10 10 0 0 1 0 22h-7" fill="none" /><path d="M14 86h62" /><path d="M36 30c-5-7 5-9 0-17M53 30c-5-7 5-9 0-17" fill="none" /></> },
  { name: 'Schlüssel', bild: <><circle cx="50" cy="26" r="17" fill={G} /><circle cx="50" cy="26" r="7" fill={W} /><path d="M46 43h8v46h-8z" fill={G} /><path d="M54 68h13v7H54zM54 80h10v7H54z" fill={G} /></> },
  { name: 'Regenschirm', bild: <><path d="M50 14v62a9 9 0 0 1-18 0" fill="none" strokeWidth="5" /><path d="M10 52a40 36 0 0 1 80 0c-8-7-18-7-26 0-8-7-20-7-28 0-8-7-18-7-26 0z" fill={B} /><path d="M36 52c0-16 6-28 14-36 8 8 14 20 14 36" fill="none" /></> },
  { name: 'Uhr', bild: <><circle cx="50" cy="54" r="34" fill={G} /><circle cx="50" cy="54" r="26" fill={W} /><path d="M50 36v18l13 9" fill="none" strokeWidth="5" /><path d="M43 10h14v10H43z" fill={G} /></> },
  { name: 'Kerze', bild: <><path d="M38 42h24v38H38z" fill={W} /><path d="M50 10c10 12 10 24 0 26-10-2-10-14 0-26z" fill="#EF8A2C" /><path d="M50 36v8" /><path d="M22 80h56l-7 11H29z" fill={G} /></> },
  { name: 'Rose', bild: <><path d="M50 52v40" stroke={N} strokeWidth="6" /><path d="M50 78c-18 2-24-8-24-16 14 0 24 6 24 16zM50 70c16 0 22-8 22-14-13 0-22 6-22 14z" fill={N} /><circle cx="50" cy="32" r="23" fill={R} /><path d="M50 32c0-9 12-6 11 3-1 11-19 11-21-1-2-14 18-20 27-9" fill="none" /></> },
  { name: 'Glocke', bild: <><circle cx="50" cy="80" r="8" fill={H} /><path d="M50 14c20 0 23 18 23 34 0 14 6 19 11 27H16c5-8 11-13 11-27 0-16 3-34 23-34z" fill={G} /><path d="M50 14V8" /></> },
  { name: 'Anker', bild: <><circle cx="50" cy="18" r="9" fill="none" strokeWidth="6" stroke={B} /><path d="M50 27v58M32 40h36M14 58c2 18 18 27 36 27s34-9 36-27" fill="none" stroke={B} strokeWidth="8" /></> },
  { name: 'Krone', bild: <><path d="M12 32l18 18 20-30 20 30 18-18-8 48H20z" fill={G} /><circle cx="50" cy="66" r="6" fill={R} /><circle cx="32" cy="67" r="4" fill={B} /><circle cx="68" cy="67" r="4" fill={B} /></> },
  { name: 'Hut', bild: <><path d="M28 66V28c0-10 44-10 44 0v38z" fill={L} /><path d="M28 52h44v14H28z" fill={R} /><path d="M8 66h84c0 16-84 16-84 0z" fill={L} /></> },
  { name: 'Fisch', bild: <><path d="M66 50l24-20v40z" fill={B} /><path d="M8 50c16-32 48-32 64 0-16 32-48 32-64 0z" fill={B} /><circle cx="26" cy="44" r="4" fill={W} /><path d="M42 34c8 10 8 22 0 32" fill="none" /></> },
  { name: 'Baum', bild: <><path d="M44 62h12v30H44z" fill={H} /><path d="M50 8c17 0 23 12 20 20 12 4 14 20 4 28-8 9-40 9-48 0-10-8-8-24 4-28C27 20 33 8 50 8z" fill={N} /></> },
  { name: 'Haus', bild: <><path d="M22 46h56v42H22z" fill={W} /><path d="M10 50l40-36 40 36z" fill={R} /><path d="M43 62h15v26H43z" fill={H} /><path d="M28 58h9v10h-9zM64 58h9v10h-9z" fill={B} /></> },
  { name: 'Mond', bild: <path d="M62 10a41 41 0 1 0 26 54A36 36 0 0 1 62 10z" fill={G} /> },
  { name: 'Kirschen', bild: <><path d="M32 60C36 38 46 24 62 14c0 20 4 34 8 44" fill="none" stroke={N} strokeWidth="5" /><path d="M62 14c14-4 24 2 28 10-14 5-24 0-28-10z" fill={N} /><circle cx="30" cy="70" r="18" fill={R} /><circle cx="70" cy="70" r="18" fill={R} /></> },
  { name: 'Buch', bild: <><path d="M50 26c-10-9-26-10-38-7v58c12-3 28-2 38 7 10-9 26-10 38-7V19c-12-3-28-2-38 7z" fill={W} /><path d="M50 26v58" /><path d="M22 34c7-1 13 0 18 3M22 48c7-1 13 0 18 3M78 34c-7-1-13 0-18 3M78 48c-7-1-13 0-18 3" fill="none" stroke={R} /></> },
  { name: 'Brille', bild: <><circle cx="28" cy="54" r="18" fill="#CFE3F2" strokeWidth="6" stroke={H} /><circle cx="72" cy="54" r="18" fill="#CFE3F2" strokeWidth="6" stroke={H} /><path d="M46 50c2-5 6-5 8 0M12 46l-6-14M88 46l6-14" fill="none" stroke={H} strokeWidth="6" /></> },
  { name: 'Birne', bild: <><path d="M50 22c12 0 12 14 15 24 4 9 13 14 13 26 0 26-56 26-56 0 0-12 9-17 13-26 3-10 3-24 15-24z" fill={G} /><path d="M50 22c0-7 2-10 6-14" fill="none" stroke={H} strokeWidth="5" /><path d="M54 16c10-6 20-4 24 2-10 5-18 4-24-2z" fill={N} /></> },
];

export function Motiv({ nr }: { nr: number }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true"><g stroke={L} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">{memoryBilder[nr].bild}</g></svg>;
}
