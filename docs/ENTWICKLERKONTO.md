# Android-Entwicklerprüfung

Google führt ab Januar 2027 schrittweise ein, dass Apps auf Android-Geräten nur noch von geprüften Entwicklern installiert **und aktualisiert** werden können. Das gilt auch für Apps, die nicht aus dem Play Store kommen. Ein genaues Datum für Deutschland habe ich nicht gefunden. Laut Google schlagen Updates nicht registrierter Apps dann fehl. Deshalb am besten registrieren, **bevor** die App auf dem ersten Gerät landet.

Stand der Angaben: 25. Dezember 2026.

## Das passende Konto

Das Konto mit **begrenzter Verteilung** für Hobby-Entwickler: kostenlos, ohne Ausweis, für bis zu 50 Geräte. Du brauchst:

- ein Google-Konto mit Bestätigung in zwei Schritten
- ein Google-Zahlungsprofil (nur wegen Name und Adresse)
- eine Kontakt-E-Mail

## So gehst du vor

1. Erstelle zuerst den [Schlüssel](SCHLUESSEL.md).
2. Öffne <https://android.google.com/developerconsole/developers> und melde dich mit deinem Google-Konto an.
3. Wähle bei der Anmeldung die kostenlose Kontoart für Hobby und Lernende.
4. Öffne **Packages** und trage ein:
   - Paketname: `de.grannygames.app`
   - Schlüssel: den Text aus `geheim/FINGERABDRUCK_SHA256.txt`
5. Verlangt die Seite einen Nachweis, zeigt sie dir einen kurzen Text (Snippet) für den Ordner „assets“. Lege im Repository unter `android/app/src/main/assets/` eine Datei mit dem dort genannten Namen und diesem Text an, starte den Bau neu und lade die APK aus dem Release auf der Seite hoch.
6. Warte auf die Bestätigung per E-Mail („Registered“).
7. Gib jedes Gerät über den Link oder QR-Code aus der Konsole frei. Auf dem Gerät muss die Besitzerin zustimmen.

## Was Google offen lässt

- ob die Besitzerin dafür ein Google-Konto oder Internet braucht
- wie die Freigabe des Geräts im Einzelnen aussieht

Plane deshalb beim ersten Gerät etwas Zeit und WLAN ein. Zum Spielen selbst ist kein Internet nötig.

Quellen: [Begrenzte Verteilung](https://developer.android.com/developer-verification/guides/limited-distribution), [Entwicklerkonsole](https://developer.android.com/developer-verification/guides/android-developer-console), [Häufige Fragen](https://developer.android.com/developer-verification/guides/faq), [Zeitplan 2027](https://developer.android.com/blog/posts/android-developer-verification-2027)
