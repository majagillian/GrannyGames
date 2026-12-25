// Flüssigkeiten sortieren: reine Spielregeln und Löser.
import type { Spiel } from '../../kern/spiel';
import { gemischt, zufallAus } from '../../kern/zufall';

export const HOEHE = 4;
export type Glas = number[]; // von unten nach oben, höchstens HOEHE Teile
export interface Regal { glaeser: Glas[] }
export type GZug = { von: number; nach: number } | { art: 'glas'; joker: string };

export const fertig = (g: Glas) => g.length === HOEHE && g.every((f) => f === g[0]);
const gewonnen = (r: Regal) => r.glaeser.every((g) => g.length === 0 || fertig(g));

/** So viele gleiche Teile liegen oben. */
export function obere(g: Glas): number {
  let n = 0;
  while (n < g.length && g[g.length - 1 - n] === g[g.length - 1]) n++;
  return n;
}
/** So viele Teile fließen beim Umgießen, 0 = geht nicht. */
export function menge(von: Glas, nach: Glas): number {
  if (von === nach || !von.length || fertig(von) || nach.length >= HOEHE) return 0;
  if (nach.length && nach[nach.length - 1] !== von[von.length - 1]) return 0;
  return Math.min(obere(von), HOEHE - nach.length);
}
function giesse(glaeser: Glas[], von: number, nach: number, n: number): Glas[] {
  const neu = glaeser.slice();
  neu[nach] = glaeser[nach].concat(glaeser[von].slice(-n));
  neu[von] = glaeser[von].slice(0, -n);
  return neu;
}

type Ergebnis = { art: 'geloest'; zuege: { von: number; nach: number }[] } | { art: 'unloesbar' } | { art: 'unklar' };

/**
 * Tiefensuche. "ganz" erlaubt nur Güsse, bei denen alle gleichen Teile hinüberpassen: Dann dreht sich
 * nichts im Kreis und Hinweise führen immer zum Ziel. Ohne "ganz" ist die Suche vollständig.
 */
export function loese(start: Glas[], ganz: boolean, grenze = 20000): Ergebnis {
  const gesehen = new Set<string>();
  const zuege: { von: number; nach: number }[] = [];
  let knoten = 0;
  const suche = (gl: Glas[]): boolean => {
    if (gewonnen({ glaeser: gl })) return true;
    if (++knoten > grenze) return false;
    const marke = gl.map((g) => g.join('')).sort().join('|');
    if (gesehen.has(marke)) return false;
    gesehen.add(marke);
    const wege: { von: number; nach: number; n: number; wert: number }[] = [];
    for (let von = 0; von < gl.length; von++) {
      let leeres = false; // leere Gläser sind alle gleich, eines genügt
      for (let nach = 0; nach < gl.length; nach++) {
        const n = menge(gl[von], gl[nach]);
        if (!n) continue;
        const o = obere(gl[von]);
        if (ganz && n < o) continue;
        if (!gl[nach].length) {
          if (leeres || o === gl[von].length) continue;
          leeres = true;
        }
        wege.push({ von, nach, n, wert: (gl[nach].length ? 10 : 0) + (o === gl[von].length ? 5 : 0) + n });
      }
    }
    wege.sort((a, b) => b.wert - a.wert);
    for (const w of wege) {
      zuege.push({ von: w.von, nach: w.nach });
      if (suche(giesse(gl, w.von, w.nach, w.n))) return true;
      zuege.pop();
      if (knoten > grenze) return false;
    }
    return false;
  };
  if (suche(start)) return { art: 'geloest', zuege };
  return { art: knoten > grenze ? 'unklar' : 'unloesbar' };
}

export const fluessigkeiten: Spiel<Regal, GZug> = {
  id: 'fluessigkeiten',
  neu(startwert, stufe) {
    const zufall = zufallAus(startwert);
    const farben = [4, 6, 8][stufe - 1];
    for (;;) {
      const teile: number[] = [];
      for (let f = 0; f < farben; f++) for (let i = 0; i < HOEHE; i++) teile.push(f);
      const m = gemischt(teile, zufall);
      const glaeser = Array.from({ length: farben + 2 }, (_, g) => m.slice(g * HOEHE, (g + 1) * HOEHE));
      if (!glaeser.some(fertig) && loese(glaeser, true).art === 'geloest') return { glaeser };
    }
  },
  zug(r, z) {
    if ('art' in z) return { glaeser: r.glaeser.concat([[]]) };
    const von = r.glaeser[z.von], nach = r.glaeser[z.nach];
    const n = von && nach ? menge(von, nach) : 0;
    return n ? { glaeser: giesse(r.glaeser, z.von, z.nach, n) } : null;
  },
  hinweis(r) {
    let e = loese(r.glaeser, true);
    if (e.art !== 'geloest') e = loese(r.glaeser, false);
    return e.art === 'geloest' && e.zuege.length ? e.zuege[0] : null;
  },
  gewonnen,
  festgefahren: (r) => loese(r.glaeser, true).art !== 'geloest' && loese(r.glaeser, false).art === 'unloesbar',
  joker: [{
    id: 'glas', titel: 'Zusatzglas', text: 'Du bekommst ein leeres Glas dazu.',
    zug: (r) => (r.glaeser.length < 12 ? { art: 'glas', joker: 'glas' } : null),
  }],
};
