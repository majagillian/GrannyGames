import { describe, expect, it } from 'vitest';
import type { Stufe } from '../src/kern/spiel';
import { nachbarnVon, sichererSchritt, sudoku, zaehleLoesungen } from '../src/spiele/sudoku/logik';
import { gemeinsam } from './gemeinsam';

gemeinsam(sudoku, 30);

describe('Sudoku', () => {
  it('240 erzeugte Rätsel sind eindeutig lösbar', () => {
    for (let s = 0; s < 240; s++) {
      const stufe = ((s % 3) + 1) as Stufe;
      const g = sudoku.neu(s, stufe, ['4', '6', '9'][Math.floor(s / 3) % 3]);
      expect(zaehleLoesungen(g.n, g.vorgabe.slice(), 2)).toBe(1);
      g.loesung.forEach((w, i) => expect(nachbarnVon(g.n)[i].some((j) => g.loesung[j] === w)).toBe(false));
      expect(g.vorgabe.every((v, i) => v === 0 || v === g.loesung[i])).toBe(true);
      if (stufe < 3) {
        const w = g.vorgabe.slice();
        for (let x = sichererSchritt(g.n, w); x; x = sichererSchritt(g.n, w)) w[x.feld] = x.zahl;
        expect(w).toEqual(g.loesung);
      }
    }
  }, 60000);

  it('Vorgaben stehen fest, falsche Zahlen berichtigt der Hinweis zuerst', () => {
    const g = sudoku.neu(1, 1, '6');
    const fest = g.vorgabe.findIndex(Boolean), leer = g.vorgabe.indexOf(0);
    expect(sudoku.zug(g, { art: 'zahl', feld: fest, zahl: 1 })).toBeNull();
    expect(sudoku.zug(g, { art: 'zahl', feld: 99, zahl: 1 })).toBeNull();
    const falsch = sudoku.zug(g, { art: 'zahl', feld: leer, zahl: (g.loesung[leer] % 6) + 1 })!;
    expect(sudoku.hinweis(falsch)).toEqual({ art: 'zahl', feld: leer, zahl: g.loesung[leer] });
  });

  it('Notizen lassen sich setzen, löschen und verschwinden bei passender Zahl', () => {
    const g = sudoku.neu(2, 1, '9');
    const feld = g.vorgabe.indexOf(0);
    const partner = nachbarnVon(9)[feld].find((i) => !g.vorgabe[i])!;
    const z = g.loesung[partner];
    const n = sudoku.zug(g, { art: 'notiz', feld, zahl: z })!;
    expect(n.notizen[feld]).toBe(1 << z);
    expect(sudoku.zug(n, { art: 'notiz', feld, zahl: z })!.notizen[feld]).toBe(0);
    expect(sudoku.zug(n, { art: 'zahl', feld: partner, zahl: z })!.notizen[feld]).toBe(0);
  });
});
