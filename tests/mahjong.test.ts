import { describe, expect, it } from 'vitest';
import { freiePaare, mahjong, verteile } from '../src/spiele/mahjong/logik';
import { zufallAus } from '../src/kern/zufall';
import { muster } from '../src/spiele/mahjong/muster';
import { gemeinsam } from './gemeinsam';

gemeinsam(mahjong, 30);

describe('Mahjong', () => {
  it('Legemuster haben die richtige Anzahl und keine doppelten Plätze', () => {
    expect(muster.treppe.plaetze.length).toBe(44);
    expect(muster.garten.plaetze.length).toBe(72);
    expect(muster.schildkroete.plaetze.length).toBe(144);
    for (const m of Object.values(muster)) {
      m.plaetze.forEach((p, i) => m.plaetze.slice(i + 1).forEach((q) => {
        expect(p.z === q.z && Math.abs(p.x - q.x) < 2 && Math.abs(p.y - q.y) < 2).toBe(false);
      }));
    }
  });

  it('jedes Bild kommt in gerader Anzahl vor, am Anfang gibt es Paare', () => {
    for (let s = 0; s < 210; s++) {
      const f = mahjong.neu(s, 1, ['treppe', 'garten', 'schildkroete'][s % 3]);
      const zahl: { [b: number]: number } = {};
      f.steine.forEach((x) => { zahl[x.bild] = (zahl[x.bild] || 0) + 1; });
      expect(Object.values(zahl).every((n) => n % 2 === 0)).toBe(true);
      expect(freiePaare(f).length).toBeGreaterThan(0);
    }
  });

  it('über 200 erzeugte Partien sind nachweislich lösbar', () => {
    let gespielt = 0;
    for (let s = 0; s < 240; s++) {
      const m = (['treppe', 'garten', 'schildkroete'] as const)[s % 3];
      const zufall = zufallAus(s);
      let v = verteile(muster[m].plaetze, zufall);
      while (!v) v = verteile(muster[m].plaetze, zufall);
      let f = mahjong.neu(s, 1, m);
      expect(f.steine.map((x) => x.bild)).toEqual(v.bilder);
      for (const paar of v.weg) f = mahjong.zug(f, paar)!;
      expect(mahjong.gewonnen(f)).toBe(true);
      gespielt++;
    }
    expect(gespielt).toBe(240);
  });

  it('lehnt blockierte und ungleiche Steine ab', () => {
    const f = mahjong.neu(1, 1);
    expect(mahjong.zug(f, { a: 0, b: 0 })).toBeNull();
    const unten = f.steine.findIndex((s) => s.z === 0 && s.x === 4 && s.y === 4);
    f.steine.forEach((_, b) => expect(mahjong.zug(f, { a: unten, b })).toBeNull());
  });
});
