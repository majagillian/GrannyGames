import { describe, expect, it } from 'vitest';
import type { Stufe } from '../src/kern/spiel';
import { linie, wieOft, wortsuche } from '../src/spiele/wortsuche/logik';
import { THEMEN } from '../src/spiele/wortsuche/woerter';
import { gemeinsam } from './gemeinsam';

gemeinsam(wortsuche, 30);
describe('Wortsuche', () => {
  it('in 240 Rätseln steht jedes Wort genau einmal an seiner Stelle', () => {
    for (let s = 0; s < 240; s++) {
      const stufe = ((s % 3) + 1) as Stufe;
      const r = wortsuche.neu(s, stufe);
      expect(r.woerter.length).toBe([5, 7, 9][stufe - 1]);
      for (const w of r.woerter) {
        expect(linie(r.n, w.von, w.bis).map((i) => r.buchstaben[i]).join('')).toBe(w.wort);
        expect(wieOft(r.n, r.buchstaben, w.wort)).toBe(1);
      }
    }
  });
  it('erkennt ein Wort auch von hinten angetippt und lehnt Falsches ab', () => {
    const r = wortsuche.neu(1, 1);
    const w = r.woerter[0];
    expect(wortsuche.zug(r, { von: w.bis, bis: w.von })!.gefunden[0]).toBe(true);
    expect(wortsuche.zug(r, { von: w.von, bis: w.von })).toBeNull();
  });
  it('Wortlisten sind sauber', () => {
    for (const t of THEMEN) {
      expect(t.woerter.length).toBeGreaterThanOrEqual(18);
      expect(new Set(t.woerter).size).toBe(t.woerter.length);
      t.woerter.forEach((w) => expect(w).toMatch(/^[A-ZÄÖÜ]{3,8}$/));
    }
  });
});
