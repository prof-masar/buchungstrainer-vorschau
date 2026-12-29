# Messprotokoll: Kontrast der Belege

Basis: Live 347aff8 (entspricht der Kontrast-Vorschau 16ebb85). Vorschau bt-belege-kontrast-2026-12-29.

Geprüft wurden 150 Belege: 145 aus den Inhaltsdateien und 5 abgeleitete Varianten (Lieferschein, Eigenbeleg, Privatentnahme, Rechnung, Gutschrift). Gemessen wurden die berechneten Schriftfarben gegen den tatsächlichen Hintergrund, einschließlich Deckkraft. Jeder Text soll mindestens 4,5:1 haben. Bild-Logos sind ausgenommen.

| Ansicht | Texte vorher | Verstöße vorher | schlechtester Wert vorher | Texte nachher | Verstöße nachher | schlechtester Wert nachher |
|---|---:|---:|---:|---:|---:|---:|
| Schüleransicht | 4681 | 15 | 2,50:1 | 4681 | 0 | 7,01:1 |
| Schüleransicht, Hochkontrast | 4681 | 15 | 2,50:1 | 4681 | 0 | 7,01:1 |
| Beamer | 4985 | 15 | 2,50:1 | 4985 | 0 | 7,01:1 |
| Beamer, Hochkontrast | 4985 | 15 | 2,50:1 | 4985 | 0 | 7,01:1 |

Texte und Inhalte unverändert: ja.

## Nach Belegtyp (Schüleransicht, normal)

| Belegtyp | Texte | Verstöße vorher | schlechtester Wert vorher | Verstöße nachher | schlechtester Wert nachher |
|---|---:|---:|---:|---:|---:|
| Abschreibungsbeleg | 90 | 15 | 2,50:1 | 0 | 7,22:1 |
| Ausgangsrechnung | 294 | 0 | 5,51:1 | 0 | 7,69:1 |
| Bankabrechnung | 120 | 0 | 5,32:1 | 0 | 7,88:1 |
| Eigenbeleg | 34 | 0 | 5,51:1 | 0 | 10,17:1 |
| Eingangsrechnung | 1175 | 0 | 4,74:1 | 0 | 7,62:1 |
| Gutschrift | 217 | 0 | 5,51:1 | 0 | 7,62:1 |
| Inventurblatt | 273 | 0 | 5,51:1 | 0 | 7,87:1 |
| Inventurliste | 691 | 0 | 5,02:1 | 0 | 7,01:1 |
| Kartenbeleg | 210 | 0 | 5,49:1 | 0 | 10,13:1 |
| Kassabeleg | 519 | 0 | 5,49:1 | 0 | 10,13:1 |
| Kontoauszug | 812 | 0 | 5,32:1 | 0 | 7,88:1 |
| Lieferschein | 33 | 0 | 5,51:1 | 0 | 7,62:1 |
| Mahnung | 122 | 0 | 5,51:1 | 0 | 7,62:1 |
| Privatentnahme | 34 | 0 | 5,51:1 | 0 | 10,17:1 |
| Rechnung | 33 | 0 | 5,51:1 | 0 | 7,62:1 |
| Zahlungsaufforderung | 24 | 0 | 5,51:1 | 0 | 8,86:1 |

## Rechnung E 1 Schallkern Audio GmbH

- Beschriftung Rechnungsnummer: vorher 5,74:1, nachher 10,86:1.
- Tabellenkopf Pos.: vorher 7,46:1, nachher 17,40:1.

## Zusätzliche Belegdarstellung und Eingabefelder

- Schüleransicht: Startlektion und Platzhalter der Anlagenkarte, schlechtester Wert nachher 9,74:1.
- Beamer: Startlektion und Platzhalter der Anlagenkarte, schlechtester Wert nachher 9,74:1.

## Reaktionszeit auf Klicks

Gemessen mit Playwright/Chromium vom Drücken bis zum ersten gezeichneten Bild mit sichtbarer Änderung. Mediane in ms. Vorher: Vorschau bt-kontrast-2026-12-29 (entspricht Live 347aff8).


### Desktop 1920 × 1080, ohne Drosselung

| Klick | vorher (ms) | nachher (ms) |
|---|---:|---:|
| Thema öffnen | 906 | 27 |
| Stufe wechseln | 15 | 15 |
| Belegmodus wechseln | 496 | 15 |
| Startkarte schließen | 15 | 16 |
| Thema erneut öffnen | 800 | 15 |
| Üben starten | 183 | 68 |
| Pop-up öffnen | 16 | 16 |
| Pop-up schließen | 16 | 16 |
| So geht’s öffnen | 17 | 16 |
| So geht’s weiter | 17 | 16 |
| So geht’s schließen | 16 | 16 |
| Prüfen | 31 | 33 |
| Weiter | 19 | 25 |
| Start-Tour öffnen | 17 | 17 |
| Start-Tour weiter | 16 | 16 |
| Start-Tour schließen | 16 | 16 |

### iPhone 390 × 844, 4-fache CPU-Drosselung

| Klick | vorher (ms) | nachher (ms) |
|---|---:|---:|
| Thema öffnen | 3646 | 108 |
| Stufe wechseln | 48 | 47 |
| Belegmodus wechseln | 2098 | 47 |
| Startkarte schließen | 48 | 48 |
| Thema erneut öffnen | 3380 | 66 |
| Üben starten | 680 | 142 |
| Pop-up öffnen | 51 | 54 |
| Pop-up schließen | 35 | 38 |
| So geht’s öffnen | 39 | 43 |
| So geht’s weiter | 36 | 36 |
| So geht’s schließen | 33 | 33 |
| Prüfen | 88 | 92 |
| Weiter | 68 | 72 |
| Start-Tour öffnen | 63 | 78 |
| Start-Tour weiter | 53 | 67 |
| Start-Tour schließen | 48 | 65 |

### Desktop 1920 × 1080, 4-fache CPU-Drosselung

| Klick | vorher (ms) | nachher (ms) |
|---|---:|---:|
| Thema öffnen | 3833 | 75 |
| Stufe wechseln | 15 | 14 |
| Belegmodus wechseln | 2131 | 12 |
| Startkarte schließen | 15 | 16 |
| Thema erneut öffnen | 3379 | 32 |
| Üben starten | 698 | 155 |

### iPhone 390 × 844, ohne Drosselung

| Klick | vorher (ms) | nachher (ms) |
|---|---:|---:|
| Thema öffnen | 948 | 53 |
| Stufe wechseln | 48 | 49 |
| Belegmodus wechseln | 524 | 49 |
| Startkarte schließen | 49 | 49 |
| Thema erneut öffnen | 799 | 49 |
| Üben starten | 190 | 72 |

Hauptursache: Beim Öffnen der Startkarte und beim Wechsel der Belegart wurden wiederholt ganze Übungsrunden erzeugt, nur um die Verfügbarkeit zu prüfen; der Generator verwarf dabei bis zu 150 gültige Fälle.
