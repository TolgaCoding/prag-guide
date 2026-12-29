# Prag Guide — 3 Nächte ab Hilton Prague Atrium

Interaktive, offline-fähige Karten-PWA (iPhone, Android & Browser) für 3 Nächte in Prag mit Startpunkt **Hilton Prague Atrium** (Pobřežní 311/1, Karlín).

## Funktionen
- **Interaktive Leaflet-Karte** mit 3 Kartenstilen (Voyager, Minimal, OpenStreetMap) & lokal eingebundener Leaflet-Engine
- **3 kuratierte Tagesrouten** ab dem Hilton Prague Atrium mit Routenlinie & nummerierter Reihenfolge (Altstadt & Moldau · Prager Burg, Nový Svět & Petřín · Karlín, Letná & Vyšehrad) + Bonus-/Indoor-Spots
- **Filter & Suche:** Kategorien, Regenfest/Indoor, Ab Hilton zu Fuß, Favoriten, Noch offen
- **Live-GPS & Distanz:** Zeigt euren Standort und Gehzeit/Entfernung zu jedem Ziel
- **1-Klick-Navigation:** Direktstart in **Apple Karten** (iPhone) oder **Google Maps** (Android)
- **Gemeinsamer Plan ohne Account:** Favoriten, besuchte Orte, Notizen & eigene Karten-Pins per 1-Klick-Link (`#sync=...`) über WhatsApp/iMessage zusammenführen
- **Offline-PWA:** Service Worker speichert App-Shell und besuchte Kartenausschnitte für Metro & Funklöcher

## Auf iPhone / Android installieren
1. Über HTTPS öffnen (z. B. via GitHub Pages).
2. **iPhone (Safari):** Teilen-Symbol (↑) → **„Zum Home-Bildschirm“**.
3. **Android (Chrome):** Menü (⋮) → **„App installieren“**.

## Lokal starten
```bash
python3 -m http.server 8080
```
Dann `http://localhost:8080` öffnen.
