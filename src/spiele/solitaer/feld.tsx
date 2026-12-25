import { useEffect, useMemo, useRef, useState } from 'react';
import type { FeldProps } from '../eintrag';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { KARTE_HOEHE, Kartenbild, LeererPlatz, FARBNAMEN, kartenName } from './karte';
import { ablegeZug, farbe, kartenVon, sicherGewonnen, sinnvolleZiele, wert, ziehe } from './logik';
import type { Karte, Ort, Tisch, Zug } from './logik';

interface Lage { x: number; y: number; z: number; offen: boolean; ort: Ort | null; anzahl: number }
interface Auswahl { von: Ort; anzahl: number }

/** Rechnet aus, wo jede Karte liegt. Hochkant: Stapel oben. Quer: Stapel und Ablage an den Seiten. */
function anordnen(t: Tisch, b: number, h: number) {
  const quer = b > h * 1.15;
  const luft = Math.max(4, Math.min(14, b * 0.012));
  const rand = 6;
  const spaltenZahl = quer ? 9 : 7;
  let kb = (b - 2 * rand - (spaltenZahl - 1) * luft) / spaltenZahl;
  // Quer müssen vier Ablageplätze übereinander passen.
  kb = Math.min(kb, 130, quer ? (h - 2 * rand - 3 * luft) / 4 / KARTE_HOEHE : (h * 0.24) / KARTE_HOEHE);
  const kh = kb * KARTE_HOEHE;
  const breite = spaltenZahl * kb + (spaltenZahl - 1) * luft;
  const links = (b - breite) / 2;
  const spalteX = (i: number) => links + i * (kb + luft);

  const stapel = { x: spalteX(0), y: rand };
  const ablage = quer ? { x: spalteX(0), y: rand + kh + luft * 2 } : { x: spalteX(1), y: rand };
  // Das freie Feld liegt neben der Ablage; der Fächer wird dann schmal, damit er es nicht verdeckt.
  const hatFrei = t.frei !== undefined;
  const frei = quer ? { x: spalteX(0), y: rand + 3 * (kh + luft) } : { x: spalteX(2), y: rand };
  const faecher = hatFrei && !quer ? { x: 0, y: 0 } : quer ? { x: 0, y: kh * 0.32 } : { x: kb * 0.42, y: 0 };
  const ziele = [0, 1, 2, 3].map((i) => (quer ? { x: spalteX(8), y: rand + i * (kh + luft) } : { x: spalteX(3 + i), y: rand }));
  const oben = quer ? rand : rand + kh + luft * 2.5;
  const spalten = t.spalten.map((_, i) => ({ x: spalteX(quer ? i + 1 : i), y: oben }));

  const karten: { [k: number]: Lage } = {};
  t.stapel.slice(-2).forEach((k, i) => { karten[k] = { ...stapel, z: i + 1, offen: false, ort: null, anzahl: 0 }; });
  const sichtbar = t.ablage.slice(t.ziehen === 3 ? -3 : -2);
  sichtbar.forEach((k, i) => {
    const f = t.ziehen === 3 ? i : 0;
    karten[k] = {
      x: ablage.x + faecher.x * f, y: ablage.y + faecher.y * f, z: i + 1, offen: true,
      ort: i === sichtbar.length - 1 ? { art: 'ablage' } : null, anzahl: 1,
    };
  });
  if (typeof t.frei === 'number') karten[t.frei] = { ...frei, z: 1, offen: true, ort: { art: 'frei' }, anzahl: 1 };
  t.ziele.forEach((n, f) => {
    for (let w = Math.max(0, n - 2); w < n; w++) {
      karten[f * 13 + w] = { ...ziele[f], z: w + 1, offen: true, ort: w === n - 1 ? { art: 'ziel', nr: f } : null, anzahl: 1 };
    }
  });
  t.spalten.forEach((s, nr) => {
    // Lange Reihen rücken enger zusammen, damit alles auf den Bildschirm passt.
    const platz = h - oben - kh - rand;
    let zuSchritt = kh * 0.16;
    let offenSchritt = kh * 0.46;
    const n = Math.max(0, s.offen.length - 1);
    const bedarf = s.zu.length * zuSchritt + n * offenSchritt;
    if (bedarf > platz) {
      zuSchritt = Math.min(zuSchritt, kh * 0.09);
      offenSchritt = n ? Math.min(offenSchritt, (platz - s.zu.length * zuSchritt) / n) : offenSchritt;
    }
    s.zu.forEach((k, i) => { karten[k] = { x: spalten[nr].x, y: oben + i * zuSchritt, z: i + 1, offen: false, ort: null, anzahl: 0 }; });
    s.offen.forEach((k, i) => {
      karten[k] = {
        x: spalten[nr].x, y: oben + s.zu.length * zuSchritt + i * offenSchritt, z: s.zu.length + i + 1, offen: true,
        ort: { art: 'spalte', nr }, anzahl: s.offen.length - i,
      };
    });
  });
  return { kb, kh, stapel, ablage, frei, ziele, spalten, karten, h };
}

const gleich = (a: Ort, b: Ort) => a.art === b.art && (a.art === 'ablage' || a.art === 'frei' || a.nr === (b as { nr: number }).nr);
const pos = (p: { x: number; y: number }) => ({ transform: `translate(${p.x}px, ${p.y}px)` });

export function SolitaerFeld({ zustand: t, ziehen, hinweis, sag, e }: FeldProps<Tisch, Zug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const [auswahl, setzeAuswahl] = useState<Auswahl | null>(null);
  const [wackelt, setzeWackelt] = useState<Karte | null>(null);
  const a = useMemo(() => anordnen(t, b, h), [t, b, h]);

  useEffect(() => { setzeAuswahl(null); }, [t]);
  useEffect(() => {
    if (wackelt === null) return;
    const u = setTimeout(() => setzeWackelt(null), 400);
    return () => clearTimeout(u);
  }, [wackelt]);

  // Ist der Sieg sicher, legen sich die restlichen Karten von selbst ab.
  const fertig = sicherGewonnen(t);
  useEffect(() => {
    if (!fertig) return;
    sag('Geschafft! Die restlichen Karten legen sich von selbst ab.');
    const u = setTimeout(() => { const z = ablegeZug(t); if (z) ziehen(z); }, e.animationen ? 160 : 60);
    return () => clearTimeout(u);
  }, [t, fertig]); // eslint-disable-line

  const versuche = (von: Ort, anzahl: number, nach: Ort): boolean => {
    const erste = kartenVon(t, von, anzahl)[0];
    // Bei den Ablageplätzen ist egal, welchen der vier man trifft.
    const ziel: Ort = nach.art === 'ziel' && erste !== undefined ? { art: 'ziel', nr: farbe(erste) } : nach;
    const z: Zug = { art: 'karte', von, anzahl, nach: ziel };
    if (!ziehe(t, z)) return false;
    ziehen(z);
    return true;
  };

  useTippen(feld, (id) => {
    if (fertig) return;
    if (id === 'stapel') {
      if (t.stapel.length + t.ablage.length === 0) sag('Der Stapel ist leer.');
      else ziehen({ art: 'stapel' });
      return;
    }
    const nr = Number(id.slice(2));
    let ort: Ort;
    let anzahl = 1;
    if (id[0] === 'k') {
      const lage = a.karten[nr];
      if (!lage || !lage.ort) return;
      ort = lage.ort;
      anzahl = lage.anzahl;
    } else ort = id[0] === 'z' ? { art: 'ziel', nr } : id[0] === 'a' ? { art: 'ablage' } : id[0] === 'f' ? { art: 'frei' } : { art: 'spalte', nr };

    if (auswahl) {
      if (gleich(auswahl.von, ort)) { setzeAuswahl(null); return; }
      if (versuche(auswahl.von, auswahl.anzahl, ort)) return;
    }

    let karten = kartenVon(t, ort, anzahl);
    if (karten.length === 0) {
      setzeAuswahl(null);
      sag(ort.art === 'ziel' ? 'Hierher kommt zuerst ein Ass.' : ort.art === 'frei' ? 'Hier darfst du eine Karte ablegen. Tippe zuerst die Karte an.' : ort.art === 'spalte' ? 'Auf einen leeren Platz darf nur ein König.' : 'Tippe auf den Stapel, um eine Karte zu ziehen.');
      return;
    }
    let ziele = sinnvolleZiele(t, ort, anzahl);
    if (ziele.length === 0 && ort.art === 'spalte') {
      // Vielleicht war die ganze Reihe gemeint, zu der die Karte gehört.
      const ganze = t.spalten[ort.nr].offen.length;
      const z = sinnvolleZiele(t, ort, ganze);
      if (z.length) { ziele = z; anzahl = ganze; karten = kartenVon(t, ort, ganze); }
    }
    if (ziele.length === 0 && t.frei === null && (ort.art === 'ablage' || (ort.art === 'spalte' && a.karten[karten[0]].anzahl === 1))) {
      setzeAuswahl({ von: ort, anzahl: 1 });
      sag(`${kartenName(karten[0])}: Tippe auf das freie Feld.`);
      return;
    }
    if (ziele.length === 0) {
      setzeWackelt(karten[0]);
      sag(auswahl ? `${kartenName(kartenVon(t, auswahl.von, auswahl.anzahl)[0])} passt dort nicht hin.` : `${kartenName(karten[0])} passt gerade nirgends hin.`);
      return;
    }
    const direkt = ziele.length === 1 || (ziele[0].art === 'ziel' && wert(karten[0]) <= 1);
    if (direkt) versuche(ort, anzahl, ziele[0]);
    else {
      setzeAuswahl({ von: ort, anzahl });
      sag(`${kartenName(karten[0])}: Tippe auf einen markierten Platz.`);
    }
  }, e.ruhigeHand);

  // Was gerade hervorgehoben wird: gewählte Karten, mögliche Ziele, Hinweis
  const gewaehlt = auswahl ? kartenVon(t, auswahl.von, auswahl.anzahl) : [];
  let quelle: Karte[] = [];
  let ziele: Ort[] = auswahl ? sinnvolleZiele(t, auswahl.von, auswahl.anzahl) : [];
  if (auswahl && t.frei === null && auswahl.anzahl === 1 && auswahl.von.art !== 'ziel') ziele = ziele.concat([{ art: 'frei' }]);
  if (hinweis && !auswahl && hinweis.art === 'karte') {
    quelle = kartenVon(t, hinweis.von, hinweis.anzahl);
    ziele = [hinweis.nach];
  }
  const istZiel = (o: Ort) => ziele.some((z) => gleich(z, o));
  const spaltenEnde = (nr: number) => { const o = t.spalten[nr].offen; return o[o.length - 1]; };
  const stil = { width: a.kb, height: a.kh };
  const ringAufKarte = (k: Karte) => {
    const o = a.karten[k].ort;
    return !!o && istZiel(o) && (o.art !== 'spalte' || spaltenEnde(o.nr) === k);
  };

  return (
    <div ref={feld} className={'feld solitaer' + (e.animationen ? ' bewegt' : '')}>
      {b > 0 && <>
        {a.spalten.map((s, nr) => (
          <button key={'s' + nr} data-tipp={'s:' + nr} className="spalte" tabIndex={t.spalten[nr].offen.length ? -1 : 0}
            aria-hidden={t.spalten[nr].offen.length > 0} aria-label={`Reihe ${nr + 1}, leer`}
            style={{ width: a.kb, height: Math.max(a.kh, a.h - s.y), ...pos(s) }}>
            {t.spalten[nr].offen.length === 0 && <span className={'platz' + (istZiel({ art: 'spalte', nr }) ? ' ziel' : '')} style={stil}><LeererPlatz /></span>}
          </button>
        ))}
        {a.ziele.map((z, f) => (
          <button key={'z' + f} data-tipp={'z:' + f} className={'platz' + (istZiel({ art: 'ziel', nr: f }) && !t.ziele[f] ? ' ziel' : '')}
            tabIndex={t.ziele[f] ? -1 : 0} aria-hidden={t.ziele[f] > 0} aria-label={`Ablageplatz ${FARBNAMEN[f]}, leer`} style={{ ...stil, ...pos(z) }}>
            <LeererPlatz f={f} />
          </button>
        ))}
        <button data-tipp="stapel" className={'platz stapel' + (hinweis && hinweis.art === 'stapel' ? ' ziel' : '')} style={{ ...stil, ...pos(a.stapel) }}
          aria-label={t.stapel.length ? `Stapel, ${t.stapel.length} Karten. Karte ziehen` : 'Stapel leer. Gezogene Karten umdrehen'}>
          {t.stapel.length === 0 && t.ablage.length > 0 && (
            <svg viewBox="0 0 100 144" className="kartenbild" aria-hidden="true">
              <rect x="3" y="3" width="94" height="138" rx="9" fill="rgba(0,0,0,.16)" stroke="var(--messing)" strokeWidth="3" />
              <path d="M74 60a27 27 0 1 0 3 22M76 42v20H56" fill="none" stroke="var(--messing)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {t.stapel.length + t.ablage.length === 0 && <LeererPlatz />}
        </button>
        {t.frei !== undefined && (
          <button data-tipp="f:0" className={'platz' + (istZiel({ art: 'frei' }) ? ' ziel' : '')} aria-label="Freies Feld, leer" aria-hidden={t.frei !== null} tabIndex={t.frei === null ? 0 : -1} style={{ ...stil, ...pos(a.frei) }}><LeererPlatz stern /></button>
        )}
        {t.ablage.length === 0 && <button data-tipp="a:0" className="platz" aria-hidden="true" tabIndex={-1} style={{ ...stil, ...pos(a.ablage) }}><LeererPlatz /></button>}
        {Object.keys(a.karten).map((s) => {
          const k = Number(s);
          const l = a.karten[k];
          const imStapel = !l.offen && l.x === a.stapel.x && l.y === a.stapel.y;
          const spielbar = !!l.ort && l.offen && sinnvolleZiele(t, l.ort, l.anzahl).length > 0;
          const klassen = ['karte'];
          if (gewaehlt.indexOf(k) >= 0) klassen.push('gewaehlt');
          if (quelle.indexOf(k) >= 0) klassen.push('quelle');
          if (ringAufKarte(k)) klassen.push('ziel');
          if (wackelt === k) klassen.push('wackelt');
          const tipp = l.ort ? 'k:' + k : imStapel ? 'stapel' : undefined;
          return (
            <button key={k} data-tipp={tipp} className={klassen.join(' ')} tabIndex={l.ort ? 0 : -1} aria-hidden={!l.ort}
              aria-label={kartenName(k) + (spielbar ? ', spielbar' : '')} style={{ ...stil, ...pos(l), zIndex: l.z + (gewaehlt.indexOf(k) >= 0 ? 60 : 0), pointerEvents: imStapel ? 'none' : undefined }}>
              <span className="innen"><Kartenbild k={k} offen={l.offen} gross={e.grosseKarten} vier={e.vierFarben} /></span>
            </button>
          );
        })}
        {hinweis && hinweis.art === 'stapel' && <span className="ring" style={{ ...stil, ...pos(a.stapel) }} />}
      </>}
    </div>
  );
}
