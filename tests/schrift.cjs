// Prüft alle Seiten und Spiele mit großer Android-Schrift: nichts abgeschnitten, nichts ragt hinaus.
// Vorher "npm run build". BILDER=<Ordner> speichert Bilder.
const { chromium } = require('playwright');
const path = require('path');
const { pruefeSeite } = require('./pruefungen.cjs');
const seite = 'file://' + path.resolve(__dirname, '../dist/index.html');
const spiele = ['Solitär', 'Mahjong', 'Sudoku', 'Memory', 'Wortsuche', 'Gläser sortieren'];

(async () => {
  const b = await chromium.launch();
  let schlecht = 0;
  const lauf = async ([width, height, faktor, schrift]) => {
    const k = await b.newContext({ viewport: { width, height }, hasTouch: true });
    const p = await k.newPage();
    p.setDefaultTimeout(6000);
    const wo = `${width}x${height}, Android-Schrift ${faktor}, App-Schrift ${schrift}`;
    const pruefe = async (was) => {
      if (process.env.BILDER) await p.screenshot({ path: `${process.env.BILDER}/schrift-${width}-${faktor}-${was}.png` });
      await pruefeSeite(p, wo + ': ' + was).catch((e) => { schlecht++; console.error(wo, was, e.actual || e); });
    };
    await p.goto(seite + '?schrift=' + faktor); await pruefe('Willkommen');
    await p.addInitScript((schrift) => localStorage.setItem('grannygames', JSON.stringify({ version: 1, name: 'Annemarie', eingerichtet: true, einstellungen: { schrift, animationen: false },
      joker: { solitaer: { freifeld: 12 }, mahjong: { mischen: 9, paar: 9 }, sudoku: { aufdecken: 9 }, memory: { paar: 9 }, wortsuche: { wort: 9 }, fluessigkeiten: { glas: 9 } } })), schrift);
    await p.reload(); await p.waitForTimeout(200); await pruefe('Start');
    for (const s of ['Erfolge', 'Einstellungen', 'Spiele']) { await p.getByRole('button', { name: s, exact: true }).tap(); await p.waitForTimeout(100); await pruefe(s); }
    for (const s of spiele) {
      await p.getByRole('button', { name: s, exact: true }).tap(); await p.waitForTimeout(400); await pruefe(s + ' Regeln');
      await p.getByRole('button', { name: 'Überspringen' }).tap(); await p.waitForSelector('.feld [data-tipp]');
      await p.getByRole('button', { name: /^Hinweis/ }).tap(); await p.waitForTimeout(150); await pruefe(s);
      await p.getByRole('button', { name: /^Joker/ }).tap(); await pruefe(s + ' Joker'); await p.getByRole('button', { name: 'Jetzt nicht' }).tap();
      await p.getByRole('button', { name: 'Menü' }).tap(); await pruefe(s + ' Menü');
      if (s === 'Sudoku') { await p.getByRole('button', { name: 'Andere Partie' }).tap(); await pruefe('Größenwahl'); await p.getByRole('button', { name: 'Nein, weiterspielen' }).tap(); await p.getByRole('button', { name: 'Menü' }).tap(); }
      await p.getByRole('button', { name: 'Zur Übersicht' }).tap(); await p.waitForTimeout(150);
    }
    console.log(wo + ': geprüft');
    await k.close();
  };
  await Promise.all([[360, 640, 1.3, 'normal'], [360, 640, 2, 'sehrgross'], [640, 360, 1.3, 'gross'], [800, 1280, 1.3, 'sehrgross'], [1280, 800, 2, 'sehrgross']].map((x) => lauf(x).catch((e) => { schlecht++; console.error(e); })));
  await b.close();
  if (schlecht) process.exit(1);
})();
