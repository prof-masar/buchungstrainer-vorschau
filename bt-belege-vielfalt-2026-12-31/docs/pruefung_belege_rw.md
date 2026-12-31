# Prüfung der Belege-Vorschau vom 31.12.2026

Vergleich mit der Vorschau 3da8fe3. Je Aufgabentyp wurden 5 Unternehmen und 12 Seeds erzeugt: 3420 Aufgaben.

## Lösungsvergleich

- Konten und Soll/Haben: 0 abweichende Aufgaben gegenüber 3da8fe3.
- Konten und Soll/Haben gegenüber der ursprünglichen Basis 3f01004: 0 abweichende Aufgaben.
- Neue Beträge: 1687 Aufgaben in 29 Aufgabentypen, weil jeder Artikel jetzt einen festen Preis hat und gleiche Belege variiert werden.
- Gleich gebliebene Buchungen: 1733 Aufgaben.
- Gegenüber der ursprünglichen Basis 3f01004 haben 1687 Aufgaben andere Beträge.

| Aufgabentyp | Thema | Aufgaben mit neuen Beträgen |
|---|---|---:|
| E1_wareneinkauf_ziel | Wareneinkauf | 60 von 60 |
| E1_wareneinkauf_bar | Wareneinkauf | 60 von 60 |
| E1_ruecksendung_einkauf | Rücksendung Einkauf | 59 von 60 |
| E2_warenverkauf_ziel | Warenverkauf | 59 von 60 |
| E2_warenverkauf_bar | Warenverkauf | 60 von 60 |
| E2_ruecksendung_verkauf | Kunden-Nachlässe | 60 von 60 |
| E2_eigenverbrauch | Privatentnahme Waren | 60 von 60 |
| E5_sofortrabatt | Sofortrabatt | 60 von 60 |
| E5_sofortrabatt_verkauf | Sofortrabatt | 60 von 60 |
| E7_kunde_kreditkarte | Kartenzahlung Kunden | 60 von 60 |
| E7_kunde_debitkarte | Kartenzahlung Kunden | 58 von 60 |
| E7_eigene_firmenkarte | Firmenkarte | 60 von 60 |
| E14_pkw_betrieb | Pkw-Kosten | 60 von 60 |
| E14_lkw_betrieb | Lkw-Kosten | 59 von 60 |
| E15_lkw_kauf | Lkw-Kauf | 60 von 60 |
| E16_material_verbrauch | Materialverbrauch | 59 von 60 |
| E16_material_weiterverkauf | Materialverbrauch | 60 von 60 |
| E17_inventur | Bestandsveränderung | 19 von 60 |
| E18_gwg | Abschreibung | 59 von 60 |
| E19_er_ware_verpackung | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_bar_buero_reinigung | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_er_teilzahlung | Zusammengesetzte Buchungssätze | 58 von 60 |
| E19_ar_teilzahlung | Zusammengesetzte Buchungssätze | 59 von 60 |
| E19_werkstatt_pkw_lkw | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_er_vorraete | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_er_anlage_gwg | Zusammengesetzte Buchungssätze | 58 von 60 |
| E19_er_zwei_anlagen | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_bar_debit_split | Zusammengesetzte Buchungssätze | 60 von 60 |
| E19_er_zwei_steuersaetze | Zusammengesetzte Buchungssätze | 60 von 60 |

Alle einzelnen alten und neuen Buchungen stehen in pruefung_rw_betraege.csv.

Leistungen wie Fracht, Reparaturen, Jahresservice und nachträgliche Preisnachlässe haben weiterhin unterschiedliche Beträge, weil ihr Umfang nicht gleich ist.

## Eigene Firma

3420 Aufgaben und 3480 Belege geprüft: 0 Fehler.
Der ursprüngliche Beleg 3 war an Innquell Möbelmanufaktur GmbH gerichtet; die Aufgabe lautete ebenfalls „Wir sind Innquell Möbelmanufaktur GmbH, Möbel (Massivholzmöbel).“
60 Kassabelege bis 400 € nennen keinen Empfänger; bei Kleinbetragsrechnungen ist das zulässig.

## Hausbank

Kontoauszüge und Ausgangsrechnungen: 0 Fehler. Alle fünf eigenen Unternehmen nutzen die Saumland Bank AG, jedes mit seiner eigenen festen IBAN. Lieferanten haben weiterhin ihre eigenen Bankverbindungen.

## Personenkonten

Der Kontenplan ist in der Schüler-App, im Beamer, im Word-Export und im PDF fest und für alle Unternehmen gleich. Er enthält 11 Personenkonten unter 63 Konten. Schon vor dieser Vorschau setzten die Belege je nach Branche unterschiedliche Firmen auf dieselben Personenkonten.
In den Stufen mittel und schwer sehen die Schülerinnen und Schüler alle Konten.

Die Prüfung findet Widersprüche bei 11 von 11 Personenkonten. 896 Buchungszeilen nennen einen anderen Namen als der Kontenplan.
Bei Buchungen auf Personenkonten kommen 87 verschiedene Partner vor; je eigenem Unternehmen sind es Ohmreich Elektrofachhandel GmbH: 30, Gipfelgriff Sport e.U.: 37, Innquell Möbelmanufaktur GmbH: 35, Federwerk Büro & Papier e.U.: 35, Kornblatt Feinkost e.U.: 34.
Eigene Kontonummern für alle Firmen wurden deshalb nicht umgesetzt.

- 20010: Bewegungsraum Fit & Gesund e.U., Gasthof Lindenwirt GmbH, Gasthof Wiesengrund e.U., Hotel Seeblick GmbH, Hotel Tannenhof GmbH, Kammfeder Fitness e.U., Landgasthof Erlenbach GmbH, Landgasthof Silberbach GmbH, Sportstudio Krafthain GmbH, Steuerberatung Hofbauer & Partner OG, Steuerberatung Wiesner & Partner OG, Wirtschaftstreuhand Donaukai GmbH
- 20020: Architekturbüro Lindenhof KG, Architekturbüro Steinbach KG, Atemweide Yoga & Pilates e.U., Café Lindenplatz e.U., Café Mirabell e.U., Konditorei Zuckerwerk e.U., Notariatskanzlei Dr. Wallner, Pilatesstudio Balancehof GmbH, Planungsbüro Raumwerk GmbH, Rechtsanwaltskanzlei Dr. Leitner, Rechtsanwaltskanzlei Dr. Sommer, Yogastudio Atemraum e.U.
- 20030: Alpinschule Gipfelrast e.U., Bergschule Steinbock GmbH, Bildungsverein Mühlviertel, Bistro Markthalle e.U., Bistro Stadtpark e.U., Café Stadtbrücke e.U., Dachstein Alpinschule GmbH, Hotel Festungsblick GmbH, Hotel Stadtgarten GmbH, Innquell Möbelmanufaktur GmbH, Kulturverein Uferstadt, Pension Alpenrose GmbH, Volksbildungsverein Donautal
- 33010: Alpengrat Outdoor Großhandel GmbH, Bergluft Sportartikel GmbH, Donaupapier Großhandel GmbH, Eichenhain Möbelwerk GmbH, Felssteig Outdoor Großhandel GmbH, Marillenhof Feinkost Großhandel GmbH, Nadelstrom Elektronik Großhandel GmbH, Papierbogen Großhandel GmbH, Salzkammergut Holzwerk GmbH, Schreibfeder Bürohandel GmbH, Silberfunken Technik Vertrieb GmbH, Stromkante Elektronik Großhandel GmbH, Tischlerhof Massivholz GmbH, Wachau Genuss Großhandel GmbH, Weinberg Delikatessen Vertrieb GmbH
- 33020: Almkäserei Vertrieb GmbH, Alpenkäserei & Delikatessen Vertrieb GmbH, Bergkamm Sportartikel Vertrieb GmbH, Eichenkron Wohnkultur Großhandel GmbH, Feinkostladen Talquelle GmbH, Gipfelwind Sportvertrieb GmbH, Klanghof Audio Handels GmbH, Lindenraum Möbelvertrieb GmbH, Ordnerwelt Handels GmbH, Schallkern Audio GmbH, Schreibkultur Austria GmbH, Tintenquell Bürobedarf GmbH, Tonbrücke Elektronik GmbH, Wanderpfad Outdoor GmbH, Wohnlicht Einrichtung Großhandel GmbH
- 33030: Donauhafen Transport GmbH, Ostwind Spedition GmbH, Tauernlogistik Spedition GmbH
- 33040: Kremstal Fracht AG, Wachaustern Transport AG, Wachautransport Logistik AG
- 33050: Bogenlicht Großhandel GmbH, Büroquell Handels GmbH, Kammerstapel Großhandel GmbH, Werkraum Handels GmbH
- 33070: Bürohaus Federkiel e.U., Kontorbedarf Lindenhof GmbH, Pultmacher Bürobedarf GmbH, Schreibtischwelt Bürobedarf GmbH
- 33080: Grazer Rollgut Spedition GmbH, Murbogen Frachtlogistik GmbH, Murtal Frachtlogistik GmbH
- 33090: Fuhrmann Logistik e.U., Kieselfahrt Transporte e.U., Kieselweg Transporte e.U.
