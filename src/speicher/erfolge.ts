import type { Daten } from './daten';

export interface Erfolg { id: string; titel: string; text: string; erreicht(d: Daten): boolean }

const siege = (d: Daten) => Object.values(d.statistik).reduce((n, s) => n + (s ? s.gewonnen : 0), 0);
const partien = (d: Daten) => Object.values(d.partien);

export const alleErfolge = (spielIds: string[]): Erfolg[] => [
  { id: 'los', titel: 'Los geht’s', text: 'Den ersten Zug gemacht', erreicht: (d) => partien(d).some((p) => !!p && p.zuege.length > 0) },
  { id: 'erste', titel: 'Erste Partie gewonnen', text: 'Eine Partie zu Ende gespielt', erreicht: (d) => siege(d) >= 1 },
  { id: 'hilfe', titel: 'Gut gefragt', text: 'Einen Hinweis genutzt', erreicht: (d) => partien(d).some((p) => !!p && p.hinweiseVerbraucht > 0) },
  { id: 'allein', titel: 'Ganz allein', text: 'Ohne Hinweis gewonnen', erreicht: (d) => partien(d).some((p) => !!p && p.gewonnen && p.hinweiseVerbraucht === 0) },
  { id: 'alle', titel: 'Alle Spiele ausprobiert', text: 'Jedes Spiel einmal begonnen', erreicht: (d) => spielIds.every((id) => !!d.statistik[id]) },
  { id: 'fuenf', titel: 'Fünf Siege', text: 'Fünf Partien gewonnen', erreicht: (d) => siege(d) >= 5 },
  { id: 'zwanzig', titel: 'Zwanzig Siege', text: 'Zwanzig Partien gewonnen', erreicht: (d) => siege(d) >= 20 },
  { id: 'schwer', titel: 'Harte Nuss', text: 'Eine schwere Partie gewonnen', erreicht: (d) => partien(d).some((p) => !!p && p.gewonnen && p.stufe === 3) },
];
