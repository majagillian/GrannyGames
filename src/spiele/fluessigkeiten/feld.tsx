import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { FeldProps } from '../eintrag';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { raster } from '../memory/feld';
import { SORTEN, Zeichen } from './glas';
import { fertig, HOEHE, menge } from './logik';
import type { GZug, Regal } from './logik';

const LUFT = 14;
const HOCH = 1.9;
const DAUER = 1100;

export function FluessigkeitenFeld({ zustand: r, ziehen, hinweis, sag, e }: FeldProps<Regal, GZug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const [wahl, setzeWahl] = useState<number | null>(null);
  const [guss, setzeGuss] = useState<{ von: number; nach: number; n: number; farbe: number } | null>(null);
  const [wackelt, setzeWackelt] = useState<number | null>(null);
  useEffect(() => { setzeWahl(null); }, [r]);
  useEffect(() => {
    if (!guss) return;
    const u = setTimeout(() => setzeGuss(null), DAUER);
    return () => clearTimeout(u);
  }, [guss]);
  useEffect(() => {
    if (wackelt === null) return;
    const u = setTimeout(() => setzeWackelt(null), 400);
    return () => clearTimeout(u);
  }, [wackelt]);

  useTippen(feld, (id) => {
    const nr = Number(id);
    const glas = r.glaeser[nr];
    setzeGuss(null); // Tippen kürzt das Schütten ab
    if (wahl === nr) { setzeWahl(null); return; }
    if (wahl !== null) {
      const von = r.glaeser[wahl];
      const n = menge(von, glas);
      if (n) {
        if (e.animationen) setzeGuss({ von: wahl, nach: nr, n, farbe: von[von.length - 1] });
        ziehen({ von: wahl, nach: nr });
        return;
      }
      setzeWackelt(nr);
      sag(glas.length >= HOEHE ? 'Dieses Glas ist voll.' : 'Das geht nicht: Oben muss die gleiche Farbe sein.');
      if (glas.length && !fertig(glas)) setzeWahl(nr);
      return;
    }
    if (!glas.length) sag('Dieses Glas ist leer. Tippe zuerst auf ein volles.');
    else if (fertig(glas)) sag('Dieses Glas ist schon fertig.');
    else setzeWahl(nr);
  }, e.ruhigeHand);

  // Quer bleibt unten ein Streifen für Meldungen frei, damit sie kein Glas verdecken.
  const nutzbar = b > h ? h - 48 : h;
  const { spalten, w } = raster(r.glaeser.length, b, nutzbar - 10, HOCH, LUFT, 104);
  const zeilen = Math.ceil(r.glaeser.length / spalten);
  const hoehe = w * HOCH;
  const teil = (hoehe - w * 0.24) / HOEHE;
  const ort = (i: number) => {
    const inZeile = Math.min(spalten, r.glaeser.length - Math.floor(i / spalten) * spalten);
    return [(b - inZeile * (w + LUFT) + LUFT) / 2 + (i % spalten) * (w + LUFT), (nutzbar + 10 - zeilen * (hoehe + LUFT) + LUFT) / 2 + Math.floor(i / spalten) * (hoehe + LUFT)];
  };
  const tipp = hinweis && 'von' in hinweis ? hinweis : null;

  return (
    <div ref={feld} className="feld fluessig" data-feldbreite={w}>
      {b > 0 && r.glaeser.map((g, i) => {
        const [x, y] = ort(i);
        const giesst = guss && guss.von === i;
        const klassen = ['glas'];
        if (fertig(g)) klassen.push('fertig');
        if (wahl === i) klassen.push('wahl');
        if (tipp && tipp.von === i) klassen.push('tipp');
        if (tipp && tipp.nach === i) klassen.push('ziel');
        if (wackelt === i) klassen.push('wackelt');
        let stil: CSSProperties = {};
        if (giesst) {
          const [zx, zy] = ort(guss!.nach);
          const links = zx < x || (zx === x && x > b / 2);
          klassen.push('giesst');
          stil = { ['--dx' as string]: `${zx - x + (links ? 1 : -1) * w * 0.75}px`, ['--dy' as string]: `${zy - y - hoehe * 0.42}px`, ['--dreh' as string]: links ? '-62deg' : '62deg' };
        }
        const inhalt = giesst ? g.concat(Array.from({ length: guss!.n }, () => guss!.farbe)) : g;
        return (
          <button key={i} data-tipp={i} className={klassen.join(' ')} style={{ width: w, height: hoehe, transform: `translate(${x}px, ${y}px)`, zIndex: giesst ? 5 : 1 }}
            aria-label={`Glas ${i + 1}, ${g.length ? 'von oben: ' + g.slice().reverse().map((f) => SORTEN[f].name).join(', ') : 'leer'}${fertig(g) ? ', fertig' : ''}${wahl === i ? ', ausgewählt' : ''}`}>
            <span className="innen" style={{ ...stil, borderRadius: `${w * 0.1}px ${w * 0.1}px ${w * 0.4}px ${w * 0.4}px` }}>
              {inhalt.map((f, k) => (
                <span key={k} className={'saft' + (giesst && k >= g.length ? ' raus' : '') + (guss && guss.nach === i && k >= g.length - guss.n ? ' rein' : '')}
                  style={{ height: teil + (k === 0 ? w * 0.06 : 0), background: SORTEN[f].farbe }}>
                  <span style={{ width: teil * 0.68, height: teil * 0.68 }}><Zeichen nr={f} /></span>
                </span>
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
