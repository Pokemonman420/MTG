# MTG Collection Manager 2.0 – Entwicklungsstand
Alle Dateien im Stammverzeichnis des GitHub-Pages-Repositories MTG ersetzen. Google OAuth Client-ID bleibt im Browser gespeichert. Google verbinden und Live-Bestand laden. Bei altem Cache Website-Daten/Service Worker aktualisieren.
Neu: Dashboard, Sortierung, Bestandsänderung mit Rücklesen, lokale Deckspeicherung, Textimport/-export, Manakurve, manueller Spieltest mit Bibliothek, Hand, Spielfeld, Friedhof und Lebenspunkten. Empfehlung lädt aktuellen Bestand vor Berechnung. Kartenbilder weiterhin über Scryfall; keine garantierte deutsche Kurzbeschreibung. Keine Änderung der zentralen Datenbank beim Erstellen dieses Pakets.
Grenzen: keine echte KI, automatische Bilderkennung, Cloud-Deckspeicherung, Commander/Formatprüfung, historische Preise oder automatische Protokollpflege. Bestandsänderungen nur bei Einzelbenutzung; Sheets bietet hier keine atomare Konfliktprüfung. Spieltest ist keine Regelengine. JavaScript-Syntax geprüft, kein Live-Browser-/OAuth-Test. Lokale Deckspeicherung und Wunschliste sind gerätegebunden. Backend noch nicht enthalten.

## Version 3.0
Alle Dateien im GitHub-Pages-Ordner ersetzen. Google-Client-ID bleibt gleich. OCR lädt Tesseract.js und englisches Sprachmodell über CDN; Einzelkarte, Vorschlag manuell prüfen. Keine OpenAI API. ChatGPT-Prompt wird in Zwischenablage kopiert. Decks unter eindeutigen Namen zentral speichern; Wunschliste explizit laden/speichern. Erstes Synchronisieren legt bei Bedarf ein Tabellenblatt Wunschliste an. Commander-Basisprüfung ohne Partner/Sonderregeln; keine vollständige Regelengine. Deutsche Schlüsselworterklärungen, ansonsten Originaltext. Preisübersicht konservativer Teilwert bei eindeutiger Edition und Foil-Angabe. Keine Historie. Google-Schreibvorgänge nicht atomar; bei Fehlern Tabelle prüfen, nicht blind erneut speichern. Live-Browser und OAuth nicht getestet. Syntaxprüfung mit Node.

## 3.1
Hamburger-Menü, mobiles Layout, Sammelerfassung mit mehreren Fotos und manuell eingestelltem Raster (Zeilen/Spalten), manueller Drehung und OCR des oberen Zellbereichs. Karten möglichst eng und gleichmäßig ausrichten. Keine automatische Objekterkennung. ChatGPT-Listenimport als Alternative. Treffer einzeln bestätigen; Druck, Sprache und Foil prüfen. Sammelschreibvorgang über Sheets batchUpdate mit Protokoll, anschließende Bestandskontrolle. Keine parallelen Bestandsänderungen während des Imports. Anmeldung unverändert. Browser-/OAuth-/OCR-Livetests stehen aus.

## 3.2 – Geführte Fotoerfassung
ChatGPT-Prompt und Öffnen von ChatGPT in einem Schritt; Fotos müssen dort separat hochgeladen werden. Antwort in Schritt 2 einfügen, Druckvarianten prüfen und in Schritt 3 bestätigen. Lokale Raster-OCR bleibt optional und experimentell. Keine direkte ChatGPT-Bilderkennung in der App, keine neuen Zugangsdaten. Mehrere Fotos können nacheinander hinzugefügt werden.

## 3.3
Preis/Bild-Details sind per erneutem Klick einklappbar; geladene Details bleiben bis zum Neurendern zwischengespeichert. Englischer Oracle-Regeltext statt deutscher Fähigkeitserklärungen, mit beiden Kartenseiten. Cache-Version aktualisiert. Kein Live-Browsertest.
