import { useCallback, useEffect, useRef, useState } from 'react';
import { ausText } from '../speicher/daten';
import type { Daten } from '../speicher/daten';
import { alleErfolge } from '../speicher/erfolge';
import { speicher } from '../speicher/speicher';
import { spiele, spielMit } from '../spiele/liste';
import { Icon } from './bilder';
import { systemSchrift } from './geraet';
import { Einstellungsseite } from './einstellungen';
import { Erfolgeseite } from './erfolgeseite';
import { Spielrahmen } from './spielrahmen';
import { Startseite } from './start';
import { Willkommen } from './willkommen';
import { useZurueck } from './zurueck';

const TABS = [{ id: 'spiele', text: 'Spiele' }, { id: 'erfolge', text: 'Erfolge' }, { id: 'einstellungen', text: 'Einstellungen' }];
const GROESSE = { normal: 100, gross: 118, sehrgross: 136 };
const liste = alleErfolge(spiele.map((s) => s.spiel.id));

function Nebenseite({ zurueck, children }: { zurueck(): void; children: React.ReactNode }) {
  useZurueck(zurueck);
  return <>{children}</>;
}

export function App() {
  const [d, setzeDaten] = useState<Daten | null>(null);
  const [tab, setzeTab] = useState('spiele');
  const [spiel, setzeSpiel] = useState<string | null>(null);
  const [system, setzeSystem] = useState(1);
  const geladen = useRef(false);

  useEffect(() => { 
    void Promise.all([speicher.lesen().catch(() => null), systemSchrift()]).then(([t, s]) => { geladen.current = true; setzeSystem(s); setzeDaten(ausText(t)); });
  }, []);
  // Nach jeder Änderung sofort speichern.
  useEffect(() => { if (d && geladen.current) void speicher.schreiben(JSON.stringify(d)); }, [d]);

  const aendere = useCallback((f: (d: Daten) => Daten) => setzeDaten((a) => {
    if (!a) return a;
    const neu = f(a);
    const dazu = liste.filter((e) => neu.erfolge.indexOf(e.id) < 0 && e.erreicht(neu)).map((e) => e.id);
    return dazu.length ? { ...neu, erfolge: neu.erfolge.concat(dazu) } : neu;
  }), []);

  const wenigBewegung = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ruhig = !!d && (!d.einstellungen.animationen || wenigBewegung);
  useEffect(() => {
    if (!d) return;
    const h = document.documentElement;
    // Tablets liegen meist weiter weg, dort ist alles etwas größer.
    const tablet = Math.min(window.innerWidth, window.innerHeight) >= 600 ? 1.15 : 1;
    h.style.fontSize = Math.min(185, GROESSE[d.einstellungen.schrift] * tablet * system) + '%';
    h.className = [d.einstellungen.augenfreundlich ? 'augen' : '', d.einstellungen.kontrast ? 'kontrast' : '', ruhig ? 'ruhig' : '',
      window.innerWidth < 600 && GROESSE[d.einstellungen.schrift] * system > 150 ? 'riesig' : ''] // einspaltig statt nebeneinander
     .join(' ');
  }, [d, ruhig, system]);

  if (!d) return <div className="laden" role="status"><span className="kreisel" />Einen Moment …</div>;
  if (!d.eingerichtet) return <Willkommen d={d} aendere={aendere} />;
  if (spiel) return <Spielrahmen key={spiel} d={d} eintrag={spielMit(spiel)} aendere={aendere} verlassen={() => { setzeSpiel(null); setzeTab('spiele'); }} ruhig={ruhig} />;
  return (
    <div className="huelle">
      <div className="inhalt" key={tab} tabIndex={0}>
        {tab === 'spiele' && <Startseite d={d} oeffne={setzeSpiel} />}
        {tab === 'erfolge' && <Nebenseite zurueck={() => setzeTab('spiele')}><Erfolgeseite d={d} /></Nebenseite>}
        {tab === 'einstellungen' && <Nebenseite zurueck={() => setzeTab('spiele')}><Einstellungsseite d={d} aendere={aendere} /></Nebenseite>}
      </div>
      <nav className="tabs" aria-label="Hauptmenü">
        {TABS.map((t) => (
          <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setzeTab(t.id)}><Icon n={t.id} /><span>{t.text}</span></button>
        ))}
      </nav>
    </div>
  );
}
