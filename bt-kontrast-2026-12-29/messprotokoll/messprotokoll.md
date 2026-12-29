# Messprotokoll Kontrast – Buchungstrainer, Vorschau bt-kontrast-2026-12-29

Basis: live 18b1773. Gemessen am 29.12.2026 mit Playwright (Chromium), axe-core 4.x und eigener Pixelmessung.

## Verfahren
- 18 Ansichten: Beamer-Start, Erklären-Wahl, Erklären-Aufgabe, Übungsstunde-Wahl, Live, Live mit großem Beleg, Boss, Theorie-Duell, Prüfung, Schularbeit, Hausübung, Fortschritt, Themen-Freigabe, Barrierefreiheit-Dialog, Lehrkraft-Ansicht, Schüler-Startseite, Schüler-Übung, Schüler-Barrierefreiheit-Dialog.
- Normalmodus bei 1920×1080 und 1280×800, Hoher Kontrast (Schalter „Hoher Kontrast“) bei 1920×1080.
- Text: Schriftfarbe gegen die tatsächlichen Hintergrundpixel unter dem Text (auch bei Bild-Hintergründen). Gewertet wird das ungünstige Ende der Hintergrundpixel. Soll 4,5:1, große Schrift 3:1.
- Bedienelemente: Rahmen, Füllung oder Außenring gegen die Umgebung, Soll 3:1.
- Teilweise aus dem Bild oder aus einem Scrollbereich ragende Texte werden nur im sichtbaren Teil gemessen.
- Gesperrte Elemente (z. B. gesperrte Boss-Karten) zählt WCAG nicht als Verstoß. Sie sind unten getrennt angeführt, weil Stefan sie ausdrücklich verlangt hat.
- Winzige Beleg-Miniaturen in den Kacheln (unter 6 px Schrifthöhe) sind verkleinerte Abbilder des Belegs und getrennt gezählt.
- Rohdaten: vorher6.json, nach6.json, vorher6k.json, nach6k.json, ende_mess.json. Skripte: messen.py, lauf.py, ende_mess.py, fokus.py.

## Ergebnis

| Messung | Vorher (live 18b1773) | Nachher (Vorschau) |
|---|---|---|
| Normalmodus, Verstöße gesamt | 259 (83 Text, 176 Bedienelemente) | 0 |
| Normalmodus, schlechtester Text | 1,06:1 („Lizenz und Abmelden“, Beamer-Start) | kein Verstoß, niedrigster Text 4,63:1 |
| Normalmodus, schwächstes Bedienelement | 1,25:1 („Vorsteuer“, Erklären) | kein Verstoß, schwächstes 3,14:1 |
| Hoher Kontrast, Verstöße gesamt | 132 (78 Text, 54 Bedienelemente) | 0 |
| Hoher Kontrast, schlechtester Text | 1,07:1 („Lizenz und Abmelden“) | kein Verstoß |
| Hoher Kontrast, schwächstes Bedienelement | 1,38:1 | kein Verstoß, schwächstes 4,72:1 |
| axe-core color-contrast | 8 (normal) / 3 (hoher Kontrast) | 0 / 0 |
| Konsolenfehler | 0 | 0 |

axe-core meldet vorher wie nachher dieselben Strukturhinweise, die nicht den Kontrast betreffen (nested-interactive, list, select-name, aria-required-attr). Sie wurden nicht verändert, weil dafür Texte oder Funktionen geändert werden müssten.

### Gesperrte Boss-Karten und Ende des Lernwegs (iPhone 390×844, Normal- und BF-Modus)
| Stelle | Vorher | Nachher |
|---|---|---|
| „BOSS-CHALLENGE · ETAPPE …“ (gesperrt) | 3,8:1, 11,5 px | 11,0:1 (BF 21:1), 13 px |
| „SUPERBOSS · ALLE THEMEN“ (gesperrt) | 3,79:1, 11,5 px | 10,4:1 (BF 21:1), 13 px |
| „Theorie“ auf Theorie-Karten (gesperrt) | 6,5:1, 12,2 px | 11,9:1 (BF 21:1), 13 px |
| „Ganzen Lernweg frei üben“, Rahmen | 1,36:1 | 8,38:1 (BF 17:1) |
| „Ganzen Lernweg frei üben“, Schrift | 7,52:1, 14 px, Höhe 40 px | 5,58:1 (BF 21:1), 17 px, Höhe 50 px |
| „Mit Klassencode“ (Profi-Abzweigung), Rahmen | 1,35:1 | über 3:1 |

### Tastatur-Fokus (Stichprobe, 6 Ansichten, normal und hoher Kontrast)
Vorher war der Fokusrahmen auf dem Beamer-Start über dem Bildhintergrund teils nur 1,1–1,3:1 gegen die Umgebung. Nachher ist der Fokusrahmen 3 px dunkel mit hellem Ring (im hohen Kontrast 4 px schwarz mit gelbem Ring). In der Stichprobe liegt er fast überall über 3:1. Die Messung der winzigen Beleg-Trefferflächen (bm-bhit) ist wegen ihrer Größe von wenigen Pixeln nicht aussagekräftig.

## Weitere Prüfungen
- Hinweis „Neu hier? Kurze Einführung“ liegt am Desktop (1024 bis 1920 px Breite) jetzt unter dem Beamer-Kopf und überdeckt den Titel „Buchungstrainer“ nicht mehr.
- iPhone 390 px: Die Startkarten am Beamer sind gleich hoch geblieben (97/92 px), die Lernweg-Stationen der Schüler-App ebenfalls (64–74 px).
- Im Barrierefrei-Modus haben die Lernweg-Zeilen und die Lernweg-Box keine schwarzen Rahmen mehr. Die Schilder und Medaillons behalten ihren Rahmen.
- Superboss-Schloss am iPhone: wieder normale Badge-Größe (14 px statt 84 px). Der lila Balken oben an der Superboss-Karte ist durch einen rundum gleichen Rahmen ersetzt.
