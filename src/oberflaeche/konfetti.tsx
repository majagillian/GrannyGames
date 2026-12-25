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
    background: ['#F0CB86', '#9F0447', '#D6A03C', '#FFB8E1', '#FBF4E2'][i % 5],
    animationDelay: `${(i % 11) * 70}ms`,
    borderRadius: i % 3 ? 1 : 20,
    width: 6 + (i % 4) * 2,
    height: 9 + (i % 3) * 4,
  })), []);
  return (
    <button className="feier" onClick={fertig} aria-label="Gewonnen! Feier beenden">
      {teile.map((s, i) => <i key={i} style={s} />)}
      <span className="feiersterne"><Stern /><Stern /><Stern /></span>
      <strong>Gewonnen!</strong>
    </button>
  );
}
