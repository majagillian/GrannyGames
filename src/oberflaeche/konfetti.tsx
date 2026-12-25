import { useEffect, useMemo } from 'react';
import { Stern } from './bilder';

/** Feier mit Konfetti und Sternen: höchstens drei Sekunden, Tippen beendet sie. */
export function Konfetti({ fertig }: { fertig(): void }) {
  useEffect(() => {
    const u = setTimeout(fertig, 2900);
    return () => clearTimeout(u);
  }, []); // eslint-disable-line
  const teile = useMemo(() => Array.from({ length: 44 }, (_, i) => ({
    left: `${(i * 37 + 11) % 100}%`,
    background: ['#9F0447', '#FFB8E1', '#FB923C', '#1D4E9E', '#1E7A3C'][i % 5],
    animationDelay: `${(i % 11) * 70}ms`,
    borderRadius: i % 3 ? 3 : 20,
    width: 10 + (i % 4) * 3,
    height: 14 + (i % 3) * 5,
  })), []);
  return (
    <button className="feier" onClick={fertig} aria-label="Gewonnen! Feier beenden">
      {teile.map((s, i) => <i key={i} style={s} />)}
      <span className="feiersterne"><Stern /><Stern /><Stern /></span>
      <strong>Gewonnen!</strong>
    </button>
  );
}
