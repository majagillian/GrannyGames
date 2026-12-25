import { useState } from 'react';
import type { SpielEintrag } from '../spiele/eintrag';
import { Dialog } from './dialog';

export function Regeln({ eintrag, fertig, erstesMal }: { eintrag: SpielEintrag; fertig(): void; erstesMal?: boolean }) {
  const [nr, setze] = useState(0);
  const schritt = eintrag.regeln[nr];
  const letzter = nr === eintrag.regeln.length - 1;
  return (
    <Dialog titel={`So geht ${eintrag.titel}`} schliessen={() => (nr > 0 ? setze(nr - 1) : fertig())}>
      <div className="regel" aria-live="polite">
        <div className="regelbild">{schritt.bild}</div>
        <div>
          <h3>{schritt.titel}</h3>
          <p>{schritt.text}</p>
        </div>
      </div>
      <p className="schrittzahl">Schritt {nr + 1} von {eintrag.regeln.length}</p>
      <div className="knopfpaar">
        {nr > 0 ? <button className="knopf hell" onClick={() => setze(nr - 1)}>Zurück</button>
          : <button className="knopf hell" onClick={fertig}>{erstesMal ? 'Überspringen' : 'Schließen'}</button>}
        <button className="knopf" onClick={() => (letzter ? fertig() : setze(nr + 1))}>{letzter ? (erstesMal ? 'Los geht’s' : 'Fertig') : 'Weiter'}</button>
      </div>
    </Dialog>
  );
}
