// Farben und Zeichen der Getränke. Jede Farbe hat ihr eigenes Zeichen, damit es nie nur auf die Farbe ankommt.
export const SORTEN: { name: string; farbe: string; zeichen: string; pfad: string }[] = [
  { name: 'Rot mit Herz', farbe: '#B0152F', zeichen: '#FFF', pfad: 'M12 21C2 14 3 5 8 5c2 0 3 1 4 3 1-2 2-3 4-3 5 0 6 9-4 16z' },
  { name: 'Gold mit Stern', farbe: '#E7B03A', zeichen: '#2A1218', pfad: 'M12 2l3 7 7 .5-5.500 4.500 2 7.500L12 17l-6.500 4.500 2-7.500L2 9.500 9 9z' },
  { name: 'Blau mit Tropfen', farbe: '#1F5FA8', zeichen: '#FFF', pfad: 'M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z' },
  { name: 'Grün mit Kreuz', farbe: '#2C7A45', zeichen: '#FFF', pfad: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  { name: 'Creme mit Kreis', farbe: '#F6EAD0', zeichen: '#2A1218', pfad: 'M12 3a9 9 0 1 0 .01 0zM12 8a4 4 0 1 1-.01 0z' },
  { name: 'Lila mit Raute', farbe: '#713A97', zeichen: '#FFF', pfad: 'M12 2l8 10-8 10-8-10z' },
  { name: 'Orange mit Dreieck', farbe: '#EF8136', zeichen: '#2A1218', pfad: 'M12 3l10 18H2z' },
  { name: 'Hellblau mit Mond', farbe: '#8CCBE0', zeichen: '#2A1218', pfad: 'M15 2a10 10 0 1 0 7 14A9 9 0 0 1 15 2z' },
];
export function Zeichen({ nr }: { nr: number }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SORTEN[nr].pfad} fill={SORTEN[nr].zeichen} fillRule="evenodd" /></svg>;
}
