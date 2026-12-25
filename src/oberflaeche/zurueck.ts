// Zurück-Taste und -Geste: führt immer genau einen Schritt zurück.
// Jeder offene Bildschirm oder Dialog meldet sich an; der zuletzt angemeldete reagiert.
import { useEffect, useRef } from 'react';

const stapel: { aktuell: () => void }[] = [];
let sperre = false; // liegt gerade ein Eintrag im Verlauf, der die App offen hält?

function sichern() {
  if (sperre || stapel.length === 0) return;
  try { history.pushState({ grannygames: 1 }, ''); sperre = true; } catch { /* nicht überall erlaubt */ }
}

window.addEventListener('popstate', () => {
  sperre = false;
  const oben = stapel[stapel.length - 1];
  if (oben) oben.aktuell();
  setTimeout(sichern, 0);
});

export function useZurueck(aktion: () => void) {
  const ref = useRef(aktion);
  ref.current = aktion;
  useEffect(() => {
    const eintrag = { aktuell: () => ref.current() };
    stapel.push(eintrag);
    sichern();
    return () => { stapel.splice(stapel.indexOf(eintrag), 1); };
  }, []);
}
