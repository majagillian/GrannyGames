# Der Signaturschlüssel

Android nimmt ein Update nur an, wenn es mit **demselben Schlüssel** unterschrieben ist wie die App davor. Du erstellst ihn einmal und hebst ihn für immer auf. Geht er verloren, lässt sich die App nicht mehr aktualisieren: Man müsste sie löschen und neu installieren, und alle Spielstände wären weg.

Dauer: etwa 10 Minuten. Du brauchst nur den Browser.

## 1. Arbeitsfenster öffnen

1. Öffne <https://github.com/majagillian/GrannyGames>.
2. Klicke auf den grünen Knopf **Code**, dann auf **Codespaces** und **Create codespace on main**. Warte, bis unten ein Eingabefenster (Terminal) erscheint.

## 2. Schlüssel erstellen

Tippe unten ein und drücke Enter:

```bash
./schluessel-erstellen.sh
```

Links erscheint der Ordner `geheim` mit vier Dateien. Er wird nie ins Repository übernommen.

## 3. Bei GitHub hinterlegen

1. Öffne <https://github.com/majagillian/GrannyGames/settings/secrets/actions> in einem neuen Tab.
2. Klicke auf **New repository secret**. Name: `SCHLUESSEL_BASE64`. Als Inhalt den ganzen Text aus der Datei `geheim/SCHLUESSEL_BASE64.txt`. Speichern.
3. Noch einmal **New repository secret**. Name: `SCHLUESSEL_PASSWORT`. Inhalt aus `geheim/SCHLUESSEL_PASSWORT.txt`. Speichern.

## 4. Sicher aufbewahren

1. Klicke im Codespace jede Datei im Ordner `geheim` mit der rechten Maustaste an und wähle **Download**.
2. Speichere alle vier an **zwei** Orten, zum Beispiel im Passwortmanager und auf einem USB-Stick.
3. Lösche danach den Codespace unter <https://github.com/codespaces>.

**Schicke diese Dateien niemandem, auch nicht in einen Chat.** Nur der Fingerabdruck (`FINGERABDRUCK_SHA256.txt`) ist nicht geheim. Du brauchst ihn für das [Entwicklerkonto](ENTWICKLERKONTO.md).

## 5. Richtige App bauen lassen

Öffne <https://github.com/majagillian/GrannyGames/actions/workflows/app.yml>, klicke auf **Run workflow** und bestätige. Nach etwa 15 Minuten liegt unter [Releases](https://github.com/majagillian/GrannyGames/releases) eine Datei **ohne** „Test“ im Namen. Nur diese kommt auf die Geräte.
