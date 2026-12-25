// Zufall mit Startwert: Derselbe Startwert ergibt immer dieselbe Partie.
export type Zufall = () => number;

export function zufallAus(startwert: number): Zufall {
  let a = startwert >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gemischt<T>(liste: readonly T[], zufall: Zufall): T[] {
  const neu = liste.slice();
  for (let i = neu.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    const merke = neu[i];
    neu[i] = neu[j];
    neu[j] = merke;
  }
  return neu;
}

export function neuerStartwert(): number {
  return Math.floor(Math.random() * 4294967296);
}
