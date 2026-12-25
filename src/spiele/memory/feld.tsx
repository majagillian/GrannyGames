import { useRef } from 'react';
import type { FeldProps } from '../eintrag';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { memoryBilder, Motiv } from './bilder';
import type { EZug, Tafel } from './logik';

const LUFT = 8;
const HOCH = 1.16;

/** Verteilt "anzahl" Karten so auf Spalten, dass sie möglichst groß werden. */
export function raster(anzahl: number, b: number, h: number, hoch: number, luft: number, hoechstens: number) {
  let bestes = { spalten: 1, w: 0 };
  for (let spalten = 1; spalten <= anzahl; spalten++) {
    const zeilen = Math.ceil(anzahl / spalten);
    const w = Math.min((b - luft) / spalten - luft, ((h - luft) / zeilen - luft) / hoch, hoechstens);
    if (w > bestes.w + 0.5) bestes = { spalten, w };
  }
  return { spalten: bestes.spalten, w: Math.floor(bestes.w) };
}

export function MemoryFeld({ zustand: t, ziehen, hinweis, sag, e }: FeldProps<Tafel, EZug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const { spalten, w } = raster(t.karten.length, b, h, HOCH, LUFT, 170);
  useTippen(feld, (id) => {
    const i = Number(id);
    if (t.gefunden[i]) return;
    if (t.offen.length === 1 && t.offen[0] === i) { sag('Diese Karte liegt schon offen. Tippe auf eine andere.'); return; }
    ziehen({ karte: i });
  }, e.ruhigeHand);
  const zeilen = Math.ceil(t.karten.length / spalten);

  return (
    <div ref={feld} className="feld memory" data-feldbreite={w}>
      {b > 0 && t.karten.map((bild, i) => {
        const offen = t.offen.indexOf(i) >= 0;
        const zeigt = offen || t.gefunden[i];
        const tipp = hinweis && 'karte' in hinweis && hinweis.karte === i;
        const x = (b - spalten * (w + LUFT) + LUFT) / 2 + (i % spalten) * (w + LUFT);
        const y = (h - zeilen * (w * HOCH + LUFT) + LUFT) / 2 + Math.floor(i / spalten) * (w * HOCH + LUFT);
        return (
          <button key={i} data-tipp={i} className={'merkkarte' + (zeigt ? ' zeigt' : '') + (t.gefunden[i] ? ' gefunden' : '') + (tipp ? ' tipp' : '')}
            style={{ width: w, height: w * HOCH, transform: `translate(${x}px, ${y}px)` }}
            aria-label={`Karte ${i + 1}, ${zeigt ? memoryBilder[bild].name + (t.gefunden[i] ? ', gefunden' : ', offen') : 'verdeckt'}`}>
            {zeigt ? <Motiv nr={bild} /> : <svg viewBox="0 0 100 116" aria-hidden="true"><rect x="7" y="7" width="86" height="102" rx="6" fill="none" stroke="#D6A03C" strokeWidth="2.500" /><path d="M50 24l20 34-20 34-20-34z" fill="none" stroke="#D6A03C" strokeWidth="3" /><path d="M50 42l9 16-9 16-9-16z" fill="#D6A03C" /></svg>}
          </button>
        );
      })}
    </div>
  );
}
