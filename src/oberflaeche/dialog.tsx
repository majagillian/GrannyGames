import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useZurueck } from './zurueck';

export function Dialog({ titel, schliessen, children }: { titel: string; schliessen(): void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useZurueck(schliessen);
  useEffect(() => {
    const vorher = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => { if (vorher && vorher.focus) vorher.focus(); };
  }, []);
  const taste = (ev: React.KeyboardEvent) => {
    if (ev.key === 'Escape') schliessen();
    if (ev.key !== 'Tab' || !ref.current) return;
    const knoepfe = ref.current.querySelectorAll<HTMLElement>('button, input');
    const erster = knoepfe[0], letzter = knoepfe[knoepfe.length - 1];
    if (!erster) return;
    if (ev.shiftKey && (document.activeElement === erster || document.activeElement === ref.current)) { ev.preventDefault(); letzter.focus(); }
    else if (!ev.shiftKey && document.activeElement === letzter) { ev.preventDefault(); erster.focus(); }
  };
  return (
    <div className="schleier" onKeyDown={taste}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={titel} tabIndex={-1} ref={ref}>
        <h2>{titel}</h2>
        {children}
      </div>
    </div>
  );
}
