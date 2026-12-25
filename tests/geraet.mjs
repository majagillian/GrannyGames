// Test auf einem Android-Gerät oder Emulator (adb muss es sehen).
// Aufruf: node tests/geraet.mjs alt.apk neu.apk fertig.apk [Bilderordner]
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert';

const [alt, neu, fertig, bilder = '.'] = process.argv.slice(2);
const PAKET = 'de.grannygames.app.debug';
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8 });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const foto = (n) => writeFileSync(`${bilder}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));

// Schreibt die Bilder als Text ins Protokoll, falls sich die Bilddateien nicht herunterladen lassen.
function bilderAusgeben() {
  for (const n of readdirSync(bilder).filter((x) => x.endsWith('.png'))) {
    readFileSync(`${bilder}/${n}`).toString('base64').match(/.{1,4000}/g).forEach((z) => console.log(`BILD ${n} ${z}`));
  }
}
process.on('uncaughtException', (f) => {
  console.error(f);
  try { foto('fehler'); } catch { /* kein Bild möglich */ }
  bilderAusgeben();
  process.stdout.write('\n', () => process.exit(1)); // erst alles ausgeben, dann beenden
});

async function versuche(was, f, mal = 40) {
  for (let i = 0; ; i++) {
    try { const e = await f(); if (e) return e; } catch (x) { if (i >= mal) throw x; }
    if (i >= mal) throw new Error('Zeit abgelaufen: ' + was);
    await warte(1000);
  }
}

// Verbindet sich mit der WebView der Test-App (nur in der debug-Fassung möglich).
async function verbinde() {
  const pid = await versuche('App läuft', () => adb('shell', 'pidof', PAKET).trim());
  adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const ziel = await versuche('WebView', async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find((z) => z.type === 'page'));
  const ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0;
  const offen = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { offen.get(d.id)(d); offen.delete(d.id); } };
  const cdp = (method, params = {}) => new Promise((r) => { offen.set(++nr, r); ws.send(JSON.stringify({ id: nr, method, params })); });
  const js = async (ausdruck) => {
    const e = await cdp('Runtime.evaluate', { expression: ausdruck, awaitPromise: true, returnByValue: true });
    if (e.error || e.result.exceptionDetails) throw new Error(JSON.stringify(e.error || e.result.exceptionDetails));
    return e.result.result.value;
  };
  const da = (text) => js(`document.body.innerText.includes(${JSON.stringify(text)})`);
  const tippe = async (text) => {
    const ok = await versuche('Knopf ' + text, () => js(`(() => { const b = [...document.querySelectorAll('button')].find((b) => (b.innerText || '').includes(${JSON.stringify(text)}) && !b.closest('.feld')); if (b) b.click(); return !!b; })()`), 10);
    assert(ok); await warte(700);
  };
  // Echte Berührung in der Mitte eines Elements, wie mit dem Finger auf dem Bildschirm
  const beruehre = async (wahl) => {
    const [x, y] = await js(`(() => { const r = document.querySelector(${JSON.stringify(wahl)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    adb('shell', 'uiautomator', 'dump', '/sdcard/ansicht.xml');
    const ansicht = adb('shell', 'cat', '/sdcard/ansicht.xml');
    const m = /class="android\.webkit\.WebView"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(ansicht);
    assert(m, 'WebView ist auf dem Bildschirm zu sehen');
    const dichte = await js('devicePixelRatio');
    adb('shell', 'input', 'tap', String(Math.round(Number(m[1]) + x * dichte)), String(Math.round(Number(m[2]) + y * dichte)));
    await warte(900);
  };
  const stand = async () => JSON.parse(await js(`Capacitor.Plugins.Preferences.get({ key: 'grannygames' }).then((e) => e.value)`));
  await versuche('Seite', () => js(`document.querySelectorAll('button').length > 0`));
  return { js, da, tippe, beruehre, stand, cdp, zu: () => ws.close() };
}
const starte = (paket = PAKET) => adb('shell', 'monkey', '-p', paket, '-c', 'android.intent.category.LAUNCHER', '1');

// Flugmodus: keine Verbindung während des ganzen Tests
for (const b of [['settings', 'put', 'global', 'airplane_mode_on', '1'], ['svc', 'wifi', 'disable'], ['svc', 'data', 'disable']]) {
  try { adb('shell', ...b); } catch { /* je nach Android-Fassung nicht erlaubt */ }
}
let netz = 'keins';
try { adb('shell', 'ping', '-c', '1', '-W', '2', '8.8.8.8'); netz = 'vorhanden'; } catch { /* gewünscht */ }

// 1. Neuinstallation
try { adb('uninstall', PAKET); } catch { /* war nicht da */ }
adb('install', alt);
starte();
let app = await verbinde();
console.log('Android', adb('shell', 'getprop', 'ro.build.version.release').trim(), '|', await app.js('navigator.userAgent.match(/Chrome\\/[\\d.]+/)[0]'), '| Netz:', netz);
assert.strictEqual(netz, 'keins', 'Test muss ohne Netz laufen');
await warte(1500); foto('1-willkommen');
adb('shell', 'input', 'keyevent', '0'); // weckt das Fenster
await app.beruehre('#name'); await warte(1500);
adb('shell', 'input', 'text', 'Erna'); await warte(1500); // echte Tastatureingabe
assert.strictEqual(await app.js(`document.querySelector('#name').value`), 'Erna', 'Name eingetippt');
foto('1b-tastatur');
await warte(300);
await app.tippe('Weiter'); await app.tippe('Zu den Spielen');
assert(await app.da(', Erna!')); foto('2-start');
await app.tippe('Solitär'); await app.tippe('Überspringen');
await versuche('Karten', () => app.js(`document.querySelectorAll('.karte').length > 20`));
await app.beruehre('.stapel'); await app.beruehre('.stapel');
await app.tippe('Hinweis'); foto('3-solitaer');
let vorher = await app.stand();
assert.strictEqual(vorher.partien.solitaer.zuege.length, 2);
assert.strictEqual(vorher.partien.solitaer.hinweiseVerbraucht, 1);

// Alle anderen Spiele öffnen und einen Hinweis holen
for (const [titel, id] of [['Mahjong', 'mahjong'], ['Sudoku', 'sudoku'], ['Memory', 'memory'], ['Wortsuche', 'wortsuche'], ['Gläser sortieren', 'fluessigkeiten']]) {
  await app.tippe('Menü'); await app.tippe('Zur Übersicht');
  await app.tippe(titel); await app.tippe('Überspringen');
  await versuche(titel, () => app.js(`document.querySelectorAll('.feld [data-tipp]').length > 5`));
  await app.tippe('Hinweis'); foto('3-' + id);
  assert.strictEqual((await app.stand()).partien[id].hinweiseVerbraucht, 1, titel);
}
await app.tippe('Menü'); await app.tippe('Zur Übersicht'); await app.tippe('Solitär');
vorher = await app.stand();

// Drehen: Partie bleibt stehen
adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0');
adb('shell', 'settings', 'put', 'system', 'user_rotation', '1'); await warte(3000); foto('4-quer');
assert(await app.js('innerWidth > innerHeight'), 'Querformat');
assert.strictEqual(await app.js(`document.querySelectorAll('.karte').length > 20`), true);
adb('shell', 'settings', 'put', 'system', 'user_rotation', '0'); await warte(3000);

// Zurück-Taste: erst zur Übersicht, dann in den Hintergrund
adb('shell', 'input', 'keyevent', '4'); await warte(1200);
assert(await app.da('Weiterspielen'), 'Zurück führt zur Übersicht'); foto('5-weiterspielen');
adb('shell', 'input', 'keyevent', '4'); await warte(1200);
assert(adb('shell', 'pidof', PAKET).trim(), 'App läuft im Hintergrund weiter');
app.zu();

// 2. App ganz beenden und neu öffnen
adb('shell', 'am', 'force-stop', PAKET); starte(); app = await verbinde();
assert.deepStrictEqual((await app.stand()).partien, vorher.partien, 'Neustart erhält die Partie');
app.zu();

// 3. Update einspielen
adb('install', '-r', neu); starte(); app = await verbinde();
const nachher = await app.stand();
assert.deepStrictEqual(nachher.partien, vorher.partien, 'Update erhält die Partie');
assert.strictEqual(nachher.name, 'Erna');
await app.tippe('Weiterspielen'); await app.tippe('Rückgängig');
assert.strictEqual((await app.stand()).partien.solitaer.zuege.length, 1, 'Rückgängig nach dem Update');
app.zu();

// 4. Keine Internet-Berechtigung, auch nicht in der fertigen APK
adb('install', '-r', fertig);
const pakete = adb('shell', 'pm', 'list', 'packages', 'de.grannygames').trim().split(/\s+/).map((p) => p.replace('package:', ''));
for (const p of pakete) assert(!/permission\.INTERNET/.test(adb('shell', 'dumpsys', 'package', p)), p + ' hat eine Internet-Berechtigung');
const fertigesPaket = pakete.find((p) => p !== PAKET);
starte(fertigesPaket); await warte(8000);
assert(adb('shell', 'pidof', fertigesPaket).trim(), 'fertige APK startet'); foto('6-fertige-apk');
if (process.env.BILDER_INS_PROTOKOLL) bilderAusgeben();
console.log('Alles in Ordnung:', pakete.join(', '));
process.stdout.write('\n', () => process.exit(0));
