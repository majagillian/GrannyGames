// Spielt jedes Spiel in vier Bildschirmgrößen durch Tippen bis zum Sieg (Solitär und Mahjong: tests/oberflaeche.cjs prüft den Ablauf).
// Vorher "npm run build". SPIELE=sudoku,memory schränkt ein, BILDER=<Ordner> speichert Bilder.
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');
const { pruefeSeite } = require('./pruefungen.cjs');

const seite = 'file://' + path.resolve(__dirname, '../dist/index.html');
const groessen = { handy: [360, 640], handyQuer: [640, 360], tablet: [800, 1280], tabletQuer: [1280, 800] };
const titel = { sudoku: 'Sudoku', memory: 'Memory', wortsuche: 'Wortsuche', fluessigkeiten: 'Gläser sortieren' };
const daten = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('grannygames')));

// Löser für die Gläser, nur für den Test: Breitensuche ist zu langsam, daher Tiefensuche mit Merkliste
function giessWeg(start) {
  const gesehen = new Set(), zuege = [];
  const oben = (g) => { let n = 0; while (n < g.length && g[g.length - 1 - n] === g[g.length - 1]) n++; return n; };
  const suche = (gl) => {
    if (gl.every((g) => !g.length || (g.length === 4 && oben(g) === 4))) return true;
    const m = gl.map((g) => g.join('')).sort().join('|');
    if (gesehen.has(m)) return false;
    gesehen.add(m);
    for (const leer of [false, true]) for (let a = 0; a < gl.length; a++) for (let b = 0; b < gl.length; b++) {
      const v = gl[a], z = gl[b], n = oben(v);
      if (a === b || !v.length || n === 4 || z.length + n > 4 || !z.length !== leer || (leer && n === v.length) || (z.length && z[z.length - 1] !== v[v.length - 1])) continue;
      const neu = gl.slice(); neu[b] = z.concat(v.slice(-n)); neu[a] = v.slice(0, -n);
      zuege.push(a, b);
      if (suche(neu)) return true;
      zuege.splice(-2);
    }
    return false;
  };
  assert(suche(start));
  return zuege;
}

// Alle Tipper, die eine Partie gewinnen
function tipper(spiel, s) {
  if (spiel === 'sudoku') return s.vorgabe.flatMap((v, i) => (v ? [] : ['f:' + i, 'z:' + s.loesung[i]]));
  if (spiel === 'memory') return s.karten.flatMap((b, i) => (s.karten.indexOf(b) === i ? [i, s.karten.lastIndexOf(b)] : []));
  if (spiel === 'wortsuche') return s.woerter.flatMap((w) => [w.von, w.bis]);
  return giessWeg(s.glaeser);
}

(async () => {
  const b = await chromium.launch();
  const auswahl = (process.env.SPIELE || Object.keys(titel).join()).split(',');
  const lauf = async (spiel, name, stufe) => {
    const [width, height] = groessen[name];
    const wo = `${titel[spiel]} ${name} Stufe ${stufe}`;
    const k = await b.newContext({ viewport: { width, height }, hasTouch: true });
    const p = await k.newPage();
    p.setDefaultTimeout(8000);
    const fehler = [];
    p.on('pageerror', (e) => fehler.push(String(e)));
    p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) fehler.push('Netzwerkaufruf: ' + r.url()); });
    const foto = (n) => (process.env.BILDER ? p.screenshot({ path: `${process.env.BILDER}/${spiel}-${name}-${stufe}-${n}.png` }) : null);
    await p.addInitScript(({ stufe }) => {
      if (localStorage.getItem('grannygames')) return;
      localStorage.setItem('grannygames', JSON.stringify({ version: 1, name: 'Erna', eingerichtet: true, einstellungen: { schwierigkeit: { stufe, steigend: false } },
        joker: { sudoku: { aufdecken: 1 }, memory: { paar: 1 }, wortsuche: { wort: 1 }, fluessigkeiten: { glas: 1 } } }));
    }, { stufe });
    await p.goto(seite);
    await p.getByRole('button', { name: titel[spiel], exact: true }).tap();
    await p.waitForTimeout(300); await foto('regeln'); await pruefeSeite(p, wo + ' Regeln');
    await p.getByRole('button', { name: 'Überspringen' }).tap();
    await p.waitForSelector('.feld [data-tipp]'); await p.waitForTimeout(200);
    await foto('anfang'); await pruefeSeite(p, wo);
    const mass = await p.evaluate(() => {
      const f = document.querySelector('.feld').getBoundingClientRect();
      const l = [...document.querySelectorAll('.feld [data-tipp]')].map((x) => x.getBoundingClientRect());
      const text = document.querySelector('.wortliste'); if (text) l.push(text.getBoundingClientRect());
      return { drin: l.every((r) => r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1), b: Math.round(l[0].width), h: Math.round(l[0].height) };
    });
    assert(mass.drin, wo + ': etwas ragt aus dem Feld');
    // Joker einsetzen und zurücknehmen: Er kommt wieder
    const jokerZahl = async () => Object.values((await daten(p)).joker[spiel])[0];
    await p.getByRole('button', { name: /^Joker/ }).tap(); await pruefeSeite(p, wo + ' Joker');
    await p.locator('.knopfliste .zweizeilig').first().tap(); await p.waitForTimeout(150);
    assert.strictEqual(await jokerZahl(), 0); await foto('joker');
    await p.getByRole('button', { name: 'Rückgängig' }).tap(); await p.waitForTimeout(100);
    assert.strictEqual(await jokerZahl(), 1, 'Joker kommt zurück');
    await p.getByRole('button', { name: /^Hinweis/ }).tap(); await p.waitForTimeout(200);
    assert(await p.locator('.zeile.sagt').isVisible()); assert(await p.locator('.feld .tipp').count() > 0);
    await foto('hinweis');
    const folge = tipper(spiel, (await daten(p)).partien[spiel].start);
    const mitte = Math.floor(folge.length / 4) * 2;
    let letzter = null;
    for (let i = 0; i < folge.length; i++) {
      const ziel = p.locator(`.feld [data-tipp="${folge[i]}"]`);
      const r = await ziel.boundingBox();
      const jetzt = Date.now();
      if (letzter && Math.abs(letzter.x - r.x) < 30 && Math.abs(letzter.y - r.y) < 30 && jetzt - letzter.t < 520) await p.waitForTimeout(520 - (jetzt - letzter.t)); // Doppeltipp-Sperre
      await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      letzter = { x: r.x, y: r.y, t: Date.now() };
      if (i === mitte) { await p.waitForTimeout(30); await foto('mitte'); }
    }
    await p.waitForSelector('.dialog', { timeout: 6000 }); await foto('gewonnen'); await pruefeSeite(p, wo + ' Gewonnen');
    const d = await daten(p);
    assert.strictEqual(d.statistik[spiel].gewonnen, 1); assert(d.partien[spiel].gewonnen);
    assert.strictEqual(await jokerZahl(), 2, 'neuer Joker nach dem Sieg');
    assert.deepStrictEqual(fehler, []);
    await k.close();
    return `${wo}: ${folge.length} Tipper bis zum Sieg, Feld ${mass.b}x${mass.h} px`;
  };
  const auftraege = auswahl.flatMap((s) => [['handy', 1], ['handy', 3], ['handyQuer', 1], ['handyQuer', 3], ['tablet', 3], ['tabletQuer', 2]].map(([g, st]) => () => lauf(s, g, st)));
  let schlecht = 0;
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (auftraege.length) await auftraege.shift()().then((t) => console.log(t), (e) => { schlecht++; console.error(e); });
  }));
  await b.close();
  if (schlecht) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
