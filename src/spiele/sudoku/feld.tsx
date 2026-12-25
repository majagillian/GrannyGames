import { useEffect, useRef, useState } from 'react';
import type { FeldProps } from '../eintrag';
import { Icon } from '../../oberflaeche/bilder';
import { useGroesse } from '../../oberflaeche/groesse';
import { useTippen } from '../../oberflaeche/tippen';
import { blockBreite, blockHoehe, nachbarnVon } from './logik';
import type { Gitter, SZug } from './logik';

export function SudokuFeld({ zustand: g, ziehen, hinweis, sag, e }: FeldProps<Gitter, SZug>) {
  const feld = useRef<HTMLDivElement>(null);
  const { b, h } = useGroesse(feld);
  const [wahl, setzeWahl] = useState<number | null>(null);
  const [notiz, setzeNotiz] = useState(false);
  const n = g.n;
  const quer = b > h * 1.15;
  // Hochkant steht der Ziffernblock unten, quer daneben. Seine Tasten bleiben immer groß.
  const taste = quer ? Math.max(48, Math.min(84, (h - 24) / 5 - 6)) : Math.max(50, Math.min(80, h * 0.11));
  const platz = quer ? Math.min(h - 8, b - 3 * 52 - 24) : Math.min(b - 4, h - 2 * taste - 18);
  const s = Math.floor(platz / n);
  const falsch = (i: number) => e.sudokuFehler && g.werte[i] !== 0 && g.werte[i] !== g.loesung[i];
  const markiert = hinweis && hinweis.art === 'zahl' ? hinweis.feld : null;

  useEffect(() => { if (markiert !== null) setzeWahl(markiert); }, [markiert]);
  useEffect(() => {
    if (g.werte.every(Boolean) && g.werte.some((w, i) => w !== g.loesung[i])) sag('Fast geschafft! Irgendwo stimmt eine Zahl noch nicht.');
  }, [g]); // eslint-disable-line

  useTippen(feld, (id) => {
    const nr = Number(id.slice(2));
    if (id[0] === 'f') { setzeWahl(nr); return; }
    if (id === 'n:0') { setzeNotiz(!notiz); return; }
    if (wahl === null) { sag('Tippe zuerst auf ein leeres Feld.'); return; }
    if (g.vorgabe[wahl]) { sag('Diese Zahl steht fest. Wähle ein anderes Feld.'); return; }
    if (id[0] === 'l') { if (g.werte[wahl] || g.notizen[wahl]) ziehen({ art: 'zahl', feld: wahl, zahl: 0 }); return; }
    if (notiz) {
      if (g.werte[wahl]) sag('Hier steht schon eine Zahl. Lösche sie zuerst.');
      else ziehen({ art: 'notiz', feld: wahl, zahl: nr });
    } else if (g.werte[wahl] !== nr) ziehen({ art: 'zahl', feld: wahl, zahl: nr });
  }, e.ruhigeHand);

  const verwandt = wahl === null ? [] : nachbarnVon(n)[wahl];
  const wert = wahl === null ? 0 : g.werte[wahl];
  const bb = blockBreite(n), bh = blockHoehe(n);
  const spalten = quer ? (n === 4 ? 2 : 3) : n === 4 ? 4 : 6;
  const ziffern = Array.from({ length: n }, (_, i) => i + 1);

  return (
    <div ref={feld} className={'feld sudoku' + (quer ? ' quer' : '')} data-feldbreite={s}>
      {b > 0 && <div className="sudokuinhalt">
        <div className="gitter" role="grid" aria-label={`Sudoku ${n} mal ${n}`} style={{ gridTemplateColumns: `repeat(${n}, ${s}px)`, gridAutoRows: s + 'px', fontSize: s * 0.62 }}>
          {g.werte.map((w, i) => {
            const klassen = [];
            if (g.vorgabe[i]) klassen.push('fest');
            if (verwandt.indexOf(i) >= 0) klassen.push('reihe');
            if (w && w === wert) klassen.push('gleich');
            if (falsch(i)) klassen.push('falsch');
            if (wahl === i) klassen.push('wahl');
            if (markiert === i) klassen.push('tipp');
            const x = i % n, y = Math.floor(i / n);
            if ((x + 1) % bb === 0 && x < n - 1) klassen.push('rechts');
            if ((y + 1) % bh === 0 && y < n - 1) klassen.push('unten');
            return (
              <button key={i} data-tipp={'f:' + i} className={klassen.join(' ')} role="gridcell" aria-selected={wahl === i}
                aria-label={`Zeile ${y + 1}, Spalte ${x + 1}, ${w ? `Zahl ${w}` : 'leer'}${g.vorgabe[i] ? ', steht fest' : ''}${falsch(i) ? ', stimmt nicht' : ''}`}>
                {w || (g.notizen[i] ? <small style={{ fontSize: Math.max(11, s * 0.29) }}>{ziffern.map((z) => <i key={z}>{g.notizen[i] & (1 << z) ? z : ''}</i>)}</small> : '')}
              </button>
            );
          })}
        </div>
        <div className="ziffern" style={{ gridTemplateColumns: `repeat(${spalten}, minmax(0, 1fr))`, gridAutoRows: taste + 'px' }}>
          {ziffern.map((z) => {
            const fertig = g.werte.filter((w, i) => w === z && w === g.loesung[i]).length === n;
            return <button key={z} data-tipp={'z:' + z} className={fertig ? 'fertig' : ''} aria-label={`${notiz ? 'Notiz' : 'Zahl'} ${z}${fertig ? ', fertig' : ''}`}>{fertig ? <Icon n="haken" /> : z}</button>;
          })}
          <button data-tipp="n:0" className={'text' + (notiz ? ' an' : '')} aria-pressed={notiz} style={{ gridColumn: `span ${quer ? spalten : n === 9 ? 1 : spalten / 2}` }}>Notiz</button>
          <button data-tipp="l:0" className="text" style={{ gridColumn: `span ${quer ? spalten : n === 9 ? 2 : spalten / 2}` }}>Löschen</button>
        </div>
      </div>}
    </div>
  );
}
