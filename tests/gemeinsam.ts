// Prüfungen, die für jedes Spiel gelten.
import { describe, expect, it } from 'vitest';
import type { Spiel, Stufe } from '../src/kern/spiel';
import { hinweiseUebrig, hinweisHolen, jokerIn, neuePartie, vonVorn, ziehen, zurueck, zustandVon } from '../src/kern/partie';

export function gemeinsam<Z, B>(spiel: Spiel<Z, B>, hinweisProben: number) {
  describe('Gemeinsame Regeln: ' + spiel.id, () => {
    it('Rückgängig führt bis zum Anfang, auch nach Speichern und Laden', () => {
      let p = neuePartie(spiel, 7, 1, 1);
      const staende = [zustandVon(spiel, p)];
      for (let i = 0; i < 12; i++) {
        const b = spiel.hinweis(zustandVon(spiel, p));
        if (!b) break;
        p = ziehen(spiel, p, b)!;
        if (p.gewonnen) break;
        staende.push(zustandVon(spiel, p));
      }
      expect(p.zuege.length).toBeGreaterThanOrEqual(5);
      if (p.gewonnen) p = { ...p, zuege: p.zuege.slice(0, -1), gewonnen: false }; // Gewonnenes bleibt gewonnen
      p = JSON.parse(JSON.stringify(p));
      for (let mal = p.zuege.length; mal > 0; mal--) {
        expect(zustandVon(spiel, p)).toEqual(staende[p.zuege.length]);
        p = zurueck(p);
      }
      expect(zustandVon(spiel, p)).toEqual(p.start);
    });

    it('höchstens 5 Hinweise, Rückgängig gibt keine zurück, Wiederholung kostet nichts', () => {
      let p = neuePartie(spiel, 3, 1, 1);
      for (let i = 0; i < 8; i++) {
        const vorher = hinweiseUebrig(p);
        p = hinweisHolen(spiel, p);
        expect(hinweiseUebrig(p)).toBe(Math.max(0, vorher - 1));
        expect(hinweisHolen(spiel, p)).toEqual(p);
        const b = spiel.hinweis(zustandVon(spiel, p))!;
        p = zurueck(ziehen(spiel, p, b)!);
      }
      expect(p.hinweiseVerbraucht).toBe(5);
      expect(p.hinweis).toBeNull();
      expect(hinweiseUebrig(vonVorn(p))).toBe(5);
    });

    it('Joker sind gültige Züge, lassen sich zurücknehmen und kommen dann zurück', () => {
      expect(spiel.joker.length).toBeGreaterThan(0);
      for (const j of spiel.joker) {
        for (let s = 0; s < 10; s++) {
          let p = neuePartie(spiel, s, ((s % 3) + 1) as Stufe, 1);
          for (let i = 0; i < 3; i++) p = ziehen(spiel, p, spiel.hinweis(zustandVon(spiel, p))!) || p;
          const vorher = zustandVon(spiel, p);
          const b = j.zug(vorher);
          expect(b).not.toBeNull();
          const danach = ziehen(spiel, p, b!)!;
          expect(danach).not.toBeNull();
          expect(spiel.festgefahren(zustandVon(spiel, danach))).toBe(false);
          expect(jokerIn(danach.zuege)).toEqual([j.id]);
          if (danach.gewonnen) continue;
          expect(zustandVon(spiel, JSON.parse(JSON.stringify(zurueck(danach))))).toEqual(JSON.parse(JSON.stringify(vorher)));
        }
      }
    });

    it('jeder Hinweis ist ein gültiger Zug', () => {
      for (let s = 0; s < hinweisProben; s++) {
        let z = spiel.neu(s, ((s % 3) + 1) as Stufe);
        for (let i = 0; i < 15 && !spiel.gewonnen(z); i++) {
          const b = spiel.hinweis(z);
          if (!b) break;
          const n = spiel.zug(z, b);
          expect(n).not.toBeNull();
          z = n!;
        }
      }
    });
  });
}
