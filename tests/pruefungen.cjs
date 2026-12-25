// Prüfungen für jede Bildschirmseite: Größe, Schrift, Namen, nichts abgeschnitten.
const assert = require('assert');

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

module.exports = { pruefeSeite };
