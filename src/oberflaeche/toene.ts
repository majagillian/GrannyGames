// Kleine, selbst erzeugte Töne. Es gibt keine Tondateien.
let kontext: AudioContext | null = null;

function ton(frequenz: number, beginn: number, dauer: number, laut: number) {
  if (!kontext) return;
  const o = kontext.createOscillator();
  const g = kontext.createGain();
  const t = kontext.currentTime + beginn;
  o.type = 'triangle';
  o.frequency.value = frequenz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(laut, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
  o.connect(g);
  g.connect(kontext.destination);
  o.start(t);
  o.stop(t + dauer + 0.02);
}

const melodien = {
  zug: [[330, 0, 0.09]],
  zurueck: [[260, 0, 0.09]],
  hinweis: [[520, 0, 0.14], [660, 0.1, 0.2]],
  nein: [[190, 0, 0.12]],
  sieg: [[523, 0, 0.2], [659, 0.15, 0.2], [784, 0.3, 0.2], [1047, 0.45, 0.5]],
};
const ruettler = { zug: 12, zurueck: 12, hinweis: 20, nein: 35, sieg: [50, 60, 50, 60, 120] };

export function rueckmeldung(art: keyof typeof melodien, e: { toene: boolean; vibration: boolean }) {
  try {
    if (e.toene) {
      if (!kontext) kontext = new AudioContext();
      if (kontext.state === 'suspended') void kontext.resume();
      melodien[art].forEach(([f, b, d]) => ton(f, b, d, 0.12));
    }
    if (e.vibration && navigator.vibrate) navigator.vibrate(ruettler[art]);
  } catch { /* ohne Ton geht es auch */ }
}
