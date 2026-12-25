// Löser für Solitär: sucht einen Weg zum Sieg (die verdeckten Karten sind ihm bekannt).
import { farbe, gewonnen, istRot, passtAufSpalte, passtAufZiel, wert, ziehe } from './logik';
import type { Karte, Ort, Tisch, Zug } from './logik';

export type Ergebnis =
  | { art: 'geloest'; zuege: Zug[] }
  | { art: 'unloesbar' } // alles durchsucht, es gibt keinen Weg
  | { art: 'unklar' }; // Suchgrenze erreicht

interface Knoten { t: Tisch; vorher: Knoten | null; zuege: Zug[]; note: number }

const ziel = (k: Karte): Ort => ({ art: 'ziel', nr: farbe(k) });

/** Ablegen schadet nie, wenn keine kleinere Karte der Gegenfarbe mehr angelegt werden müsste. */
function ablegenIstSicher(t: Tisch, k: Karte): boolean {
  const [a, b] = istRot(k) ? [t.ziele[0], t.ziele[1]] : [t.ziele[2], t.ziele[3]];
  return wert(k) <= Math.min(a, b) + 1;
}

/** Alle Karten, die durch Ziehen vom Stapel erreichbar sind, mit den nötigen Zieh-Schritten. */
function erreichbar(t: Tisch): { t: Tisch; schritte: Zug[] }[] {
  const funde: { t: Tisch; schritte: Zug[] }[] = [];
  const gesehen: { [karte: number]: true } = {};
  const schritte: Zug[] = [];
  const grenze = 2 * (t.stapel.length + t.ablage.length) + 3;
  let jetzt = t;
  for (let i = 0; i < grenze; i++) {
    const oben = jetzt.ablage[jetzt.ablage.length - 1];
    if (oben !== undefined && !gesehen[oben]) {
      gesehen[oben] = true;
      funde.push({ t: jetzt, schritte: schritte.slice() });
    }
    const weiter = ziehe(jetzt, { art: 'stapel' });
    if (!weiter) break;
    schritte.push({ art: 'stapel' });
    jetzt = weiter;
  }
  return funde;
}

function folgen(t: Tisch): { t: Tisch; zuege: Zug[] }[] {
  const liste: { t: Tisch; zuege: Zug[] }[] = [];
  const dazu = (basis: Tisch, davor: Zug[], z: Zug) => {
    const n = ziehe(basis, z);
    if (n) liste.push({ t: n, zuege: davor.concat([z]) });
  };

  // Sicheres Ablegen aus einer Spalte sofort und als einzigen Zug.
  for (let nr = 0; nr < 7; nr++) {
    const offen = t.spalten[nr].offen;
    const k = offen[offen.length - 1];
    if (k !== undefined && passtAufZiel(t, k) && ablegenIstSicher(t, k)) {
      dazu(t, [], { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach: ziel(k) });
      return liste;
    }
  }

  const ersteLeere = t.spalten.findIndex((s) => s.offen.length === 0);
  const anlegbar = (k: Karte, nr: number) =>
    passtAufSpalte(t.spalten[nr], k) && (t.spalten[nr].offen.length > 0 || nr === ersteLeere);

  for (let nr = 0; nr < 7; nr++) {
    const s = t.spalten[nr];
    const k = s.offen[s.offen.length - 1];
    if (k === undefined) continue;
    if (passtAufZiel(t, k)) dazu(t, [], { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach: ziel(k) });
    for (let anzahl = 1; anzahl <= s.offen.length; anzahl++) {
      const erste = s.offen[s.offen.length - anzahl];
      if (wert(erste) === 12 && s.zu.length === 0) continue; // König liegt schon richtig
      for (let nach = 0; nach < 7; nach++) {
        if (nach !== nr && anlegbar(erste, nach)) {
          dazu(t, [], { art: 'karte', von: { art: 'spalte', nr }, anzahl, nach: { art: 'spalte', nr: nach } });
        }
      }
    }
  }
  if (t.frei !== undefined) { // zusätzliches freies Feld
    const k = t.frei;
    if (k === null) {
      for (let nr = 0; nr < 7; nr++) {
        if (t.spalten[nr].offen.length) dazu(t, [], { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach: { art: 'frei' } });
      }
    } else {
      if (passtAufZiel(t, k)) dazu(t, [], { art: 'karte', von: { art: 'frei' }, anzahl: 1, nach: ziel(k) });
      for (let nach = 0; nach < 7; nach++) {
        if (anlegbar(k, nach)) dazu(t, [], { art: 'karte', von: { art: 'frei' }, anzahl: 1, nach: { art: 'spalte', nr: nach } });
      }
    }
  }
  for (const f of erreichbar(t)) {
    const k = f.t.ablage[f.t.ablage.length - 1];
    if (t.frei === null) dazu(f.t, f.schritte, { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: { art: 'frei' } });
    if (passtAufZiel(t, k)) dazu(f.t, f.schritte, { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: ziel(k) });
    for (let nach = 0; nach < 7; nach++) {
      if (anlegbar(k, nach)) dazu(f.t, f.schritte, { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: { art: 'spalte', nr: nach } });
    }
  }
  for (let nr = 0; nr < 4; nr++) {
    if (t.ziele[nr] < 2) continue;
    const k = nr * 13 + t.ziele[nr] - 1;
    for (let nach = 0; nach < 7; nach++) {
      if (anlegbar(k, nach)) dazu(t, [], { art: 'karte', von: { art: 'ziel', nr }, anzahl: 1, nach: { art: 'spalte', nr: nach } });
    }
  }
  return liste;
}

function schluessel(t: Tisch): string {
  const spalten = t.spalten.map((s) => String.fromCharCode(...s.zu.map((k) => k + 60), 40, ...s.offen.map((k) => k + 60)));
  spalten.sort(); // Reihenfolge der Spalten ist für die Lösbarkeit egal
  const rest = t.ablage.concat(t.stapel.slice().reverse());
  // Beim Ziehen einzelner Karten ist egal, wo man im Stapel gerade steht.
  const stelle = (t.frei === undefined ? '' : t.frei + '/') + (t.ziehen === 1 ? 0 : t.ablage.length);
  return spalten.join('|') + '#' + t.ziele.join() + '#' + stelle + '#' + String.fromCharCode(...rest.map((k) => k + 60));
}

function bewerte(t: Tisch, zugzahl: number): number {
  let note = 0;
  for (let i = 0; i < 4; i++) note += t.ziele[i] * 5;
  for (const s of t.spalten) {
    note -= s.zu.length * 11;
    if (s.zu.length === 0 && s.offen.length === 0) note += 3;
  }
  note -= (t.stapel.length + t.ablage.length) * 2;
  return note - zugzahl * 0.5;
}

/** Bestensuche: Die aussichtsreichste Stellung wird zuerst weiterverfolgt. */
export function loese(start: Tisch, grenze: number): Ergebnis {
  const halde: Knoten[] = [];
  const rein = (k: Knoten) => {
    let i = halde.push(k) - 1;
    while (i > 0) {
      const oben = (i - 1) >> 1;
      if (halde[oben].note >= k.note) break;
      halde[i] = halde[oben];
      i = oben;
    }
    halde[i] = k;
  };
  const raus = (): Knoten => {
    const erster = halde[0];
    const letzter = halde.pop() as Knoten;
    if (halde.length > 0) {
      let i = 0;
      for (;;) {
        let kind = 2 * i + 1;
        if (kind >= halde.length) break;
        if (kind + 1 < halde.length && halde[kind + 1].note > halde[kind].note) kind++;
        if (halde[kind].note <= letzter.note) break;
        halde[i] = halde[kind];
        i = kind;
      }
      halde[i] = letzter;
    }
    return erster;
  };

  const gesehen = new Set<string>([schluessel(start)]);
  rein({ t: start, vorher: null, zuege: [], note: 0 });
  const tiefe = new WeakMap<Knoten, number>();
  for (let n = 0; n < grenze; n++) {
    if (halde.length === 0) return { art: 'unloesbar' };
    const k = raus();
    if (gewonnen(k.t)) {
      const teile: Zug[][] = [];
      for (let v: Knoten | null = k; v; v = v.vorher) teile.push(v.zuege);
      return { art: 'geloest', zuege: ([] as Zug[]).concat(...teile.reverse()) };
    }
    const d = (tiefe.get(k) || 0) + 1;
    for (const f of folgen(k.t)) {
      const s = schluessel(f.t);
      if (gesehen.has(s)) continue;
      gesehen.add(s);
      const kind: Knoten = { t: f.t, vorher: k, zuege: f.zuege, note: bewerte(f.t, d) };
      tiefe.set(kind, d);
      rein(kind);
    }
  }
  return { art: 'unklar' };
}

/** Spielt wie ein Mensch ohne Vorausdenken. Gewinnt das, ist die Partie leicht. */
export function einfachGewinnbar(start: Tisch): boolean {
  let t = start;
  let leerlauf = 0;
  for (let i = 0; i < 1000; i++) {
    if (gewonnen(t)) return true;
    const z = einfacherZug(t);
    if (z) leerlauf = 0;
    else if (++leerlauf > t.stapel.length + t.ablage.length + 2) return false;
    const n = ziehe(t, z || { art: 'stapel' });
    if (!n) return false;
    t = n;
  }
  return false;
}

export function einfacherZug(t: Tisch): Zug | null {
  const enden = t.spalten.map((s) => s.offen[s.offen.length - 1]);
  const oben = t.ablage[t.ablage.length - 1];
  for (let nr = 0; nr < 7; nr++) {
    if (enden[nr] !== undefined && passtAufZiel(t, enden[nr])) return { art: 'karte', von: { art: 'spalte', nr }, anzahl: 1, nach: ziel(enden[nr]) };
  }
  if (oben !== undefined && passtAufZiel(t, oben)) return { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: ziel(oben) };
  for (let nr = 6; nr >= 0; nr--) { // ganze Reihen versetzen, wenn darunter etwas aufgedeckt wird
    const s = t.spalten[nr];
    if (s.zu.length === 0) continue;
    const nach = t.spalten.findIndex((v, i) => i !== nr && passtAufSpalte(v, s.offen[0]));
    if (nach >= 0) return { art: 'karte', von: { art: 'spalte', nr }, anzahl: s.offen.length, nach: { art: 'spalte', nr: nach } };
  }
  if (oben !== undefined) {
    const nach = t.spalten.findIndex((v) => passtAufSpalte(v, oben));
    if (nach >= 0) return { art: 'karte', von: { art: 'ablage' }, anzahl: 1, nach: { art: 'spalte', nr: nach } };
  }
  return null;
}
