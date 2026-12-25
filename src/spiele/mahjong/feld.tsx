import { useEffect, useMemo, useRef, useState } from 'react';
import type { FeldProps } from '../eintrag';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { freieSteine } from './logik';
import type { Feld, MZug } from './logik';
import { STEIN_HOEHE, Steinbild, steinName } from './stein';

const VERSATZ = 0.11; // so weit rückt jede Ebene nach links oben

export function MahjongFeld({ zustand: f, ziehen, hinweis, sag, e }: FeldProps<Feld, MZug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const [wahl, setzeWahl] = useState<number | null>(null);
  const [wackelt, setzeWackelt] = useState<number | null>(null);
  const frei = useMemo(() => {
    const menge: { [nr: number]: true } = {};
    freieSteine(f).forEach((i) => { menge[i] = true; });
    return menge;
  }, [f]);
  const masse = useMemo(() => {
    const maxX = Math.max(...f.steine.map((s) => s.x)) / 2 + 1;
    const maxY = Math.max(...f.steine.map((s) => s.y)) / 2 + 1;
    const maxZ = Math.max(...f.steine.map((s) => s.z));
    return { maxX, maxY, maxZ };
  }, [f.steine]);

  useEffect(() => { setzeWahl(null); }, [f]);
  useEffect(() => {
    if (wackelt === null) return;
    const u = setTimeout(() => setzeWackelt(null), 400);
    return () => clearTimeout(u);
  }, [wackelt]);

  useTippen(feld, (id) => {
    const nr = Number(id);
    if (!frei[nr]) {
      setzeWackelt(nr);
      sag('Dieser Stein ist noch eingeklemmt.');
    } else if (wahl === nr) setzeWahl(null);
    else if (wahl !== null && f.steine[wahl].bild === f.steine[nr].bild) ziehen({ a: wahl, b: nr });
    else {
      if (wahl !== null) sag('Diese beiden sind nicht gleich.');
      setzeWahl(nr);
    }
  }, e.ruhigeHand);

  const rand = 8;
  // Quer bleibt neben dem Feld ein Streifen für Meldungen frei, damit sie keine Steine verdecken.
  const streifen = b > h ? 186 : 0;
  const breite = b - streifen;
  const w = Math.min(
    (breite - 2 * rand) / (masse.maxX + VERSATZ * (masse.maxZ + 1)),
    (h - 2 * rand) / (masse.maxY * STEIN_HOEHE + VERSATZ * (masse.maxZ + 1)),
    110,
  );
  const v = w * VERSATZ;
  const links = (e.hand === 'rechts' ? streifen : 0) + (breite - masse.maxX * w - v) / 2 + (v * masse.maxZ) / 2;
  const oben = (h - masse.maxY * w * STEIN_HOEHE - v) / 2 + (v * masse.maxZ) / 2;

  return (
    <div ref={feld} className={'feld mahjong' + (e.animationen ? ' bewegt' : '')} data-steinbreite={Math.round(w)}>
      {b > 0 && f.steine.map((s, i) => {
        const klassen = ['stein'];
        if (f.weg[i]) klassen.push('weg');
        else if (!frei[i] && e.abdunkeln) klassen.push('zu');
        if (wahl === i) klassen.push('gewaehlt');
        else if (hinweis && !('art' in hinweis) && (hinweis.a === i || hinweis.b === i)) klassen.push('quelle');
        if (wackelt === i) klassen.push('wackelt');
        return (
          <button key={i} data-tipp={f.weg[i] ? undefined : i} className={klassen.join(' ')} aria-hidden={f.weg[i]} tabIndex={frei[i] ? 0 : -1}
            aria-label={steinName(s.bild) + (frei[i] ? ', frei' : ', eingeklemmt') + (wahl === i ? ', ausgewählt' : '')}
            style={{
              width: w, height: w * STEIN_HOEHE, zIndex: s.z * 1000 + s.y * 32 + s.x,
              transform: `translate(${links + (s.x / 2) * w - s.z * v}px, ${oben + (s.y / 2) * w * STEIN_HOEHE - s.z * v}px)`,
            }}>
            <span className="innen" style={{ boxShadow: `${v * 0.5}px ${v * 0.5}px 0 #A9713A, ${v}px ${v}px 0 #5E3515, ${v * 1.7}px ${v * 1.7}px ${v}px rgba(0,0,0,.5)` }}>
              <Steinbild bild={s.bild} ziffer={e.steinZiffern} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
