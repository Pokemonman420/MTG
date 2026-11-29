# MTG Collection Manager

## Installation
1. ZIP entpacken und den gesamten Ordner auf einem statischen HTTPS-Webhost veröffentlichen (z. B. GitHub Pages oder Netlify). Keine Tabelleninhalte oder Zugangsdaten sind enthalten.
2. In Google Cloud ein Projekt erstellen, Google Sheets API aktivieren, OAuth-Zustimmungsbildschirm konfigurieren und das eigene Google-Konto ggf. als Testnutzer hinzufügen.
3. OAuth-Client-ID vom Typ Webanwendung erstellen. Unter autorisierten JavaScript-Ursprüngen die genaue HTTPS-Origin des Hosts (ohne Pfad) eintragen. Kein Client-Secret in die App kopieren.
4. App öffnen, unter Setup Client-ID speichern, Google verbinden und Zugriff erlauben. Die Anmeldung benötigt das Konto mit Bearbeitungsrechten auf der zentralen Tabelle. Die OAuth-Berechtigung umfasst Google Sheets, nicht nur diese eine Datei; die App adressiert ausschließlich die konfigurierte Tabelle.
5. In Android Chrome über das Menü die App installieren bzw. zum Startbildschirm hinzufügen.

## Stand
Live-Lesen und Schreiben sind implementiert, aber nicht mit einem echten Browser-OAuth-Token getestet. Die App-Shell kann offline geladen werden; Bestandsdaten werden nicht offline gespeichert. Der Foto-Modus ist eine manuelle Erfassung mit Scryfall-Suche, keine OCR. Die Empfehlung ist eine einfache Heuristik, keine KI. Deckentwürfe sind sitzungsgebunden, Wunschliste lokal. Preise sind Scryfall-Richtwerte. Kein vollständiger Spielsimulator. Beim Hinzufügen muss das Erfassungsprotokoll manuell ergänzt werden. Vor produktiver Nutzung Schreibfunktion und Bestandsformeln kontrollieren; parallele Änderungen sind nicht abgesichert. Bei mehr als 999 Bestandszeilen muss der Lesebereich erweitert werden.
