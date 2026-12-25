import { describe, expect, it } from 'vitest';
import type { Spiel, Stufe } from '../src/kern/spiel';
import { hinweiseUebrig, hinweisHolen, letzteGuteStelle, neuePartie, vonVorn, ziehen, zurueck, zustandVon } from '../src/kern/partie';
import { ablegeZug, gewonnen, geben, istRot, sicherGewonnen, sinnvolleZiele, solitaer, wert, ziehe } from '../src/spiele/solitaer/logik';
import type { Tisch } from '../src/spiele/solitaer/logik';
import { einfachGewinnbar, loese } from '../src/spiele/solitaer/loeser';
import { freiePaare, mahjong, verteile } from '../src/spiele/mahjong/logik';
import { zufallAus } from '../src/kern/zufall';
import { muster } from '../src/spiele/mahjong/muster';

const alleKarten = (t: Tisch) => {
  const k = t.stapel.concat(t.ablage, ...t.spalten.map((s) => s.zu.concat(s.offen)));
  t.ziele.forEach((n, f) => { for (let i = 0; i < n; i++) k.push(f * 13 + i); });
  return k.sort((a, b) => a - b);
};

function gemeinsam<Z, B>(spiel: Spiel<Z, B>, hinweisProben: number) {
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
      expect(p.zuege.length).toBeGreaterThan(5);
      p = JSON.parse(JSON.stringify(p));
      while (p.zuege.length) {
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
gemeinsam(solitaer, 12);
gemeinsam(mahjong, 30);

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
    const zaehler: Spiel<number, 1> = { id: 'z', neu: () => 0, zug: (z) => z + 1, hinweis: () => 1, gewonnen: () => false, festgefahren: (z) => z >= 7 };
    let p = neuePartie(zaehler, 1, 1, 1);
    for (let i = 0; i < 20; i++) p = ziehen(zaehler, p, 1)!;
    expect(letzteGuteStelle(zaehler, p)).toBe(6);
  });
});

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
