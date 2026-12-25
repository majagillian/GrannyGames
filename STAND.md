# Stand

**Erledigt:** alle fünf Punkte aus Schritt 3. Sechs Spiele, Joker, Auszeichnungen, Android-App, automatischer Bau mit Test auf Emulatoren.

**Offen, das kann nur die Besitzerin**
1. [Signaturschlüssel erstellen und hinterlegen](docs/SCHLUESSEL.md). Bis dahin entsteht nur eine Testfassung mit eigener Kennung `de.grannygames.app.test`.
2. [Entwicklerkonto anlegen](docs/ENTWICKLERKONTO.md)
3. Auf einem echten Gerät ausprobieren und den [Oma-Test](docs/OMA-TEST.md) machen

**Nur automatisch getestet, nicht auf einem echten Gerät:** Ton, Vibration und Vorlesen mit TalkBack hat noch niemand gehört oder gespürt.

**Entscheidungen**
- Weitere Logikspiele: Memory und Wortsuche (kein Nonogramm).
- Gestaltung auf Wunsch: klassisch und dunkel wie in einem alten Club, keine Figur. Schriften Playfair Display und Lora.
- Name wird beim ersten Start abgefragt, lässt sich überspringen.
- „Hilfe bei zittrigen Händen“ ist von Anfang an eingeschaltet. „Augenfreundlicher Modus“ ist wählbar.
- Joker: einer nach jedem Sieg. Wer den Zug zurücknimmt, bekommt ihn wieder. Mischen bei festgefahrenem Mahjong ist immer kostenlos.
- Sudoku „Leicht“ beginnt mit 4 mal 4 und wechselt ab Level 3 zu 6 mal 6. Mittel und Schwer sind 9 mal 9.
- Memory: Zwei ungleiche Karten bleiben offen, bis die nächste angetippt wird. Kein Zeitdruck.
- Repository bleibt öffentlich.
- Google-Sicherung ist abgeschaltet, damit alles nur auf dem Gerät bleibt. Beim Gerätewechsel gehen Spielstände deshalb nicht mit.

**Nie ändern:** Paketkennung `de.grannygames.app`, Speicherschlüssel `grannygames`, Signaturschlüssel.

**Kleinste Maße auf einem Handy mit 360 × 640 px:** Karte 46 × 66, Mahjong-Stein 54 × 70, Sudoku 9 mal 9 37 px je Feld (Zifferntasten 50 px), Sudoku 4 mal 4 85 px, Wortsuche 41 bis 55 px, Memory 57 bis 90 px, Glas 68 px breit.
