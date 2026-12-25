# GrannyGames

Eine Spielesammlung für Omas, Tanten und alle, die gern in Ruhe spielen. Große Karten, einfache Sprache, keine Werbung, keine Käufe, kein Internet nötig.

**Stand:** Prototyp im Browser. Solitär ist spielbar, Mahjong als Vorschau. Eine APK gibt es noch nicht. Was als Nächstes kommt, steht in [STAND.md](STAND.md).

## Am PC starten

Du brauchst [Node.js](https://nodejs.org) ab Version 22.

```bash
npm install
```

```bash
npm run dev
```

Danach die angezeigte Adresse im Browser öffnen.

## Tests

`npm test` prüft Spielregeln, Lösbarkeit und Speichern. `npm run build` und danach `npm run test:oberflaeche` klickt die App in vier Bildschirmgrößen durch (dafür muss Playwright installiert sein).

## Dateistruktur

| Ordner | Inhalt |
|---|---|
| `src/kern/` | Gemeinsamer Spielkern: Züge, Rückgängig, Hinweise |
| `src/spiele/` | Je Spiel ein Ordner: `logik.ts` (Regeln), `feld.tsx` (Anzeige), `eintrag.tsx` (Name, Bild, Spielregeln) |
| `src/speicher/` | Was die App sich merkt, Punkte und Auszeichnungen |
| `src/oberflaeche/` | Startseite, Einstellungen, Spielbildschirm, Tippsteuerung |
| `tests/` | Automatische Tests |

**Neues Spiel ergänzen:** Ordner in `src/spiele/` anlegen und in `src/spiele/liste.tsx` eintragen.
