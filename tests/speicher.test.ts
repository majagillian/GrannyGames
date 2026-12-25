import { expect, it } from 'vitest';
import { ausText, stufeFuer, vorgabe } from '../src/speicher/daten';
import { neuePartie, ziehen, zustandVon } from '../src/kern/partie';
import { solitaer } from '../src/spiele/solitaer/logik';

it('Speichern und Laden erhält die Partie genau', () => {
  const d = vorgabe();
  d.name = 'Erna';
  const p = ziehen(solitaer, neuePartie(solitaer, 5, 1, 1), { art: 'stapel' })!;
  d.partien.solitaer = p as never;
  const geladen = ausText(JSON.stringify(d));
  expect(geladen).toEqual(d);
  expect(zustandVon(solitaer, geladen.partien.solitaer as never)).toEqual(zustandVon(solitaer, p));
});

it('fehlende Einstellungen werden ergänzt, kaputte Daten stürzen nicht ab', () => {
  const d = ausText('{"version":1,"name":"Erna","einstellungen":{"uhr":true}}');
  expect(d.name).toBe('Erna');
  expect(d.einstellungen.uhr).toBe(true);
  expect(d.einstellungen.toene).toBe(true);
  for (const t of [null, '', '{kaputt', '5', 'null', '{}']) expect(ausText(t)).toEqual(vorgabe());
});

it('Schwierigkeit: gleichbleibend, steigend und je Spiel', () => {
  const e = vorgabe().einstellungen;
  expect([1, 6, 50].map((l) => stufeFuer(e, 'solitaer', l))).toEqual([1, 1, 1]);
  e.schwierigkeit = { stufe: 1, steigend: true };
  expect([1, 5, 6, 11, 50].map((l) => stufeFuer(e, 'solitaer', l))).toEqual([1, 1, 2, 3, 3]);
  e.jeSpiel.mahjong = { stufe: 2, steigend: false };
  expect(stufeFuer(e, 'mahjong', 50)).toBe(2);
  expect(stufeFuer(e, 'solitaer', 6)).toBe(2);
});
