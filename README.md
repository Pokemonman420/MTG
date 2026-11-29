# MTG Collection Manager 5.1

Wartungsupdate auf Basis der live getesteten Version 5.0.

- **Kartenerfassung:** Nur eine gemeinsame Bestätigung eindeutiger Treffer sowie ein Button „Bestandsvorschau & Import“. Die Vorschau zeigt Gesamtzahlen und aufklappbare Einzelvarianten, bevor der Import bestätigt wird. Bestehende Doppelimport- und Konfliktprüfungen bleiben erhalten.
- **Deckbuilder:** Kürzere Bildbeschriftungen, zugänglicher Hinweis auf Beispieldrucke, angepasste Bildspalte. Kompakter fixierter Kopf mit Deckname, Speicherstatus, Kartenauswahl, aufklappbaren Aktionen, Speichern und fünf Tabs. Auf kleinen Displays zusätzlich verkürzte Tasten; die Warnungen stehen unter dem fixierten Bereich.
- **Statusmeldungen:** Erfolgreiche Aktionen schließen ihre Meldung nach 4,5 Sekunden. Warnungen, Fortschritt und Fehlermeldungen bleiben bis zum Schließen oder bis zur nächsten Meldung sichtbar. Neue Meldungen können nicht von einem älteren Timer gelöscht werden.
- **Produktkatalog:** Veröffentlichte, angekündigte und Produkte ohne bekannten Termin sind nach MTGJSON-Datum gekennzeichnet und filterbar. Veröffentlichte Produkte stehen zuerst; angekündigte Produkte erhalten einen Importhinweis.
- **Installation:** Wie bisher alle Dateien aus dem ZIP in GitHub Pages ersetzen. Asset-Version 51; Service-Worker-Cache mtg-shell-v51. Keine Datenmigration, kein Wechsel der Google-Sheets-Datei und keine Änderung an bestehenden privaten Daten.

**Prüfung:** Alle Skripte syntaktisch geprüft. 13 lokale Funktions-/Rendering-Prüfungen sowie die simulierten Google-Sheets-Schreib- und Produktimportprüfungen erfolgreich. Neue Prüfungen für Freigabedatum (inkl. ungültiger Daten), Filterung, Meldungstimer und konsolidierten Scan-Ablauf. Der echte PC-/Mobil-Browsertest und der angemeldete Google-Sheets-Test stehen nach Bereitstellung der Version 5.1 aus.

---

# MTG Collection Manager 5.0

## Installation auf GitHub Pages
ZIP entpacken, alle Dateien im Stammverzeichnis des Repositories MTG ersetzen
(Ordner tests ist optional, enthält keine Nutzerdaten). Änderungen committen,
GitHub Pages ausrollen lassen, Seite neu laden. Bei weiterhin alter Version
einmal hart neu laden; ggf. PWA schließen und erneut öffnen. Der Service Worker
nutzt einen neuen Cache (mtg-shell-v50). OAuth-Web-Client-ID bleibt wie bisher
lokal gespeichert. Kein Zugriffstoken wird dauerhaft gespeichert.
Die private zentrale Google-Sheets-Datei bleibt dieselbe: beim Öffnen
„Google verbinden“ auswählen. Es werden keine Karten beim Aktualisieren
des Codes importiert und keine bestehenden Sheets allein durch die Installation
umgeschrieben.

## Änderungen
- Desktop: feste Navigation mit Icons, einklappbare Symbolleiste. Mobil:
  Schublade mit Klick außerhalb, Escape, Schnellnavigation unten.
- Startseite: Schnellaktionen oben, Kennzahlen, letzte Decks/Erfassungen/Produkte,
  danach Bestandsauswertung. Ohne geladenen Bestand werden keine Nullwerte behauptet.
- Sammlung: Filter, Varianten-/Namensgruppierung, Liste/Raster, Mengenänderung,
  Auswahl mehrerer Karten, freie/reservierte Karten, Regeltext und Preisdetails.
- Deckverwaltung: getrennte Übersicht, geführte Erstellung, fünf Registerkarten,
  feste Aktionen, Kartenpicker, Tausch, Sideboard, Vergleich, Reservierung,
  lokale Sicherung, zentrale Speicherung mit Namens-/Änderungskonfliktprüfung.
- Produkte: MTGJSON DeckList und Deckdateien, Scryfall-Abgleich in Gruppen,
  vollständige feste Decklisten, Vorschau, Duplicate-Warnung, Originaldeck,
  optionales Verpackungsbild (wenn vorhanden), Kartenbild als ausgewiesene
  Alternative. Bei unklarer Druckvariante oder Menge erfolgt kein Import.
  Unbekannte Foil-Informationen bleiben ausdrücklich ungeklärt.
- Spieltest: Bibliothek, Hand, Länder, Kreaturen, weitere Permanents, Stapel,
  Kommandozone, Friedhof, Exil; Lebenspunkte 20/40, Commander-Steuer, Mulligans,
  Landdrop, manuelle Mana-/Token-/Markenverwaltung, Phasen, Rückgängig,
  Starthand- und Landdrop-Statistik. Kein vollständiger Regelautomat.
- Fotoerfassung: mehrere Fotos, experimentelles OCR oder manueller
  ChatGPT-Workflow, gemeinsame Bestätigung und Angaben, Bestandsvorschau,
  Warnung vor bereits erfassten identischen Mengen und Varianten.
- Kostenlose lokale Deckheuristik, kein KI-API-Schlüssel. Öffentliche
  Kartendaten werden zeitlich begrenzt im Browser zwischengespeichert.
  Keine Preisgeschichte.

## Prüfung
Mit Node.js: node tests/verify.cjs. Syntax aller Skripte geprüft.
Tests für Spielzustand, Mulligans, Mana, Reservierungen, Konflikte,
Produktdaten, alle zentralen HTML-Renderpfade und die Schreibadapter
mit einem vollständig simulierten Google Sheets durchgeführt.
Echte Browser- und Google-OAuth-Tests sind nach dem Upload noch erforderlich.
Keine Änderung des Live-Bestands vorgenommen.

## Grenzen
Google Sheets bietet keine echte atomare Compare-and-Swap-Sperre für zwei
gleichzeitige Schreiber. Vor dem Speichern wird der aktuelle Zustand geprüft,
danach erneut gelesen; bei unklarem Ergebnis zuerst synchronisieren.
Darstellung nicht in einem echten Desktop-/Mobile-Browser gerendert.
MTGJSON/Scryfall sind externe Quellen, können ausfallen oder Angaben
nicht liefern. Bilder für Produktverpackungen sind nicht garantiert.
Format-/Deckanalyse ist heuristisch; Sonderregeln (Partner, Relentless Rats,
alternative Kosten, komplexe Trigger usw.) manuell prüfen.
Die Fotoerkennung ist ohne KI-API nicht gleichwertig zur ChatGPT-Bilderkennung.

---

# Ältere Versionsnotizen (historisch)
# Version 4.6
Gemeinsame Dialoge: X, Escape, feststehende Aktionen und Rückfrage bei geänderten Formularwerten.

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

## 4.0 – Entwicklungsstand
Upgrade auf 3.3, keine neue API oder dauerhafte Anmeldung. Neue Sammlungssicht, Filter, Dialoge, atomare Deck-/Bestands-/Wunschlisten-Schreibvorgänge, Varianten-Schlüssel, Sideboard, Vergleich, Scan-Vorschau, Wiederholungswarnung, Runden und Starthandstatistik. Decklisten erhalten Spalte E (Varianten-ID). Vor Installation Google Sheet sichern. Alte Decklisten ohne Varianten-ID werden nach Name zugeordnet. Gleichzeitige externe Änderungen sind nicht transaktionssicher; nur ein Gerät gleichzeitig schreiben lassen. Die lokale Legalitätsprüfung ist eine Basisprüfung; Scryfall-Prüfung bleibt manuell. Reservierungen sind ein Vergleich, keine globale Sperre. OCR bleibt rasterbasiert. Wiederholungswarnung vergleicht Kartenlisten, nicht Fotodateien. Nicht alle alten Browserdialoge wurden ersetzt. Keine vollständige Mana-Simulation. Tests: JS-Syntax und zwei statistische Grenzfälle; kein Live-Browser-/Google-Schreibtest.

## 4.1 Produkte
MTGJSON DeckList und Deckdateien; alternativ lokale MTGJSON-JSON-Datei. Scryfall prüft Druckvarianten. Neue zentrale Tabelle Produkte wird erst beim Import angelegt. Produktimport ist ein gemeinsamer Sheets-Batch. Reservierungskennzeichen wird gespeichert, aber nicht global erzwungen. Unbekannte Foil-Angaben bleiben ungeklärt; Zubehör ist Freitext, Tokens nur bei vorhandener Liste. Originaldeck wird als Entwurf geöffnet. Mehrfachkauf legt ein Deck als Vorlage an. Keine Live-API-Tests in der Entwicklungsumgebung (Netzwerk nicht verfügbar).

## 4.2
Sammlung: Überschrift Filter und Sortierung, eindeutige Filterbezeichnungen, Editionslangnamen mit Code in Filter und Kartenansicht, Suche nach Langnamen. Bekannte deutsche Namen lokal, weitere Namen aus dem öffentlichen Scryfall-Setkatalog (meist Englisch), unbekannte Codes bleiben sichtbar. Keine Änderung der Datenbank.

## 4.3
Basisländer (inkl. Wastes) virtuell unbegrenzt; keine Änderung der Sammlung. Konservative Manabasis: nur eindeutig vorteilhafte, ungetappt verfügbare Mehrfarbenländer ohne erkannte Zusatzkosten automatisch. Keine vollständige Regelanalyse.

## 4.4
Beschriftete Produktvorschau, Kartenbilder und optionales Produktbild per HTTPS-Adresse. MTGJSON liefert nicht zwingend Verpackungsbilder.

## 4.5
Dauerhafte Filterbeschriftungen, responsive Filteranordnung, Filter zurücksetzen, aktualisierte Asset-Versionen.

## 4.7
Zentrale Deckübersicht mit Synchronisierung nach Anmeldung und Produktimport. Fehlende Produktdecks lassen sich ohne erneute Bestandsbuchung anlegen. Lokale Entwürfe können geöffnet und über „Deck in Drive speichern“ übertragen werden. Keine automatische Überschreibung lokaler Entwürfe. Live-Schreibtest ausstehend.

## Version 4.8
Gruppierte deutsche Navigation, fixierter Kopf, mobile Schnellnavigation, getrennte Deckbibliothek und Editor mit fünf Registerkarten, geführte Erstellung, Kartengruppen und Kontextaktionen. Bestehende Google-Sheets-Anbindung bleibt unverändert. Browser-Testversuche wurden durch die Browser-Richtlinie (ERR_BLOCKED_BY_ADMINISTRATOR) blockiert; keine Live-Schreibtests. JavaScript-Syntax geprüft. Vor produktiver Nutzung Deckaktionen und Layout auf PC und Mobilgerät prüfen.

## Version 4.8.1
Menü per Klick/Tipp außerhalb, erneutem Klick auf das Burgermenü, Auswahl eines Menüpunktes oder Escape schließen. Abgedunkelter Hintergrund verhindert versehentliche Aktionen hinter dem Menü. Tastaturfokus kehrt bei Escape oder Klick auf den Hintergrund zum Menüschalter zurück; ARIA-Status und PWA-Cache wurden aktualisiert. Google-Sheets-Anbindung, Decks und Sammlung unverändert. Alle Dateien im GitHub-Pages-Repository ersetzen.
Tests 4.8.1: JavaScript-Syntax aller Module, automatisierte Logiktests für Menüschalter, Klick innerhalb/außerhalb, Escape, Fokus, ARIA und Navigation sowie statische Prüfung der Cache-Referenzen erfolgreich. Reale Bildschirm-/Touch-Tests konnten wegen fehlender Chromium-Binärdatei nicht durchgeführt werden. Keine Live-Datenbankänderungen.

## Version 4.9 – Intelligenter Deckbuilder
Auf Basis 4.8.1, einschließlich verbesserter Menübedienung. Alle bisherigen Funktionen und die zentrale Google-Sheets-Datenbank bleiben erhalten. Neu: lokale rollen- und kontextbasierte Bewertung ohne Seltenheitsbonus; Strategieprofile mit Richtwerten für Manakurve, Länder, Kartenvorteil, Removal, Schutz, Wiederverwertung und Finisher; komplementäre Kartenmuster für Tokens, Lebensgewinn, Opfermechaniken, Kreaturentypen, Marken, Zauber und Schlüsselwort-Fähigkeiten. Die Analyse erkennt Textmuster, keine vollständigen Regeln oder unendlichen Combos.
- **Deck erstellen:** gewählte Farben/Strategie oder automatische Auswahl ein- oder zweifarbiger (bzw. farbloser) Decks bei 40/60 Karten. Für Commander gilt die über Scryfall geprüfte Farbidentität des angegebenen Commanders. Eine zentrale Karte wird bei der entsprechenden Erstellungsmethode ausdrücklich berücksichtigt und muss im Bestand sein.
- **Meine Decks → Deck öffnen → Optimieren:** Ist-/Richtwerte für Rollen, konkrete Paar-Synergien, mögliche Finisher, eindeutige Manaquellen und strukturierte Hinweise. Vorschläge aus dem Live-Bestand sind optional und berücksichtigen die bereits verwendeten Kopien im Hauptdeck und Sideboard. Keine automatische Änderung oder Speicherung. Die Deckanalyse allein läuft lokal; für neue Empfehlungen und Verbesserungsvorschläge ist eine aktive Google-Verbindung erforderlich.
- Manakosten beider vorhandenen Tabellenformate (z. B. 2B und {2}{B}), Hybridmana sowie farbloses Mana. Ausschließlich vorhandene Karten (außer sechs virtuellen Basisländern); Varianten werden beim Kopienlimit zusammengefasst. Wenn nicht ausreichend geeignete Karten vorliegen, wird ein unvollständiger Entwurf mit Hinweis ausgegeben. Virtuelle Basisländer werden nie zur Sammlung gebucht. Andere Länder werden automatisch nur eingesetzt, wenn sie eindeutig eine zusätzliche benötigte Manafarbe ohne erkennbare Zusatzbedingungen bereitstellen. Fehlende, getappt eintretende oder bedingte Landtexte werden konservativ ausgelassen.
- Einschränkungen: Textmuster können Fähigkeiten übersehen oder missverstehen; keine echte KI, keine Garantie für Stärke oder vollständige Formatlegalität. Richtwerte sind keine Gewinnwahrscheinlichkeit. Commander-Sonderregeln und abweichende Kopienlimits werden nicht vollständig automatisch behandelt. Fokuskarten-Hinweise sind Teil der laufenden Sitzung; gespeicherte Decks behalten die bestehende Struktur.
- **Tests:** Alle JS-Dateien syntaktisch geprüft. Automatisierte Engine-Tests für Legacy-/Scryfall-Mana, kompatible Token-/Opfer-/Kreaturentyp-Synergien, Rollen, Mehrfarbenländer, fehlenden Bestand, Kartenvarianten, 40/60/100, Commander-Singleton, Zentralkarte, Sideboard und Vorschläge. Vier zusätzliche read-only Testläufe mit 482 live gelesenen Sammlungsvarianten erfolgreich (40 einfarbig, 60 zweifarbig, 60 automatische Farben, 60 farblos). Integration mit simuliertem Google-Refresh, Abbruch, Fehler und Eingabeänderung; Entwurf bleibt ungespeichert. Keine Produktiv-Schreibtests, reale Browser-/Touch-Tests wegen fehlender Chromium-Binärdatei nicht durchgeführt.
- Installation: ZIP entpacken, alle Dateien inklusive engine49.js und deck49.js im GitHub-Pages-Stammverzeichnis ersetzen. Service Worker und Asset-Versionen aktualisiert. Die Google-OAuth-Konfiguration ist unverändert.
