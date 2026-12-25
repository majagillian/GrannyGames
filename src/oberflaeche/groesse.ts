import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

/** Aktuelle Breite und Höhe eines Elements; passt sich beim Drehen an. */
export function useGroesse(ref: RefObject<HTMLElement | null>) {
  const [g, setze] = useState({ b: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const messen = () => setze((a) => (a.b === el.clientWidth && a.h === el.clientHeight ? a : { b: el.clientWidth, h: el.clientHeight }));
    messen();
    const beobachter = new ResizeObserver(messen);
    beobachter.observe(el);
    return () => beobachter.disconnect();
  }, [ref]);
  return g;
}
