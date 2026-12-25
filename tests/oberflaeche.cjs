// Durchlauf der fertigen App im Browser, in vier Bildschirmgrößen.
// Vorher "npm run build". Braucht Playwright; Bilder landen im Ordner BILDER (falls gesetzt).
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

const seite = 'file://' + path.resolve(__dirname, '../dist/index.html');
const bilder = process.env.BILDER;
const groessen = { handy: [360, 640], handyQuer: [640, 360], tablet: [800, 1280], tabletQuer: [1280, 800] };

const daten = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('grannygames')));
const zuege = async (p, spiel) => (await daten(p)).partien[spiel].zuege.length;

async function pruefeSeite(p, wo) {
  const fehler = await p.evaluate(() => {
    const f = [];
    if (document.documentElement.scrollWidth > innerWidth) f.push('Seite zu breit');
    document.querySelectorAll('button, input').forEach((b) => {
      if (b.closest('.feld') || b.closest('[aria-hidden=true]')) return;
      const r = b.getBoundingClientRect();
      if (!r.width) return;
      const name = (b.getAttribute('aria-label') || b.textContent).trim();
      if (!name && !b.labels?.length) f.push('ohne Namen: ' + b.className);
      if (r.width < 44 || r.height < 44) f.push(`zu klein: ${name} ${r.width}x${r.height}`);
      if (b.scrollWidth > b.clientWidth + 1) f.push('abgeschnitten: ' + name);
      if (parseFloat(getComputedStyle(b).fontSize) < 18) f.push('Schrift zu klein: ' + name);
      if (r.left < -1 || r.right > innerWidth + 1) f.push('ragt hinaus: ' + name);
    });
    document.querySelectorAll('p, small, h1, h2, b, em').forEach((t) => {
      if (parseFloat(getComputedStyle(t).fontSize) < 18) f.push('Text zu klein: ' + t.textContent);
    });
    return f;
  });
  assert.deepStrictEqual(fehler, [], wo);
}

(async () => {
  const b = await chromium.launch();
  // Alle Größen laufen gleichzeitig; ein Fehler in einer Größe hält die anderen nicht auf.
  const lauf = async ([name, [width, height]]) => {
    const k = await b.newContext({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: 1 });
    const p = await k.newPage();
    p.setDefaultTimeout(5000);
    const fehler = [];
    p.on('pageerror', (e) => fehler.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
    p.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) fehler.push('Netzwerkaufruf: ' + r.url()); });
    const foto = (n) => (bilder ? p.screenshot({ path: `${bilder}/${name}-${n}.png` }) : null);
    const tippe = (text) => p.getByRole('button', { name: text }).first().tap();

    // Erster Start
    await p.goto(seite);
    await foto('01-willkommen'); await pruefeSeite(p, name + ' Willkommen');
    await p.fill('#name', 'Erna'); await tippe('Weiter');
    await foto('02-schrift'); await pruefeSeite(p, name + ' Schrift');
    await tippe('Zu den Spielen');
    await p.waitForTimeout(300);
    assert(await p.getByText(/, Erna!/).isVisible());
    await foto('03-start'); await pruefeSeite(p, name + ' Start');

    // Solitär: Regeln, ziehen, Hinweis, zurücknehmen, neu laden
    await tippe('Solitär');
    await p.waitForTimeout(500);
    await foto('04-regeln'); await pruefeSeite(p, name + ' Regeln');
    await tippe('Weiter'); await tippe('Weiter'); await tippe('Los geht’s');
    await p.waitForSelector('.karte');
    await foto('05-solitaer'); await pruefeSeite(p, name + ' Solitär');
    await p.locator('.stapel').tap();
    assert.strictEqual(await zuege(p, 'solitaer'), 1);
    await p.locator('.stapel').tap(); await p.waitForTimeout(100); // Doppeltipp zählt nicht
    assert.strictEqual(await zuege(p, 'solitaer'), 1, 'Doppeltipp');
    await tippe(/Hinweis/); await p.waitForTimeout(300);
    assert(await p.locator('.zeile.sagt').isVisible());
    assert.strictEqual((await daten(p)).partien.solitaer.hinweiseVerbraucht, 1);
    await foto('06-hinweis'); await pruefeSeite(p, name + ' Hinweis');
    await tippe('Rückgängig'); await p.waitForTimeout(200);
    assert.strictEqual(await zuege(p, 'solitaer'), 0);
    await p.waitForTimeout(700); await p.locator('.stapel').tap(); await p.waitForTimeout(200);
    const masse = await p.locator('.karte').first().boundingBox();
    await tippe('Menü'); await foto('07-menue'); await pruefeSeite(p, name + ' Menü');
    await p.goBack(); await p.waitForTimeout(100); // schließt nur das Menü
    assert(await p.locator('.karte').first().isVisible(), 'Zurück schließt zuerst das Menü');
    assert.strictEqual(await p.locator('.dialog').count(), 0);
    await p.goBack(); await p.waitForTimeout(300); // dann zur Übersicht
    assert(await p.getByText('Weiterspielen').isVisible());
    await foto('08-weiterspielen');
    const vorher = await daten(p);
    await p.reload(); await p.waitForTimeout(300);
    assert.deepStrictEqual((await daten(p)).partien, vorher.partien, 'Neustart erhält die Partie');

    // Mahjong
    await p.getByRole('button', { name: 'Mahjong', exact: true }).tap(); await p.waitForTimeout(500);
    await tippe('Überspringen'); await p.waitForSelector('.stein');
    await tippe(/Hinweis/); await p.waitForTimeout(300);
    await foto('09-mahjong'); await pruefeSeite(p, name + ' Mahjong');
    const paar = p.locator('.stein.quelle');
    assert.strictEqual(await paar.count(), 2);
    const nrs = await paar.evaluateAll((l) => l.map((x) => x.dataset.tipp));
    for (const n of nrs) { await p.locator(`.stein[data-tipp="${n}"]`).tap({ position: { x: 8, y: 30 } }); await p.waitForTimeout(100); }
    assert.strictEqual(await zuege(p, 'mahjong'), 1, 'Paar entfernt');
    const stein = await p.locator('.mahjong').getAttribute('data-steinbreite');
    await p.goBack(); await p.waitForTimeout(300);

    // Erfolge und Einstellungen, auch mit größter Schrift
    await tippe('Erfolge'); await p.waitForTimeout(300); await foto('10-erfolge'); await pruefeSeite(p, name + ' Erfolge');
    await tippe('Einstellungen'); await p.waitForTimeout(300); await foto('11-einstellungen'); await pruefeSeite(p, name + ' Einstellungen');
    await p.getByRole('radio', { name: 'Sehr groß' }).tap();
    await p.getByRole('switch', { name: 'Augenfreundlicher Modus' }).tap();
    await p.waitForTimeout(100); await foto('12-sehrgross'); await pruefeSeite(p, name + ' Einstellungen sehr groß');
    await tippe('Spielstand zurücksetzen'); await pruefeSeite(p, name + ' Zurücksetzen');
    await tippe('Ja, zurücksetzen'); assert.deepStrictEqual((await daten(p)).partien, {});
    await tippe('Rückgängig machen'); assert.strictEqual(Object.keys((await daten(p)).partien).length, 2);
    await tippe('Spiele'); await p.waitForTimeout(300); await foto('13-start-sehrgross'); await pruefeSeite(p, name + ' Start sehr groß');
    await p.getByRole('button', { name: 'Solitär', exact: true }).tap(); await p.waitForSelector('.karte');
    await foto('14-solitaer-augen'); await pruefeSeite(p, name + ' Solitär sehr groß');

    // Fast gewonnene Partie: Rest legt sich selbst ab, dann Feier und Abschluss
    await p.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('grannygames'));
      const leer = () => ({ zu: [], offen: [] });
      d.partien.solitaer = { ...d.partien.solitaer, zuege: [], hinweis: null, gewonnen: false,
        start: { ziehen: 1, stapel: [], ablage: [], ziele: [13, 13, 11, 13], spalten: [{ zu: [], offen: [38] }, { zu: [37], offen: [] }, leer(), leer(), leer(), leer(), leer()] } };
      d.partien.solitaer.start.spalten[1] = { zu: [], offen: [37] };
      localStorage.setItem('grannygames', JSON.stringify(d));
    });
    await p.reload(); await p.waitForTimeout(300);
    await p.getByRole('button', { name: 'Solitär', exact: true }).tap();
    await p.waitForSelector('.feier'); await p.waitForTimeout(700); await foto('15-feier');
    await p.waitForSelector('.dialog', { timeout: 4000 }); await foto('16-gewonnen'); await pruefeSeite(p, name + ' Gewonnen');
    const st = (await daten(p)).statistik.solitaer;
    assert.strictEqual(st.gewonnen, 1); assert.strictEqual(st.level, 2); assert(st.punkte >= 100);
    await tippe(/Weiter mit Level 2/); await p.waitForSelector('.karte');

    assert.deepStrictEqual(fehler, []);
    console.log(`${name} ${width}x${height}: in Ordnung. Karte ${Math.round(masse.width)}x${Math.round(masse.height)} px, Mahjong-Stein ${stein}x${Math.round(stein * 1.3)} px`);
    await k.close();
  };
  const ergebnisse = await Promise.allSettled(Object.entries(groessen).map(lauf));
  await b.close();
  const schlecht = ergebnisse.filter((e) => e.status === 'rejected');
  schlecht.forEach((e) => console.error(e.reason));
  if (schlecht.length) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
