import type { Daten } from '../speicher/daten';
import { leereStatistik } from '../speicher/daten';
import { alleErfolge } from '../speicher/erfolge';
import { spiele } from '../spiele/liste';
import { Stern } from './bilder';

export function Erfolgeseite({ d }: { d: Daten }) {
  const liste = alleErfolge(spiele.map((s) => s.spiel.id));
  const punkte = spiele.reduce((n, s) => n + (d.statistik[s.spiel.id] || leereStatistik()).punkte, 0);
  return (
    <main className="seite">
      <h1>Deine Erfolge</h1>
      <p className="gesamt"><Stern /><span><b>{punkte.toLocaleString('de-DE')}</b> Punkte insgesamt</span></p>
      <div className="spielstaende">
        {spiele.map((s) => {
          const st = d.statistik[s.spiel.id] || leereStatistik();
          return (
            <section key={s.spiel.id} className="stand">
              {s.bild}
              <div>
                <h2>{s.titel}</h2>
                <p>Level <b>{st.level}</b></p>
                <p>Gewonnen: <b>{st.gewonnen}</b></p>
                <p>Punkte: <b>{st.punkte.toLocaleString('de-DE')}</b></p>
              </div>
            </section>
          );
        })}
      </div>
      <p className="klein">Für jede gewonnene Partie gibt es 100 Punkte, bei „Mittel“ 200 und bei „Schwer“ 300. Jeder übrige Hinweis bringt 10 Punkte dazu.</p>
      <h2>Auszeichnungen</h2>
      <ul className="auszeichnungen">
        {liste.map((e) => {
          const da = d.erfolge.indexOf(e.id) >= 0;
          return <li key={e.id} className={da ? 'da' : ''}><Stern voll={da} /><span><b>{e.titel}</b><small>{e.text}</small></span><em>{da ? 'geschafft' : 'noch offen'}</em></li>;
        })}
      </ul>
    </main>
  );
}
