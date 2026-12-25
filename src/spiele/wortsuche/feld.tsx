import { useEffect, useRef, useState } from 'react';
import type { FeldProps } from '../eintrag';
import { Icon } from '../../oberflaeche/bilder';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { linie } from './logik';
import type { Suche, WZug } from './logik';

export function WortsucheFeld({ zustand: t, ziehen, hinweis, sag, e }: FeldProps<Suche, WZug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const [wahl, setzeWahl] = useState<number | null>(null);
  useEffect(() => { setzeWahl(null); }, [t]);
  const n = t.n;
  const quer = b > h * 1.1;
  const s = Math.floor(quer ? Math.min((h - 12) / n, (b * 0.66) / n) : Math.min((b - 8) / n, (h * 0.72) / n));

  useTippen(feld, (id) => {
    const nr = Number(id);
    if (wahl === null) { setzeWahl(nr); if (!t.gefunden.some(Boolean)) sag('Tippe jetzt auf den letzten Buchstaben.'); return; }
    if (wahl === nr) { setzeWahl(null); return; }
    const treffer = t.woerter.findIndex((w) => (w.von === wahl && w.bis === nr) || (w.von === nr && w.bis === wahl));
    if (treffer >= 0 && !t.gefunden[treffer]) { ziehen({ von: wahl, bis: nr }); return; }
    if (treffer >= 0) { sag('Dieses Wort hast du schon gefunden.'); setzeWahl(null); return; }
    // Lag schon der erste Tipp daneben, beginnt die Auswahl beim zweiten neu.
    const randVon = (i: number) => t.woerter.some((w, k) => !t.gefunden[k] && (w.von === i || w.bis === i));
    if (!randVon(wahl)) setzeWahl(nr);
    sag('Hier steht keines der Wörter. Versuch es noch einmal.');
  }, e.ruhigeHand);

  const inWort: { [i: number]: true } = {};
  t.woerter.forEach((w, k) => { if (t.gefunden[k]) linie(n, w.von, w.bis).forEach((i) => { inWort[i] = true; }); });
  const mitte = (i: number) => [(i % n + 0.5) * s, (Math.floor(i / n) + 0.5) * s];

  return (
    <div ref={feld} className={'feld wortsuche' + (quer ? ' quer' : '')} data-feldbreite={s}>
      {b > 0 && <div className="wortinhalt">
        <div className="gitter" role="grid" aria-label="Buchstaben" style={{ gridTemplateColumns: `repeat(${n}, ${s}px)`, gridAutoRows: s + 'px', fontSize: s * 0.58, width: n * s, height: n * s }}>
          <svg className="striche" width={n * s} height={n * s} aria-hidden="true">
            {t.woerter.map((w, k) => t.gefunden[k] && <path key={k} d={`M${mitte(w.von).join(' ')}L${mitte(w.bis).join(' ')}`} stroke={['#E9B84A', '#E79AA6', '#9CC4E4', '#A6CF9E', '#E8AE7C'][k % 5]} strokeWidth={s * 0.72} strokeLinecap="round" />)}
          </svg>
          {t.buchstaben.split('').map((c, i) => {
            const tipp = hinweis && (hinweis.von === i || hinweis.bis === i);
            return <button key={i} data-tipp={i} role="gridcell" className={(wahl === i ? 'wahl' : '') + (tipp ? ' tipp' : '')} aria-selected={wahl === i}
              aria-label={`${c}, Zeile ${Math.floor(i / n) + 1}, Spalte ${i % n + 1}${inWort[i] ? ', gehört zu einem gefundenen Wort' : ''}${tipp ? ', Hinweis' : ''}`}>{c}</button>;
          })}
        </div>
        <div className="wortliste">
          <h2>{t.thema}</h2>
          <ul>{t.woerter.map((w, k) => <li key={w.wort} className={t.gefunden[k] ? 'da' : ''} aria-label={w.wort + (t.gefunden[k] ? ', gefunden' : '')}>{t.gefunden[k] && <Icon n="haken" g={20} />}<span>{w.wort}</span></li>)}</ul>
        </div>
      </div>}
    </div>
  );
}
