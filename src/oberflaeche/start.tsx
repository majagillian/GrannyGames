import type { Daten } from '../speicher/daten';
import { spiele, spielMit } from '../spiele/liste';
import { Icon, kommendeSpiele, Lampe } from './bilder';

function gruss(): string {
  const h = new Date().getHours();
  return h < 5 ? 'Hallo' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Guten Tag' : 'Guten Abend';
}

export function Startseite({ d, oeffne }: { d: Daten; oeffne(id: string): void }) {
  const offen = (id: string) => { const p = d.partien[id]; return !!p && !p.gewonnen && p.zuege.length > 0; };
  const weiter = d.zuletzt && offen(d.zuletzt) ? d.zuletzt : spiele.map((s) => s.spiel.id).find(offen);
  return (
    <main className="seite start">
      <header className="kopf">
        <div>
          <h1>{gruss()}{d.name ? `, ${d.name}` : ''}!</h1>
          <p>Was möchtest du spielen?</p>
        </div>
        <Lampe />
      </header>
      {weiter && (
        <button className="weiterspielen" onClick={() => oeffne(weiter)}>
          <Icon n="weiter" g={34} />
          <span><b>Weiterspielen</b><small>{spielMit(weiter).titel}, Level {d.partien[weiter]!.level}</small></span>
        </button>
      )}
      <div className="kacheln">
        {spiele.map((s) => (
          <button key={s.spiel.id} className="kachel" onClick={() => oeffne(s.spiel.id)}>
            <span className="bild">{s.bild}</span>
            <b>{s.titel}</b>
          </button>
        ))}
        {kommendeSpiele.map((s) => (
          <div key={s.titel} className="kachel kommt">
            <span className="bild">{s.bild}</span>
            <b>{s.titel}</b>
            <small>kommt bald</small>
          </div>
        ))}
      </div>
    </main>
  );
}
