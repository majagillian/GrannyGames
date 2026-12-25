import { describe, expect, it } from 'vitest';
import type { Stufe } from '../src/kern/spiel';
import { fluessigkeiten as spiel, loese } from '../src/spiele/fluessigkeiten/logik';
import { gemeinsam } from './gemeinsam';

gemeinsam(spiel, 30);
describe('Flüssigkeiten', () => {
  it('240 Partien sind lösbar, der Lösungsweg geht wirklich auf', () => {
    for (let s = 0; s < 240; s++) {
      let r = spiel.neu(s, ((s % 3) + 1) as Stufe);
      const e = loese(r.glaeser, true);
      if (e.art !== 'geloest') throw new Error('nicht lösbar: ' + s);
      for (const z of e.zuege) r = spiel.zug(r, z)!;
      expect(spiel.gewonnen(r)).toBe(true);
    }
  });
  it('gießt nur auf gleiche Farbe oder in ein leeres Glas und nie über den Rand', () => {
    const r = { glaeser: [[0, 1, 1], [0, 0, 1], [], [0]] };
    expect(spiel.zug(r, { von: 0, nach: 1 })!.glaeser).toEqual([[0, 1], [0, 0, 1, 1], [], [0]]);
    expect(spiel.zug(r, { von: 0, nach: 2 })!.glaeser[2]).toEqual([1, 1]);
    expect(spiel.zug(r, { von: 0, nach: 3 })).toBeNull();
    expect(spiel.zug(r, { von: 2, nach: 0 })).toBeNull();
    expect(spiel.zug(r, { von: 0, nach: 9 })).toBeNull();
  });
  it('erkennt eine festgefahrene Lage, ein Zusatzglas hilft heraus', () => {
    const r = { glaeser: [[0, 1, 0, 1], [1, 0, 1, 0]] };
    expect(spiel.festgefahren(r)).toBe(true);
    let q = spiel.zug(r, spiel.joker[0].zug(r)!)!;
    q = spiel.zug(q, spiel.joker[0].zug(q)!)!;
    expect(spiel.festgefahren(q)).toBe(false);
  });
});
