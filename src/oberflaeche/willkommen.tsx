import { useState } from 'react';
import type { Daten } from '../speicher/daten';
import { augenModus, Schalter, Wahl } from './einstellungen';
import { Lampe } from './bilder';

/** Erster Start: Name, danach Schriftgröße. */
export function Willkommen({ d, aendere }: { d: Daten; aendere(f: (d: Daten) => Daten): void }) {
  const [schritt, setzeSchritt] = useState(1);
  const [name, setzeName] = useState(d.name);
  const [leer, setzeLeer] = useState(false);
  const e = d.einstellungen;
  const sauber = name.trim();
  if (schritt === 1) {
    return (
      <main className="willkommen">
        <Lampe />
        <form onSubmit={(ev) => { ev.preventDefault(); if (!sauber) { setzeLeer(true); return; } aendere((a) => ({ ...a, name: sauber })); setzeSchritt(2); }}>
          <h1>Schön, dass du da bist!</h1>
          <label className="eingabe"><span>Wie heißt du?</span>
            <input id="name" type="text" maxLength={20} autoComplete="off" value={name} onChange={(ev) => setzeName(ev.target.value)} />
          </label>
          {leer && !sauber && <p className="meldung" role="alert">Schreib deinen Namen in das Feld. Oder tippe auf „Ohne Namen weiter“.</p>}
          <button className="knopf breit" type="submit" aria-disabled={!sauber}>Weiter</button>
          <button className="knopf hell breit" type="button" onClick={() => { aendere((a) => ({ ...a, name: '' })); setzeSchritt(2); }}>Ohne Namen weiter</button>
        </form>
      </main>
    );
  }
  return (
    <main className="willkommen">
      <div className="formular">
        <h1>{d.name ? `Hallo ${d.name}!` : 'Hallo!'}</h1>
        <p>Kannst du das hier gut lesen? Wenn nicht, wähle eine größere Schrift.</p>
        <Wahl titel="Schriftgröße" wert={e.schrift} setze={(schrift) => aendere((a) => ({ ...a, einstellungen: { ...a.einstellungen, schrift } }))}
          moeglich={[{ wert: 'normal', text: 'Normal' }, { wert: 'gross', text: 'Groß' }, { wert: 'sehrgross', text: 'Sehr groß' }]} />
        <Schalter titel={'Augen\u00ADfreundlicher Modus'} text="Heller, warmer Hintergrund und große Kartenwerte" an={e.augenfreundlich}
          setze={(an) => aendere((a) => ({ ...a, einstellungen: { ...a.einstellungen, ...augenModus(an) } }))} />
        <button className="knopf breit" onClick={() => aendere((a) => ({ ...a, eingerichtet: true }))}>Zu den Spielen</button>
        <p className="klein">Das kannst du später in den Einstellungen ändern.</p>
      </div>
    </main>
  );
}
