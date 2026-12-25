import { describe, expect, it } from 'vitest';
import type { Spiel, Stufe } from '../src/kern/spiel';
import { letzteGuteStelle, neuePartie, ziehen } from '../src/kern/partie';
import { ablegeZug, gewonnen, geben, istRot, sicherGewonnen, sinnvolleZiele, solitaer, wert, ziehe } from '../src/spiele/solitaer/logik';
import type { Tisch } from '../src/spiele/solitaer/logik';
import { einfachGewinnbar, loese } from '../src/spiele/solitaer/loeser';
import { gemeinsam } from './gemeinsam';

const alleKarten = (t: Tisch) => {
  const k = t.stapel.concat(t.ablage, ...t.spalten.map((s) => s.zu.concat(s.offen)));
  t.ziele.forEach((n, f) => { for (let i = 0; i < n; i++) k.push(f * 13 + i); });
  return k.sort((a, b) => a - b);
};

gemeinsam(solitaer, 12);

describe('Solitär', () => {
  it('Regeln: Karten bleiben vollständig, Reihen passen immer', () => {
    for (let s = 0; s < 20; s++) {
      let t = geben(s, s % 2 ? 1 : 3);
      const e = loese(t, 1500);
      if (e.art !== 'geloest') continue;
      for (const z of e.zuege) {
        t = ziehe(t, z)!;
        expect(alleKarten(t)).toEqual(Array.from({ length: 52 }, (_, i) => i));
        for (const sp of t.spalten) {
          for (let i = 1; i < sp.offen.length; i++) {
            expect(istRot(sp.offen[i])).not.toBe(istRot(sp.offen[i - 1]));
            expect(wert(sp.offen[i])).toBe(wert(sp.offen[i - 1]) - 1);
          }
        }
      }
    }
  });

  it('lehnt ungültige Züge ab', () => {
    const t = geben(1, 1);
    expect(ziehe(t, { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: { art: 'spalte', nr: 0 } })).toBeNull();
    expect(ziehe(t, { art: 'karte', von: { art: 'spalte', nr: 0 }, anzahl: 1, nach: { art: 'spalte', nr: 0 } })).toBeNull();
    expect(ziehe(t, { art: 'karte', von: { art: 'spalte', nr: 0 }, anzahl: 2, nach: { art: 'spalte', nr: 1 } })).toBeNull();
    expect(ziehe(t, { art: 'karte', von: { art: 'ziel', nr: 0 }, anzahl: 1, nach: { art: 'spalte', nr: 1 } })).toBeNull();
  });

  it('sinnvolle Ziele sind gültige Züge', () => {
    for (let s = 0; s < 100; s++) {
      const t = geben(s, 1);
      t.spalten.forEach((_, nr) => sinnvolleZiele(t, { art: 'spalte', nr }, 1).forEach((nach) => {
        expect(ziehe(t, { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach })).not.toBeNull();
      }));
    }
  });

  it('250 erzeugte Partien sind nachweislich lösbar', () => {
    for (let s = 0; s < 250; s++) {
      const stufe = ((s % 3) + 1) as Stufe;
      const start = solitaer.neu(s, stufe);
      expect(start.ziehen).toBe(stufe === 3 ? 3 : 1);
      if (stufe === 1) {
        expect(einfachGewinnbar(start)).toBe(true);
        continue;
      }
      const e = loese(start, 1500);
      expect(e.art).toBe('geloest');
      if (e.art !== 'geloest') continue;
      let t = start;
      for (const z of e.zuege) t = ziehe(t, z)!;
      expect(gewonnen(t)).toBe(true);
    }
  }, 120000);

  it('automatisches Ablegen führt immer zum Sieg', () => {
    let geprueft = 0;
    for (let s = 0; s < 40; s++) {
      let t = geben(s, s % 2 ? 1 : 3);
      const e = loese(t, 1500);
      if (e.art !== 'geloest') continue;
      for (const z of e.zuege) {
        t = ziehe(t, z)!;
        if (!sicherGewonnen(t)) continue;
        geprueft++;
        let u = t;
        for (let i = 0; i < 500 && !gewonnen(u); i++) u = ziehe(u, ablegeZug(u)!)!;
        expect(gewonnen(u)).toBe(true);
      }
    }
    expect(geprueft).toBeGreaterThan(20);
  });

  it('erkennt eine festgefahrene Lage und findet die letzte gute Stelle', () => {
    // Zwei schwarze Asse liegen unter Karten, die nirgends mehr hinpassen.
    expect(solitaer.festgefahren(solitaer.neu(4, 2))).toBe(false);
    const voll: Tisch = { ziehen: 1, stapel: [], ablage: [], ziele: [0, 0, 0, 0], spalten: [
      { zu: [0, 13, 26, 39], offen: [1] }, { zu: [], offen: [2] }, { zu: [], offen: [14] }, { zu: [], offen: [15] },
      { zu: [], offen: [4] }, { zu: [], offen: [5] }, { zu: [], offen: [6] }] };
    expect(solitaer.festgefahren(voll)).toBe(true);
    const zaehler: Spiel<number, 1> = { id: 'z', neu: () => 0, zug: (z) => z + 1, hinweis: () => 1, gewonnen: () => false, festgefahren: (z) => z >= 7, joker: [] };
    let p = neuePartie(zaehler, 1, 1, 1);
    for (let i = 0; i < 20; i++) p = ziehen(zaehler, p, 1)!;
    expect(letzteGuteStelle(zaehler, p)).toBe(6);
  });

  it('wer in leichten Partien immer den Hinweisen folgt, gewinnt', () => {
    for (let s = 0; s < 40; s++) {
      let t = solitaer.neu(s, 1);
      for (let i = 0; i < 600 && !solitaer.gewonnen(t); i++) t = solitaer.zug(t, solitaer.hinweis(t)!)!;
      expect(solitaer.gewonnen(t)).toBe(true);
    }
  });
});

