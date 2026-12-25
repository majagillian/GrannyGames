// Der gemeinsame Spielbildschirm: Feld, Meldungszeile und feste Leiste mit Rückgängig, Hinweis und Menü.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HINWEISE_JE_PARTIE, hinweiseUebrig, hinweisHolen, jokerIn, letzteGuteStelle, neuePartie, vonVorn, ziehen, zurueck, zustandVon } from '../kern/partie';
import type { Partie } from '../kern/partie';
import { neuerStartwert } from '../kern/zufall';
import { jokerAendern, leereStatistik, PUNKTE_GEWONNEN, PUNKTE_JE_HINWEIS, punkteFuer, stufeFuer } from '../speicher/daten';
import type { Daten } from '../speicher/daten';
import { alleErfolge } from '../speicher/erfolge';
import { spiele } from '../spiele/liste';
import type { SpielEintrag } from '../spiele/eintrag';
import { Icon, Stern } from './bilder';
import { Dialog } from './dialog';
import { STUFEN } from './einstellungen';
import { Konfetti } from './konfetti';
import { Regeln } from './regeln';
import { rueckmeldung } from './toene';
import { useZurueck } from './zurueck';

type Fenster = null | 'menue' | 'regeln' | 'vonvorn' | 'andere' | 'muster' | 'fest' | 'joker' | 'feier' | 'gewonnen';

interface Props { d: Daten; eintrag: SpielEintrag; aendere(f: (d: Daten) => Daten): void; verlassen(): void; ruhig: boolean }

export function Spielrahmen({ d, eintrag, aendere, verlassen, ruhig }: Props) {
  const { spiel, Feld } = eintrag;
  const id = spiel.id;
  const e = d.einstellungen;
  const p = d.partien[id];
  const st = d.statistik[id] || leereStatistik();
  const neuesSpiel = d.regelnGesehen.indexOf(id) < 0;
  const [fenster, setzeFenster] = useState<Fenster>(neuesSpiel ? 'regeln' : p && p.gewonnen ? 'gewonnen' : null);
  const [meldung, setzeMeldung] = useState('');
  const [laedt, setzeLaedt] = useState(false);
  const [neueErfolge, setzeNeueErfolge] = useState<string[]>([]);
  const [hinweisLesbar, setzeHinweisLesbar] = useState(false);
  const zuletztFest = useRef(-1);
  useZurueck(verlassen);

  const sag = useCallback((text: string) => setzeMeldung(text), []);
  useEffect(() => {
    if (!meldung) return;
    const u = setTimeout(() => setzeMeldung(''), 6000);
    return () => clearTimeout(u);
  }, [meldung]);

  // Der Satz zum Hinweis verschwindet nach einer Weile, die Markierung bleibt.
  useEffect(() => {
    if (!hinweisLesbar) return;
    const u = setTimeout(() => setzeHinweisLesbar(false), 12000);
    return () => clearTimeout(u);
  }, [hinweisLesbar, p && p.hinweis]); // eslint-disable-line

  const setzePartie = useCallback((neu: Partie) => aendere((a) => ({ ...a, partien: { ...a.partien, [id]: neu } })), [aendere, id]);
  /** Kürzt die Zugliste; Joker aus den gestrichenen Zügen kommen zurück. */
  const kuerze = (alt: Partie, neu: Partie) => aendere((a) => jokerAendern({ ...a, partien: { ...a.partien, [id]: neu } }, id, alt.gewonnen ? [] : jokerIn(alt.zuege.slice(neu.zuege.length)), 1));

  const schmal = Math.min(window.innerWidth, window.innerHeight) < 600;
  const standard = (level: number) => (eintrag.standardVariante ? eintrag.standardVariante(stufeFuer(e, id, level), level, schmal) : undefined);

  const beginne = useCallback((level: number, variante?: string) => {
    setzeLaedt(true);
    setzeFenster((f) => (f === 'regeln' ? f : null)); // offene Spielregeln bleiben stehen
    setzeMeldung('');
    // Kurz warten, damit der Ladehinweis erscheint, bevor gemischt wird.
    setTimeout(() => {
      const stufe = stufeFuer(e, id, level);
      const neu = neuePartie(spiel, neuerStartwert(), stufe, level, variante || standard(level));
      zuletztFest.current = -1;
      aendere((a) => {
        const s = a.statistik[id] || leereStatistik();
        return { ...a, zuletzt: id, geloescht: null, partien: { ...a.partien, [id]: neu as Partie }, statistik: { ...a.statistik, [id]: { ...s, gespielt: s.gespielt + 1 } } };
      });
      setzeLaedt(false);
    }, 60);
  }, [spiel, e, id, aendere]);

  useEffect(() => {
    if (!p) beginne(st.level);
    else if (d.zuletzt !== id) aendere((a) => ({ ...a, zuletzt: id }));
  }, []); // eslint-disable-line

  const zustand = useMemo(() => (p ? zustandVon(spiel, p) : null), [p && p.start, p && p.zuege, spiel]); // eslint-disable-line

  // Nach jedem Zug in Ruhe prüfen, ob die Partie noch zu gewinnen ist.
  useEffect(() => {
    if (!p || !zustand || p.gewonnen || p.zuege.length === 0) return;
    const u = setTimeout(() => {
      if (!spiel.festgefahren(zustand)) zuletztFest.current = -1;
      else if (zuletztFest.current < 0) {
        zuletztFest.current = p.zuege.length;
        setzeFenster((f) => f || 'fest');
      }
    }, 900);
    return () => clearTimeout(u);
  }, [zustand]); // eslint-disable-line

  // Uhr: zählt nur, wenn sie eingeschaltet und das Spiel sichtbar ist.
  useEffect(() => {
    if (!e.uhr || !p || p.gewonnen || fenster) return;
    const u = setInterval(() => {
      if (document.hidden) return;
      aendere((a) => {
        const q = a.partien[id];
        return q ? { ...a, partien: { ...a.partien, [id]: { ...q, sekunden: q.sekunden + 1 } } } : a;
      });
    }, 1000);
    return () => clearInterval(u);
  }, [e.uhr, !p || p.gewonnen, fenster, id]); // eslint-disable-line

  const mache = (zug: unknown) => {
    if (!p) return;
    const neu = ziehen(spiel, p, zug);
    if (!neu) return;
    rueckmeldung(neu.gewonnen ? 'sieg' : 'zug', e);
    setzeMeldung('');
    if (!neu.gewonnen) { setzePartie(neu as Partie); return; }
    const gewinn = jokerFuerSieg(spiel, st.gewonnen);
    const punkte = punkteFuer(neu as Partie, hinweiseUebrig(neu as Partie));
    const mitSieg = (a: Daten): Daten => {
      const s = a.statistik[id] || leereStatistik();
      return {
        ...jokerAendern(a, id, gewinn ? [gewinn.id] : [], 1), partien: { ...a.partien, [id]: neu as Partie },
        statistik: { ...a.statistik, [id]: { ...s, gewonnen: s.gewonnen + 1, punkte: s.punkte + punkte, level: neu.level === s.level ? s.level + 1 : s.level } },
      };
    };
    const danach = mitSieg(d);
    setzeNeueErfolge(alleErfolge(spiele.map((s) => s.spiel.id)).filter((x) => d.erfolge.indexOf(x.id) < 0 && x.erreicht(danach)).map((x) => x.titel));
    aendere(mitSieg);
    setzeFenster(ruhig ? 'gewonnen' : 'feier');
  };

  const nimmZurueck = () => {
    if (!p) return;
    if (p.zuege.length === 0) { sag('Es gibt noch nichts zurückzunehmen.'); return; }
    rueckmeldung('zurueck', e);
    setzeMeldung('');
    kuerze(p, zurueck(p));
  };

  const nutzeJoker = (jokerId: string) => {
    const j = spiel.joker.find((x) => x.id === jokerId);
    if (!p || !j || !zustand) return;
    setzeFenster(null);
    const zug = j.zug(zustand);
    const neu = zug && ziehen(spiel, p, zug);
    if (!neu) { sag('Dieser Joker hilft hier gerade nicht. Er bleibt dir erhalten.'); return; }
    if (neu.gewonnen) mache(zug);
    else {
      rueckmeldung('hinweis', e);
      setzePartie(neu as Partie);
    }
    aendere((a) => jokerAendern(a, id, [jokerId], -1));
    sag(`Joker eingesetzt: ${j.titel}.`);
  };

  const zeigeHinweis = () => {
    if (!p) return;
    const neu = hinweisHolen(spiel, p) as Partie;
    if (!neu.hinweis) {
      sag(hinweiseUebrig(p) === 0 ? `Alle ${HINWEISE_JE_PARTIE} Hinweise sind verbraucht. Du kannst Züge zurücknehmen.` : 'Es gibt keinen Zug mehr. Nimm ein paar Züge zurück.');
      return;
    }
    rueckmeldung('hinweis', e);
    setzeMeldung('');
    setzeHinweisLesbar(true);
    if (neu !== p) setzePartie(neu);
  };

  const uebrig = p ? hinweiseUebrig(p) : HINWEISE_JE_PARTIE;
  const hinweis = p && p.hinweis && p.hinweis.beiZug === p.zuege.length ? p.hinweis.zug : null;
  const text = meldung || (hinweis && zustand && hinweisLesbar ? eintrag.hinweisText(zustand, hinweis) : '');
  const oben = !!(hinweis && zustand && eintrag.meldungOben && eintrag.meldungOben(zustand, hinweis));
  const uhr = p ? `${Math.floor(p.sekunden / 60)}:${('0' + (p.sekunden % 60)).slice(-2)}` : '';
  const zu = () => setzeFenster(null);
  const vorrat = d.joker[id] || {};
  const jokerZahl = spiel.joker.reduce((n, j) => n + (vorrat[j.id] || 0), 0);
  // Dieselbe Variante noch einmal, wenn sie selbst gewählt war
  const gewaehlteVariante = p && p.variante !== standard(p.level) ? p.variante : undefined;
  const neuerJoker = p && p.gewonnen ? jokerFuerSieg(spiel, st.gewonnen - 1) : null;
  const frisch = !p || p.zuege.length === 0;

  return (
    <div className={`spielbildschirm hand-${e.hand} spiel-${id}`}>
      <div className="spielfeld">
        {p && zustand && !laedt ? <Feld zustand={zustand} ziehen={mache} hinweis={hinweis} sag={sag} e={{ ...e, animationen: !ruhig }} />
          : <div className="laden" role="status"><span className="kreisel" />{eintrag.mischText}</div>}
      </div>
      <div className={'zeile' + (text ? ' sagt' : '') + (oben ? ' oben' : '')} aria-live="polite">
        {text || (p && <span>Level {p.level} · {STUFEN[p.stufe - 1].text}{e.uhr ? ` · ${uhr}` : ''}</span>)}
      </div>
      <div className={'leiste' + (jokerZahl ? ' vier' : '')}>
        <button onClick={nimmZurueck} aria-disabled={frisch}><Icon n="zurueck" />Rückgängig</button>
        <button onClick={zeigeHinweis} aria-disabled={uebrig === 0} aria-label={`Hinweis, noch ${uebrig}`}><Icon n="hinweis" />Hinweis ({uebrig})</button>
        {jokerZahl > 0 && <button onClick={() => setzeFenster('joker')} aria-label={`Joker, du hast ${jokerZahl}`}><Icon n="joker" />Joker ({jokerZahl})</button>}
        <button onClick={() => setzeFenster('menue')}><Icon n="menue" />Menü</button>
      </div>

      {fenster === 'menue' && (
        <Dialog titel={eintrag.titel} schliessen={zu}>
          <div className="knopfliste">
            <button className="knopf" onClick={zu}><Icon n="weiter" />Weiterspielen</button>
            <button className="knopf hell" onClick={() => (frisch ? zu() : setzeFenster('vonvorn'))}><Icon n="neu" />Neu starten</button>
            <button className="knopf hell" onClick={() => (eintrag.varianten ? setzeFenster('muster') : frisch ? beginne(st.level) : setzeFenster('andere'))}><Icon n="karten" />Andere Partie</button>
            <button className="knopf hell" onClick={() => setzeFenster('regeln')}><Icon n="regeln" />Spielregeln</button>
            <button className="knopf hell" onClick={verlassen}><Icon n="haus" />Zur Übersicht</button>
          </div>
        </Dialog>
      )}
      {fenster === 'joker' && (
        <Dialog titel="Deine Joker" schliessen={zu}>
          <p>Joker sind kleine Helfer. Du bekommst nach jedem Sieg einen neuen.</p>
          <div className="knopfliste">
            {spiel.joker.filter((j) => (vorrat[j.id] || 0) > 0).map((j) => (
              <button key={j.id} className="knopf hell zweizeilig" onClick={() => nutzeJoker(j.id)}><span><b>{j.titel} ({vorrat[j.id]})</b><small>{j.text}</small></span></button>
            ))}
            <button className="knopf" onClick={zu}>Jetzt nicht</button>
          </div>
        </Dialog>
      )}
      {fenster === 'vonvorn' && p && (
        <Dialog titel="Von vorn beginnen?" schliessen={zu}>
          <p>Du bekommst dieselbe Partie noch einmal vom Anfang.</p>
          <div className="knopfliste">
            <button className="knopf" onClick={zu}>Nein, weiterspielen</button>
            <button className="knopf hell" onClick={() => { zuletztFest.current = -1; kuerze(p, vonVorn(p)); setzeMeldung(''); zu(); }}>Ja, von vorn</button>
          </div>
        </Dialog>
      )}
      {fenster === 'andere' && (
        <Dialog titel="Eine andere Partie?" schliessen={zu}>
          <p>Die jetzige Partie ist dann weg.</p>
          <div className="knopfliste">
            <button className="knopf" onClick={zu}>Nein, weiterspielen</button>
            <button className="knopf hell" onClick={() => beginne(st.level)}>Ja, andere Partie</button>
          </div>
        </Dialog>
      )}
      {fenster === 'muster' && eintrag.varianten && (
        <Dialog titel={eintrag.variantenFrage || 'Welche Partie?'} schliessen={zu}>
          {!frisch && <p>Die jetzige Partie ist dann weg.</p>}
          <div className="knopfliste">
            {eintrag.varianten.map((v) => (
              <button key={v.id} className="knopf hell zweizeilig" onClick={() => beginne(st.level, v.id)}><span><b>{v.titel}</b><small>{v.text}</small></span></button>
            ))}
            <button className="knopf" onClick={zu}>Nein, weiterspielen</button>
          </div>
        </Dialog>
      )}
      {fenster === 'regeln' && (
        <Regeln eintrag={eintrag} erstesMal={neuesSpiel} fertig={() => {
          if (neuesSpiel) aendere((a) => ({ ...a, regelnGesehen: a.regelnGesehen.concat([id]) }));
          zu();
        }} />
      )}
      {fenster === 'fest' && p && (
        <Dialog titel="Hier geht es nicht weiter" schliessen={zu}>
          <p>Das passiert jedem einmal. Von hier aus lässt sich die Partie nicht mehr gewinnen. Ein Stück weiter vorne aber schon.</p>
          <div className="knopfliste">
            <button className="knopf" onClick={() => { zuletztFest.current = -1; kuerze(p, zurueck(p, letzteGuteStelle(spiel, p))); zu(); sag('Von hier aus kannst du noch gewinnen.'); }}><Icon n="zurueck" />Zurück zur guten Stelle</button>
            <button className="knopf hell" onClick={() => { zuletztFest.current = -1; kuerze(p, vonVorn(p)); zu(); }}><Icon n="neu" />Von vorn beginnen</button>
            {spiel.mischen && <button className="knopf hell" onClick={() => {
              const z = zustand && spiel.mischen!(zustand);
              zu();
              if (!z) { sag('Mischen hilft hier nicht mehr. Nimm ein paar Züge zurück.'); return; }
              zuletztFest.current = -1;
              mache(z);
              sag('Die Steine sind neu gemischt.');
            }}><Icon n="mischen" />Steine mischen</button>}
            <button className="knopf hell" onClick={zu}>Selbst weiterschauen</button>
          </div>
        </Dialog>
      )}
      {fenster === 'feier' && <Konfetti fertig={() => setzeFenster('gewonnen')} />}
      {fenster === 'gewonnen' && p && (
        <Dialog titel={d.name ? `Gewonnen, ${d.name}!` : 'Gewonnen!'} schliessen={verlassen}>
          <p className="punktzeile"><Stern /><span><b>{punkteFuer(p, uebrig)} Punkte</b><small>{PUNKTE_GEWONNEN * p.stufe} für den Sieg{uebrig > 0 && `, ${PUNKTE_JE_HINWEIS * uebrig} für ${uebrig} übrige Hinweise`}</small></span></p>
          {neuerJoker && <p className="neuerfolg">Dein neuer Joker: <b>{neuerJoker.titel}</b></p>}
          {neueErfolge.map((t) => <p key={t} className="neuerfolg">Neue Auszeichnung: <b>{t}</b></p>)}
          <div className="knopfliste">
            <button className="knopf" onClick={() => beginne(st.level, gewaehlteVariante)}><Icon n="weiter" />Weiter mit Level{'\u00A0'}{st.level}</button>
            <button className="knopf hell" onClick={() => { setzePartie(vonVorn(p)); zu(); }}><Icon n="neu" />Dieselbe Partie noch einmal</button>
            <button className="knopf hell" onClick={verlassen}><Icon n="haus" />Zur Übersicht</button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/** Nach jedem Sieg gibt es reihum einen der Joker des Spiels. */
function jokerFuerSieg(spiel: SpielEintrag['spiel'], siegeBisher: number) {
  return spiel.joker.length ? spiel.joker[siegeBisher % spiel.joker.length] : null;
}
