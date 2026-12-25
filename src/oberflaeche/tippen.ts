// Tippen, das Zittern verzeiht:
// - Verrutscht der Finger beim Tippen, zählt die Stelle, die zuerst berührt wurde.
// - Knapp daneben getippt zählt für das nächstgelegene Element.
// - Schnelle Doppelberührungen an derselben Stelle zählen nur einmal.
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const NAEHE = 26; // px neben einem Element, die noch zählen

function naechstes(feld: HTMLElement, ziel: EventTarget | null, x: number, y: number): string | null {
  const direkt = ziel instanceof Element ? ziel.closest('[data-tipp]') : null;
  if (direkt && feld.contains(direkt)) return direkt.getAttribute('data-tipp');
  let bestes: string | null = null;
  let abstand = NAEHE;
  feld.querySelectorAll('[data-tipp]').forEach((el) => {
    const r = el.getBoundingClientRect();
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < abstand) {
      abstand = d;
      bestes = el.getAttribute('data-tipp');
    }
  });
  return bestes;
}

export function useTippen(feld: RefObject<HTMLElement | null>, beiTipp: (id: string) => void, ruhigeHand: boolean) {
  const aktuell = useRef(beiTipp);
  aktuell.current = beiTipp;

  useEffect(() => {
    const el = feld.current;
    if (!el) return;
    let start: { id: string | null; x: number; y: number; zeiger: number } | null = null;
    let letzter = { zeit: 0, x: -999, y: -999 };
    let zeigerZeit = -9999;
    const weite = ruhigeHand ? 60 : 20;
    // Den Stapel tippt man absichtlich mehrmals an, dort ist die Pause kürzer.
    const pause = (id: string) => (ruhigeHand && id !== 'stapel' ? 500 : 300);

    const runter = (ev: PointerEvent) => {
      if (start || !ev.isPrimary) return; // zweiter Finger oder Handballen zählt nicht
      start = { id: naechstes(el, ev.target, ev.clientX, ev.clientY), x: ev.clientX, y: ev.clientY, zeiger: ev.pointerId };
    };
    const hoch = (ev: PointerEvent) => {
      if (!start || ev.pointerId !== start.zeiger) return;
      const s = start;
      start = null;
      const jetzt = Date.now();
      zeigerZeit = jetzt;
      if (Math.abs(ev.clientX - s.x) > weite || Math.abs(ev.clientY - s.y) > weite) return;
      if (!s.id) return;
      if (jetzt - letzter.zeit < pause(s.id) && Math.abs(s.x - letzter.x) < 30 && Math.abs(s.y - letzter.y) < 30) return;
      letzter = { zeit: jetzt, x: s.x, y: s.y };
      aktuell.current(s.id);
    };
    const abbruch = () => { start = null; };
    // Tastatur und TalkBack lösen nur "click" aus, ohne Berührung davor.
    const klick = (ev: MouseEvent) => {
      if (Date.now() - zeigerZeit < 700) return;
      const id = ev.target instanceof Element ? ev.target.closest('[data-tipp]') : null;
      if (id) aktuell.current(id.getAttribute('data-tipp') as string);
    };
    el.addEventListener('pointerdown', runter);
    window.addEventListener('pointerup', hoch);
    window.addEventListener('pointercancel', abbruch);
    el.addEventListener('click', klick);
    return () => {
      el.removeEventListener('pointerdown', runter);
      window.removeEventListener('pointerup', hoch);
      window.removeEventListener('pointercancel', abbruch);
      el.removeEventListener('click', klick);
    };
  }, [feld, ruhigeHand]);
}
