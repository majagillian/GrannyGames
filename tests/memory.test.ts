import { describe, expect, it } from 'vitest';
import type { Stufe } from '../src/kern/spiel';
import { memory } from '../src/spiele/memory/logik';
import { gemeinsam } from './gemeinsam';

gemeinsam(memory, 30);
describe('Memory', () => {
  it('200 Partien haben jedes Bild genau zweimal', () => {
    for (let s = 0; s < 200; s++) {
      const zahl: { [b: number]: number } = {};
      memory.neu(s, ((s % 3) + 1) as Stufe).karten.forEach((b) => { zahl[b] = (zahl[b] || 0) + 1; });
      expect(Object.values(zahl).every((z) => z === 2)).toBe(true);
    }
  });
  it('ungleiche Karten bleiben offen, bis eine dritte angetippt wird', () => {
    const t = { karten: [1, 2, 1, 2], offen: [], gefunden: [false, false, false, false] };
    const zwei = memory.zug(memory.zug(t, { karte: 0 })!, { karte: 1 })!;
    expect(zwei.offen).toEqual([0, 1]);
    expect(memory.zug(zwei, { karte: 2 })!.offen).toEqual([2]);
    const paar = memory.zug(memory.zug(zwei, { karte: 0 })!, { karte: 2 })!;
    expect(paar.gefunden).toEqual([true, false, true, false]);
    expect(memory.zug(paar, { karte: 0 })).toBeNull();
  });
});
