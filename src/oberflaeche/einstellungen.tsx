import { useState } from 'react';
import type { ReactNode } from 'react';
import { leererSpielstand } from '../speicher/daten';
import type { Daten, Einstellungen, Schwierigkeit } from '../speicher/daten';
import type { Stufe } from '../kern/spiel';
import type { SpielEintrag } from '../spiele/eintrag';
import { spiele } from '../spiele/liste';
import { Icon } from './bilder';
import { Dialog } from './dialog';
import { Regeln } from './regeln';

declare const __VERSION__: string; // kommt aus package.json

export const STUFEN: { wert: Stufe; text: string }[] = [{ wert: 1, text: 'Leicht' }, { wert: 2, text: 'Mittel' }, { wert: 3, text: 'Schwer' }];

export function Wahl<T extends string | number>({ titel, wert, moeglich, setze }: { titel: string; wert: T; moeglich: { wert: T; text: string }[]; setze(w: T): void }) {
  return (
    <div className="wahl" role="radiogroup" aria-label={titel}>
      <p>{titel}</p>
      <div>{moeglich.map((m) => (
        <button key={m.wert} role="radio" aria-checked={m.wert === wert} onClick={() => setze(m.wert)}>
          {m.wert === wert && <Icon n="haken" g={22} />}{m.text}
        </button>
      ))}</div>
    </div>
  );
}

export function Schalter({ titel, text, an, setze }: { titel: string; text?: ReactNode; an: boolean; setze(an: boolean): void }) {
  return (
    <button className="schalter" role="switch" aria-checked={an} aria-label={titel.replace(/\u00AD/g, '')} onClick={() => setze(!an)}>
      <span><b>{titel}</b>{text && <small>{text}</small>}</span>
      <i aria-hidden="true"><u /><em>{an ? 'an' : 'aus'}</em></i>
    </button>
  );
}

/** Der Augenfreundliche Modus stellt mehrere Dinge auf einmal ein. */
export const augenModus = (an: boolean): Partial<Einstellungen> => ({
  augenfreundlich: an, kontrast: an, grosseKarten: an, ...(an ? { steinZiffern: true, abdunkeln: true } : {}),
});

function SchwierigkeitWahl({ s, setze }: { s: Schwierigkeit; setze(s: Schwierigkeit): void }) {
  return (
    <>
      <Wahl titel="Schwierigkeit am Anfang" wert={s.stufe} moeglich={STUFEN} setze={(stufe) => setze({ ...s, stufe })} />
      <Schalter titel="Wird langsam schwieriger" text="Alle fünf Level eine Stufe schwerer" an={s.steigend} setze={(steigend) => setze({ ...s, steigend })} />
    </>
  );
}

export function Einstellungsseite({ d, aendere }: { d: Daten; aendere(f: (d: Daten) => Daten): void }) {
  const [frage, setzeFrage] = useState(false);
  const [regeln, setzeRegeln] = useState<SpielEintrag | null>(null);
  const e = d.einstellungen;
  const setze = (neu: Partial<Einstellungen>) => aendere((a) => ({ ...a, einstellungen: { ...a.einstellungen, ...neu } }));
  const schalter = (feld: keyof Einstellungen, titel: string, text?: string) => (
    <Schalter titel={titel} text={text} an={e[feld] as boolean} setze={(an) => setze({ [feld]: an })} />
  );
  return (
    <main className="seite einstellungen">
      <h1>Einstellungen</h1>

      <section>
        <h2>Sehen</h2>
        <Wahl titel="Schriftgröße" wert={e.schrift} setze={(schrift) => setze({ schrift })}
          moeglich={[{ wert: 'normal', text: 'Normal' }, { wert: 'gross', text: 'Groß' }, { wert: 'sehrgross', text: 'Sehr groß' }]} />
        <Schalter titel={'Augen\u00ADfreundlicher Modus'} text="Heller, warmer Hintergrund mit dunkler Schrift, große Kartenwerte und kräftige Linien" an={e.augenfreundlich} setze={(an) => setze(augenModus(an))} />
        {schalter('kontrast', 'Hoher Kontrast', 'Kräftigere Schrift und deutlichere Linien')}
        {schalter('grosseKarten', 'Extra große Kartenwerte')}
        {schalter('vierFarben', 'Vier Farben', 'Jedes Kartenzeichen hat seine eigene Farbe')}
        {schalter('steinZiffern', 'Große Ziffern auf Mahjong-Steinen')}
        {schalter('abdunkeln', 'Eingeklemmte Steine dunkler zeigen')}
        {schalter('sudokuFehler', 'Falsche Zahlen beim Sudoku zeigen')}
      </section>

      <section>
        <h2>Tippen</h2>
        {schalter('ruhigeHand', 'Hilfe bei zittrigen Händen', 'Verrutschen und doppeltes Tippen machen nichts')}
        <Wahl titel="Ich halte das Gerät quer. Die Knöpfe sind" wert={e.hand} setze={(hand) => setze({ hand })} moeglich={[{ wert: 'links', text: 'links' }, { wert: 'rechts', text: 'rechts' }]} />
      </section>

      <section>
        <h2>Schwierigkeit</h2>
        <p className="klein">Gilt ab der nächsten neuen Partie.</p>
        <SchwierigkeitWahl s={e.schwierigkeit} setze={(schwierigkeit) => setze({ schwierigkeit })} />
        {spiele.map((s) => {
          const id = s.spiel.id;
          const eigene = e.jeSpiel[id];
          return (
            <div key={id} className="jespiel">
              <Schalter titel={`${s.titel} anders einstellen`} an={!!eigene} setze={(an) => setze({ jeSpiel: { ...e.jeSpiel, [id]: an ? { ...e.schwierigkeit } : undefined } })} />
              {eigene && <SchwierigkeitWahl s={eigene} setze={(neu) => setze({ jeSpiel: { ...e.jeSpiel, [id]: neu } })} />}
            </div>
          );
        })}
      </section>

      <section>
        <h2>Töne und Bewegung</h2>
        {schalter('toene', 'Töne')}
        {schalter('vibration', 'Vibration')}
        {schalter('animationen', 'Bewegte Bilder', 'Gleitende Karten und Konfetti beim Gewinnen')}
        {schalter('uhr', 'Uhr anzeigen')}
      </section>

      <section>
        <h2>Spielregeln</h2>
        {spiele.map((s) => <button key={s.spiel.id} className="knopf hell breit" onClick={() => setzeRegeln(s)}><Icon n="regeln" />{s.titel}</button>)}
      </section>

      <section>
        <h2>Dein Name</h2>
        <label className="eingabe"><span>So begrüßt dich die App</span>
          <input id="name" type="text" maxLength={20} autoComplete="off" value={d.name} onChange={(ev) => { const name = ev.target.value; aendere((a) => ({ ...a, name })); }} />
        </label>
      </section>

      <section>
        <h2>Spielstand</h2>
        {d.geloescht && (
          <div className="meldung" role="status">
            <p>Dein Spielstand wurde gelöscht.</p>
            <button className="knopf breit" onClick={() => aendere((a) => (a.geloescht ? { ...a, ...a.geloescht, geloescht: null } : a))}><Icon n="zurueck" />Rückgängig machen</button>
          </div>
        )}
        <button className="knopf hell breit" onClick={() => setzeFrage(true)}>Spielstand zurücksetzen</button>
      </section>

      <p className="klein">GrannyGames {__VERSION__}. Alles bleibt auf diesem Gerät. Die App braucht kein Internet.</p>

      {frage && (
        <Dialog titel="Alles auf Anfang?" schliessen={() => setzeFrage(false)}>
          <p>Punkte, Level, Auszeichnungen, Joker und angefangene Partien werden gelöscht. Dein Name und die Einstellungen bleiben.</p>
          <div className="knopfliste">
            <button className="knopf" onClick={() => setzeFrage(false)}>Nein, alles behalten</button>
            <button className="knopf hell" onClick={() => {
              aendere((a) => ({ ...a, ...leererSpielstand(), geloescht: { partien: a.partien, statistik: a.statistik, erfolge: a.erfolge, joker: a.joker, zuletzt: a.zuletzt } }));
              setzeFrage(false);
            }}>Ja, zurücksetzen</button>
          </div>
        </Dialog>
      )}
      {regeln && <Regeln eintrag={regeln} fertig={() => setzeRegeln(null)} />}
    </main>
  );
}
