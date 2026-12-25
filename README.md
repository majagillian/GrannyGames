# GrannyGames

Sechs ruhige Spiele für Omas, Tanten und alle, die gern in Ruhe spielen: **Solitär, Mahjong, Sudoku, Memory, Wortsuche und Gläser sortieren.** Große Karten, einfache Sprache, keine Werbung, keine Käufe. Die App hat keine Internet-Berechtigung, alles bleibt auf dem Gerät.

Läuft auf Handys und Tablets ab Android 8.

## Auf dem Handy oder Tablet installieren

Vorher einmalig: [Schlüssel erstellen](docs/SCHLUESSEL.md) und [Entwicklerkonto anlegen](docs/ENTWICKLERKONTO.md).

1. Öffne auf dem Gerät im Browser <https://github.com/majagillian/GrannyGames/releases>.
2. Tippe bei der obersten Version auf die Datei `GrannyGames-….apk`. Steht „Test“ im Namen, ist es nur eine Probefassung.
3. Tippe nach dem Herunterladen auf **Öffnen**.
4. Fragt das Gerät nach „Unbekannte Apps installieren“: Auf **Einstellungen** tippen, den Schalter einschalten, dann zurück.
5. Tippe auf **Installieren** und danach auf **Öffnen**.
6. Lege das Symbol auf den Startbildschirm.
7. Schalte den Schalter aus Schritt 4 danach wieder aus.

## Update einspielen

Genauso vorgehen und die neue Datei **über die alte** installieren. **Die alte App nicht löschen**, sonst sind die Spielstände weg.

## Häufige Probleme

| Problem | Lösung |
|---|---|
| „App nicht installiert“ beim Update | Die neue Datei hat einen anderen Schlüssel. Prüfe, ob „Test“ im Namen steht. Nicht löschen, sonst geht der Spielstand verloren. |
| „App nicht installiert“ beim ersten Mal | Das Gerät ist älter als Android 8 oder der Speicher ist voll. |
| Play Protect warnt | „Weitere Details“ und „Trotzdem installieren“ antippen. Die Warnung kommt, weil die App nicht aus dem Play Store ist. |
| Das Gerät verweigert die Installation wegen eines nicht geprüften Entwicklers | Siehe [Entwicklerkonto](docs/ENTWICKLERKONTO.md). |
| Alles ist zu klein | In der App: Einstellungen, Schriftgröße „Sehr groß“ und „Augenfreundlicher Modus“. |
| Es kommt kein Ton | Medienlautstärke am Gerät erhöhen. In der App: Einstellungen, Töne. |
| Spielstand versehentlich zurückgesetzt | Einstellungen, ganz unten „Rückgängig machen“. Das geht, bis eine neue Partie beginnt. |

## Am PC starten

Du brauchst [Node.js](https://nodejs.org) ab Version 22.

```bash
npm install
```

```bash
npm run dev
```

Danach die angezeigte Adresse im Browser öffnen.

## APK bauen

Das macht GitHub: Bei jeder Änderung auf `main` wird geprüft, gebaut und auf zwei Android-Emulatoren getestet (Installation, Flugmodus, Drehen, Update mit Spielstand). Besteht alles, entsteht ein Release.

**Neue Version:** Nummer in `package.json` erhöhen, `NEUES.md` anpassen, auf `main` hochladen. Ohne neue Nummer entsteht kein neues Release.

Selbst bauen geht mit Android Studio, JDK 21 und Node.js 24:

```bash
npm run build && npx cap sync android && cd android && ./gradlew assembleProbe
```

## Tests

| Befehl | Prüft |
|---|---|
| `npm test` | Spielregeln, Rückgängig, Hinweise, Lösbarkeit, Speichern |
| `npm run test:oberflaeche` | Vorher `npm run build`. Tippt sich durch die App und spielt Partien bis zum Sieg, in vier Bildschirmgrößen und mit großer Schrift (braucht Playwright) |
| `node tests/geraet.mjs alt.apk neu.apk fertig.apk` | Auf einem Emulator oder Gerät mit adb |

[Checkliste für den Oma-Test](docs/OMA-TEST.md)

## Dateistruktur

| Ordner | Inhalt |
|---|---|
| `src/kern/` | Gemeinsamer Spielkern: Züge, Rückgängig, Hinweise |
| `src/spiele/` | Je Spiel ein Ordner: `logik.ts` (Regeln), `feld.tsx` (Anzeige), `eintrag.tsx` (Name, Bild, Spielregeln) |
| `src/speicher/` | Was die App sich merkt, Punkte, Joker und Auszeichnungen |
| `src/oberflaeche/` | Startseite, Einstellungen, Spielbildschirm, Tippsteuerung |
| `android/` | Android-Projekt (Capacitor) |
| `tests/` | Automatische Tests |
| `docs/` | Anleitungen |

**Neues Spiel ergänzen:** Ordner in `src/spiele/` anlegen und in `src/spiele/liste.tsx` eintragen.
