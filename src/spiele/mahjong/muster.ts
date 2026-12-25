// Legemuster. Ein Stein ist 2 breit und 2 hoch, z ist die Ebene.
export interface Platz { x: number; y: number; z: number }
export type MusterName = 'treppe' | 'garten' | 'schildkroete';

function block(z: number, x: number, y: number, spalten: number, reihen: number): Platz[] {
  const p: Platz[] = [];
  for (let r = 0; r < reihen; r++) for (let s = 0; s < spalten; s++) p.push({ x: x + s * 2, y: y + r * 2, z });
  return p;
}

export const muster: { [name in MusterName]: { titel: string; text: string; plaetze: Platz[] } } = {
  treppe: {
    titel: 'Kleine Treppe',
    text: '44 große Steine, gut fürs Handy',
    plaetze: block(0, 0, 0, 6, 5).concat(block(1, 2, 2, 4, 3), block(2, 5, 4, 1, 1), block(2, 5, 2, 1, 1)),
  },
  garten: {
    titel: 'Garten',
    text: '72 Steine, gut fürs Tablet',
    plaetze: block(0, 0, 0, 8, 6).concat(block(1, 3, 2, 5, 4), block(2, 6, 4, 2, 2)),
  },
  schildkroete: {
    titel: 'Schildkröte',
    text: '144 Steine, nur fürs Tablet',
    plaetze: block(0, 2, 0, 12, 1).concat(
      block(0, 6, 2, 8, 1), block(0, 4, 4, 10, 1), block(0, 2, 6, 12, 2), block(0, 4, 10, 10, 1),
      block(0, 6, 12, 8, 1), block(0, 2, 14, 12, 1),
      [{ x: 0, y: 7, z: 0 }, { x: 26, y: 7, z: 0 }, { x: 28, y: 7, z: 0 }],
      block(1, 8, 2, 6, 6), block(2, 10, 4, 4, 4), block(3, 12, 6, 2, 2), [{ x: 13, y: 7, z: 4 }],
    ),
  },
};
