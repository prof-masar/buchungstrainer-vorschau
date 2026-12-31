/* KI-Werkstatt · vorbereitete Beispielaufgaben (Demo, keine echte KI) */
window.KW_DATEN = (function () {
  "use strict";

  const KAPITEL = [
    { id: "beleg", name: "Beleg und Buchung" },
    { id: "einkauf", name: "Wareneinkauf mit Umsatzsteuer" },
    { id: "verkauf", name: "Warenverkauf mit Umsatzsteuer" },
    { id: "rabatt", name: "Rabatte und Skonto" },
    { id: "anlagen", name: "Anlagenkauf und geringwertige Wirtschaftsgüter" },
    { id: "personal", name: "Personalverrechnung" },
    { id: "zahlung", name: "Zahlungsverkehr und Kontoauszug" },
    { id: "mahnung", name: "Mahnspesen und Verzugszinsen" }
  ];

  const KONTEN = {
    "0600": "Betriebs- und Geschäftsausstattung",
    "0620": "Büromaschinen, EDV-Anlagen",
    "0640": "Lkw",
    "0670": "Geringwertige Betriebs- und Geschäftsausstattung",
    "0672": "Geringwertige Büromaschinen, EDV-Anlagen",
    "20010": "Kundenkonto Bergland",
    "20020": "Kundenkonto Seeblick",
    "2500": "Vorsteuer",
    "2700": "Kassa",
    "2800": "Bank",
    "33010": "Lieferantenkonto Nordwald",
    "33020": "Lieferantenkonto Steinbach",
    "3500": "Umsatzsteuer",
    "3540": "Verbindlichkeiten Finanzamt",
    "3600": "Verbindlichkeiten Gesundheitskasse",
    "3850": "Verbindlichkeiten gegen Mitarbeiter aus der Bezugsverrechnung",
    "4000": "Handelswarenerlöse 20 %",
    "4001": "Handelswarenerlöse 10 %",
    "4890": "Mahnspesenvergütungen",
    "5000": "Handelswareneinsatz 20 %",
    "5001": "Handelswareneinsatz 10 %",
    "6200": "Gehälter",
    "6500": "Gesetzlicher Sozialaufwand Arbeiter",
    "6560": "Gesetzlicher Sozialaufwand Angestellte",
    "7010": "Abschreibungen von Sachanlagen",
    "7060": "Abschreibungen geringwertiger Wirtschaftsgüter",
    "7600": "Büromaterial",
    "7790": "Spesen des Geldverkehrs",
    "8055": "Verzugszinsenerträge",
    "8321": "Mahnspesenaufwand",
    "0400": "Maschinen",
    "5300": "Hilfsstoffverbrauch",
    "5450": "Reinigungsmaterialverbrauch",
    "5880": "Lieferantenskonti auf Wareneinkauf (Materialaufwand) 20 %",
    "8320": "Verzugszinsenaufwand"
  };

  function P(menge, bez, ep) { return { menge: menge, bez: bez, ep: ep }; }
  function Z(soll, haben, betrag) { return { soll: soll, haben: haben, betrag: betrag }; }

  /* Jede Aufgabe hat drei Fassungen: original, neu erzeugt, umformuliert.
     Gruppe B, Nachtermin, leichter und schwerer verwenden eigene Aufgaben. */
  const AUFGABEN = [
    /* ---------- Beleg und Buchung ---------- */
    {
      id: "beleg-bar", kapitel: "beleg", stufe: "leicht", art: "beleg",
      fassungen: [
        {
          branche: "Bäckerei",
          wir: "Stadtbäckerei Kornfeld e.U., Linz",
          text: "Die Stadtbäckerei Kornfeld e.U. kauft Reinigungsmittel für die Backstube und bezahlt bar. Buchen Sie den Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 118", datum: "04.03.2027",
            von: "Drogerie Lindenblatt GmbH, Landstraße 22, 4020 Linz",
            an: "Stadtbäckerei Kornfeld e.U., Herrenstraße 9, 4020 Linz",
            positionen: [P(6, "Allzweckreiniger 1 l", 3.50), P(4, "Spülmittel 1 l", 2.75)],
            ust: 20, hinweis: "Bar bezahlt." }
        },
        {
          branche: "Gärtnerei",
          wir: "Gärtnerei Blütenweg e.U., Wels",
          text: "Die Gärtnerei Blütenweg e.U. kauft Reinigungsmittel für den Verkaufsraum und bezahlt bar. Buchen Sie den Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 64", datum: "11.03.2027",
            von: "Werkzeughandel Steinbach GmbH, Salzburger Straße 40, 4600 Wels",
            an: "Gärtnerei Blütenweg e.U., Blütenweg 3, 4600 Wels",
            positionen: [P(10, "Allzweckreiniger 1 l", 3.80), P(5, "Scheuermilch 500 ml", 2.40)],
            ust: 20, hinweis: "Bar bezahlt." }
        },
        {
          branche: "Bäckerei",
          wir: "Stadtbäckerei Kornfeld e.U., Linz",
          text: "Für die Backstube werden Reinigungsmittel gekauft. Die Zahlung erfolgt bar. Verbuchen Sie den vorliegenden Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 118", datum: "04.03.2027",
            von: "Drogerie Lindenblatt GmbH, Landstraße 22, 4020 Linz",
            an: "Stadtbäckerei Kornfeld e.U., Herrenstraße 9, 4020 Linz",
            positionen: [P(6, "Allzweckreiniger 1 l", 3.50), P(4, "Spülmittel 1 l", 2.75)],
            ust: 20, hinweis: "Bar bezahlt." }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        return [Z("5450", "2700", s.netto), Z("2500", "2700", s.ust)];
      },
      hinweisLoesung: "Reinigungsmittel für den eigenen Betrieb sind Aufwand. Die Vorsteuer wird getrennt gebucht. Gegenkonto ist die Kassa."
    },
    {
      id: "beleg-ziel", kapitel: "beleg", stufe: "mittel", art: "beleg",
      fassungen: [
        {
          branche: "Tischlerei",
          wir: "Tischlerei Ahorn e.U., St. Pölten",
          text: "Die Tischlerei Ahorn e.U. erhält eine Eingangsrechnung über Schleifpapier und Holzleim für die eigene Werkstatt. Die Rechnung wird auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0318", datum: "09.03.2027",
            von: "Holzfachhandel Nordwald GmbH, Gewerbepark 6, 3100 St. Pölten",
            an: "Tischlerei Ahorn e.U., Linzer Straße 18, 3100 St. Pölten",
            positionen: [P(20, "Schleifpapier Körnung 120, Bogen", 1.40), P(8, "Holzleim 1 kg", 6.50)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Malerbetrieb",
          wir: "Malerbetrieb Farbklang e.U., Krems",
          text: "Der Malerbetrieb Farbklang e.U. erhält eine Eingangsrechnung über Abdeckfolie und Malerkrepp für die eigenen Aufträge. Die Rechnung wird auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0441", datum: "16.03.2027",
            von: "Farbenhandel Steinbach GmbH, Ringstraße 12, 3500 Krems",
            an: "Malerbetrieb Farbklang e.U., Obere Landstraße 7, 3500 Krems",
            positionen: [P(15, "Abdeckfolie 4 × 5 m", 3.20), P(24, "Malerkrepp 30 mm", 2.10)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Tischlerei",
          wir: "Tischlerei Ahorn e.U., St. Pölten",
          text: "Schleifpapier und Holzleim werden für die eigene Werkstatt eingekauft. Die Eingangsrechnung ist auf Ziel ausgestellt. Verbuchen Sie diesen Beleg.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0318", datum: "09.03.2027",
            von: "Holzfachhandel Nordwald GmbH, Gewerbepark 6, 3100 St. Pölten",
            an: "Tischlerei Ahorn e.U., Linzer Straße 18, 3100 St. Pölten",
            positionen: [P(20, "Schleifpapier Körnung 120, Bogen", 1.40), P(8, "Holzleim 1 kg", 6.50)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        const aufwand = "5300";
        return [Z(aufwand, lief, s.netto), Z("2500", lief, s.ust)];
      },
      hinweisLoesung: "Verbrauchsmaterial für den eigenen Betrieb wird beim Einkauf als Aufwand gebucht. Auf Ziel ist das Gegenkonto das Lieferantenkonto."
    },

    /* ---------- Wareneinkauf ---------- */
    {
      id: "einkauf-20", kapitel: "einkauf", stufe: "mittel", art: "beleg",
      fassungen: [
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Der Elektrofachhandel Ohmreich GmbH kauft Handelswaren ein, die unverändert weiterverkauft werden. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "AT-26-63353", datum: "30.11.2026",
            von: "Nadelstrom Elektronik Großhandel GmbH, Gewerbepark Süd 7, 2351 Wiener Neudorf",
            an: "Ohmreich Elektrofachhandel GmbH, Wagramer Straße 188, 1220 Wien",
            positionen: [P(19, "USB-C-Ladekabel 1 m", 29.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Sporthandel",
          wir: "Gipfelgriff Sport e.U., Innsbruck",
          text: "Gipfelgriff Sport e.U. kauft Handelswaren ein, die unverändert weiterverkauft werden. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-1184", datum: "05.03.2027",
            von: "Alpenkamm Sportgroßhandel GmbH, Haller Straße 90, 6020 Innsbruck",
            an: "Gipfelgriff Sport e.U., Maria-Theresien-Straße 21, 6020 Innsbruck",
            positionen: [P(12, "Trinkflasche 0,75 l", 8.50), P(6, "Stirnlampe", 24.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Es werden Waren eingekauft, die unverändert weiterverkauft werden. Die Eingangsrechnung lautet auf Ziel. Verbuchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "AT-26-63353", datum: "30.11.2026",
            von: "Nadelstrom Elektronik Großhandel GmbH, Gewerbepark Süd 7, 2351 Wiener Neudorf",
            an: "Ohmreich Elektrofachhandel GmbH, Wagramer Straße 188, 1220 Wien",
            positionen: [P(19, "USB-C-Ladekabel 1 m", 29.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        return [Z("5000", lief, s.netto), Z("2500", lief, s.ust)];
      },
      hinweisLoesung: "Handelswaren werden beim Einkauf aufwandsorientiert auf 5000 Handelswareneinsatz 20 % gebucht, dazu 2500 Vorsteuer. Gegenkonto ist das Lieferantenkonto."
    },
    {
      id: "einkauf-10", kapitel: "einkauf", stufe: "leicht", art: "beleg",
      fassungen: [
        {
          branche: "Lebensmittelhandel",
          wir: "Kornblatt Feinkost e.U., Salzburg",
          text: "Kornblatt Feinkost e.U. kauft Lebensmittel ein, die unverändert weiterverkauft werden. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "AT-26-17219", datum: "18.12.2026",
            von: "Wachau Genuss Großhandel, Kremser Landstraße 44, 3500 Krems",
            an: "Kornblatt Feinkost e.U., Getreidegasse 38, 5020 Salzburg",
            positionen: [P(27, "Winzersekt Brut 0,75 l", 18.60)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Lebensmittelhandel",
          wir: "Kornblatt Feinkost e.U., Salzburg",
          text: "Kornblatt Feinkost e.U. kauft Kaffeebohnen ein, die unverändert weiterverkauft werden. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-2208", datum: "08.03.2027",
            von: "Bohnenwerk Kaffeehandel GmbH, Vogelweiderstraße 15, 5020 Salzburg",
            an: "Kornblatt Feinkost e.U., Getreidegasse 38, 5020 Salzburg",
            positionen: [P(20, "Kaffeebohnen Arabica 1 kg", 14.50), P(10, "Espressobohnen 1 kg", 16.00)],
            ust: 10, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Lebensmittelhandel",
          wir: "Kornblatt Feinkost e.U., Salzburg",
          text: "Lebensmittel werden eingekauft und unverändert weiterverkauft. Die Eingangsrechnung ist auf Ziel ausgestellt. Verbuchen Sie diesen Beleg.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "AT-26-17219", datum: "18.12.2026",
            von: "Wachau Genuss Großhandel, Kremser Landstraße 44, 3500 Krems",
            an: "Kornblatt Feinkost e.U., Getreidegasse 38, 5020 Salzburg",
            positionen: [P(27, "Winzersekt Brut 0,75 l", 18.60)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        const einsatz = f.beleg.ust === 10 ? "5001" : "5000";
        return [Z(einsatz, lief, s.netto), Z("2500", lief, s.ust)];
      },
      hinweisLoesung: "Der Steuersatz steht auf dem Beleg. Bei 10 % wird 5001 Handelswareneinsatz 10 % verwendet, bei 20 % das Konto 5000."
    },

    /* ---------- Warenverkauf ---------- */
    {
      id: "verkauf-ziel", kapitel: "verkauf", stufe: "mittel", art: "beleg",
      fassungen: [
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Die Innquell Möbelmanufaktur GmbH verkauft einen Esstisch an eine Kundin auf Ziel. Buchen Sie die Ausgangsrechnung.",
          beleg: { typ: "Ausgangsrechnung", titel: "Rechnung", nr: "AR-2027-0086", datum: "10.03.2027",
            von: "Innquell Möbelmanufaktur GmbH, Leopoldstraße 4, 6020 Innsbruck",
            an: "Bergland Wohnen GmbH, Museumstraße 12, 6020 Innsbruck",
            positionen: [P(1, "Esstisch Eiche 180 × 90 cm", 890.00), P(4, "Esszimmerstuhl Eiche", 145.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Kundennummer: 20010" }
        },
        {
          branche: "Fahrradhandel",
          wir: "Speichenwerk Fahrradhandel e.U., Graz",
          text: "Speichenwerk Fahrradhandel e.U. verkauft Fahrräder an einen Kunden auf Ziel. Buchen Sie die Ausgangsrechnung.",
          beleg: { typ: "Ausgangsrechnung", titel: "Rechnung", nr: "AR-2027-0144", datum: "17.03.2027",
            von: "Speichenwerk Fahrradhandel e.U., Annenstraße 28, 8020 Graz",
            an: "Seeblick Freizeit GmbH, Herrengasse 9, 8010 Graz",
            positionen: [P(3, "Trekkingrad 28 Zoll", 640.00), P(3, "Fahrradhelm", 45.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Kundennummer: 20020" }
        },
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Ein Esstisch und vier Stühle werden auf Ziel verkauft. Verbuchen Sie die Ausgangsrechnung.",
          beleg: { typ: "Ausgangsrechnung", titel: "Rechnung", nr: "AR-2027-0086", datum: "10.03.2027",
            von: "Innquell Möbelmanufaktur GmbH, Leopoldstraße 4, 6020 Innsbruck",
            an: "Bergland Wohnen GmbH, Museumstraße 12, 6020 Innsbruck",
            positionen: [P(1, "Esstisch Eiche 180 × 90 cm", 890.00), P(4, "Esszimmerstuhl Eiche", 145.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Kundennummer: 20010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const kunde = f.beleg.konto.indexOf("20020") >= 0 ? "20020" : "20010";
        return [Z(kunde, "4000", s.netto), Z(kunde, "3500", s.ust)];
      },
      hinweisLoesung: "Beim Verkauf auf Ziel steht das Kundenkonto im Soll. Im Haben stehen der Erlös netto und die Umsatzsteuer."
    },
    {
      id: "verkauf-bar", kapitel: "verkauf", stufe: "leicht", art: "beleg",
      fassungen: [
        {
          branche: "Lebensmittelhandel",
          wir: "Kornblatt Feinkost e.U., Wien",
          text: "Kornblatt Feinkost e.U. verkauft Lebensmittel an eine Privatkundin und erhält den Betrag bar. Buchen Sie den Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 207", datum: "12.03.2027",
            von: "Kornblatt Feinkost e.U., Getreidegasse 38, 5020 Salzburg",
            an: "Barverkauf",
            positionen: [P(6, "Bergkäse 250 g", 4.80), P(10, "Vollkornweckerl", 0.90)],
            ust: 10, hinweis: "Bar bezahlt." }
        },
        {
          branche: "Buchhandlung",
          wir: "Buchhandlung Seitenlicht e.U., Klagenfurt",
          text: "Die Buchhandlung Seitenlicht e.U. verkauft Bücher an einen Privatkunden und erhält den Betrag bar. Buchen Sie den Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 91", datum: "19.03.2027",
            von: "Buchhandlung Seitenlicht e.U., Alter Platz 6, 9020 Klagenfurt",
            an: "Barverkauf",
            positionen: [P(4, "Roman, gebunden", 22.00), P(6, "Notizbuch A5", 6.50)],
            ust: 10, hinweis: "Bar bezahlt." }
        },
        {
          branche: "Lebensmittelhandel",
          wir: "Kornblatt Feinkost e.U., Wien",
          text: "Lebensmittel werden bar verkauft. Verbuchen Sie den Kassabeleg.",
          beleg: { typ: "Kassabeleg", titel: "Kassabeleg", nr: "K 207", datum: "12.03.2027",
            von: "Kornblatt Feinkost e.U., Getreidegasse 38, 5020 Salzburg",
            an: "Barverkauf",
            positionen: [P(6, "Bergkäse 250 g", 4.80), P(10, "Vollkornweckerl", 0.90)],
            ust: 10, hinweis: "Bar bezahlt." }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const erloes = f.beleg.ust === 10 ? "4001" : "4000";
        return [Z("2700", erloes, s.netto), Z("2700", "3500", s.ust)];
      },
      hinweisLoesung: "Beim Barverkauf steht die Kassa im Soll. Lebensmittel und Bücher unterliegen dem Steuersatz von 10 %."
    },

    /* ---------- Rabatte und Skonto ---------- */
    {
      id: "rabatt-sofort", kapitel: "rabatt", stufe: "mittel", art: "beleg",
      fassungen: [
        {
          branche: "Sporthandel",
          wir: "Gipfelgriff Sport e.U., Innsbruck",
          text: "Gipfelgriff Sport e.U. kauft Handelswaren mit 10 % Sofortrabatt. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-1502", datum: "03.03.2027",
            von: "Alpenkamm Sportgroßhandel GmbH, Haller Straße 90, 6020 Innsbruck",
            an: "Gipfelgriff Sport e.U., Maria-Theresien-Straße 21, 6020 Innsbruck",
            positionen: [P(10, "Wanderrucksack 40 l", 62.00), P(20, "Trinkflasche 1 l", 7.50)],
            rabatt: 10, ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Der Elektrofachhandel Ohmreich GmbH kauft Handelswaren mit 5 % Sofortrabatt. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie die Eingangsrechnung.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-7710", datum: "15.03.2027",
            von: "Nadelstrom Elektronik Großhandel GmbH, Gewerbepark Süd 7, 2351 Wiener Neudorf",
            an: "Ohmreich Elektrofachhandel GmbH, Wagramer Straße 188, 1220 Wien",
            positionen: [P(8, "Bluetooth-Lautsprecher", 48.00), P(15, "HDMI-Kabel 2 m", 9.00)],
            rabatt: 5, ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Sporthandel",
          wir: "Gipfelgriff Sport e.U., Innsbruck",
          text: "Beim Einkauf von Handelswaren wird ein Sofortrabatt gewährt. Die Eingangsrechnung ist auf Ziel ausgestellt. Verbuchen Sie die Eingangsrechnung zum Betrag nach Abzug des Rabatts.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-1502", datum: "03.03.2027",
            von: "Alpenkamm Sportgroßhandel GmbH, Haller Straße 90, 6020 Innsbruck",
            an: "Gipfelgriff Sport e.U., Maria-Theresien-Straße 21, 6020 Innsbruck",
            positionen: [P(10, "Wanderrucksack 40 l", 62.00), P(20, "Trinkflasche 1 l", 7.50)],
            rabatt: 10, ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        return [Z("5000", lief, s.netto), Z("2500", lief, s.ust)];
      },
      hinweisLoesung: "Der Sofortrabatt wird sofort vom Listenpreis abgezogen. Gebucht wird der Nettobetrag nach Rabatt, die Vorsteuer vom Betrag nach Rabatt."
    },
    {
      id: "skonto-lieferant", kapitel: "rabatt", stufe: "schwer", art: "fall",
      fassungen: [
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Die Innquell Möbelmanufaktur GmbH hat eine Eingangsrechnung über Handelswaren von € 1.200,00 netto zuzüglich 20 % USt erhalten. Sie überweist innerhalb der Skontofrist und zieht 3 % Skonto ab. Buchen Sie die Zahlung per Bank.",
          fall: "Eingangsrechnung: € 1.200,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 3 % Skonto per Banküberweisung. Lieferantenkonto 33010."
        },
        {
          branche: "Fahrradhandel",
          wir: "Speichenwerk Fahrradhandel e.U., Graz",
          text: "Speichenwerk Fahrradhandel e.U. hat eine Eingangsrechnung über Handelswaren von € 2.000,00 netto zuzüglich 20 % USt erhalten. Die Zahlung erfolgt innerhalb der Skontofrist mit 2 % Skonto per Bank. Buchen Sie die Zahlung.",
          fall: "Eingangsrechnung: € 2.000,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 2 % Skonto per Banküberweisung. Lieferantenkonto 33020."
        },
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Eine Eingangsrechnung über Handelswaren wird innerhalb der Skontofrist per Bank bezahlt. Das Skonto wird abgezogen. Verbuchen Sie die Zahlung.",
          fall: "Eingangsrechnung: € 1.200,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 3 % Skonto per Banküberweisung. Lieferantenkonto 33010."
        }
      ],
      loesung: function (f) {
        const b = f.branche === "Fahrradhandel";
        const netto = b ? 2000 : 1200;
        const satz = b ? 0.02 : 0.03;
        const brutto = rund(netto * 1.2);
        const skontoBrutto = rund(brutto * satz);
        const skontoNetto = rund(skontoBrutto / 1.2);
        const skontoUst = rund(skontoBrutto - skontoNetto);
        const zahlung = rund(brutto - skontoBrutto);
        const lief = b ? "33020" : "33010";
        return [Z(lief, "2800", zahlung), Z(lief, "5880", skontoNetto), Z(lief, "2500", skontoUst)];
      },
      hinweisLoesung: "Das Skonto wird vom Bruttobetrag berechnet und in Netto und Vorsteuer aufgeteilt. Die Vorsteuer wird um den Steueranteil des Skontos vermindert."
    },

    /* ---------- Anlagen und GWG ---------- */
    {
      id: "gwg", kapitel: "anlagen", stufe: "mittel", art: "beleg",
      fassungen: [
        {
          branche: "Steuerberatung",
          wir: "Kanzlei Leitner, Graz",
          text: "Die Kanzlei Leitner kauft zwei Monitore für die eigenen Arbeitsplätze. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie den Kauf. Die Monitore sind sofort voll abzuschreiben.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0904", datum: "02.03.2027",
            von: "Schallkern Bürotechnik GmbH, Conrad-von-Hötzendorf-Straße 18, 8010 Graz",
            an: "Kanzlei Leitner, Herrengasse 14, 8010 Graz",
            positionen: [P(2, "Monitor 24 Zoll", 189.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Architekturbüro",
          wir: "Architekturbüro Planquadrat e.U., Wien",
          text: "Das Architekturbüro Planquadrat e.U. kauft einen Drucker für das eigene Büro. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie den Kauf. Der Drucker ist sofort voll abzuschreiben.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-3321", datum: "18.03.2027",
            von: "Schallkern Bürotechnik GmbH, Landstraßer Hauptstraße 70, 1030 Wien",
            an: "Architekturbüro Planquadrat e.U., Burggasse 22, 1070 Wien",
            positionen: [P(1, "Laserdrucker", 420.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Steuerberatung",
          wir: "Kanzlei Leitner, Graz",
          text: "Für die eigenen Arbeitsplätze werden zwei Monitore auf Ziel gekauft. Verbuchen Sie den Kauf und schreiben Sie die Monitore sofort voll ab.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0904", datum: "02.03.2027",
            von: "Schallkern Bürotechnik GmbH, Conrad-von-Hötzendorf-Straße 18, 8010 Graz",
            an: "Kanzlei Leitner, Herrengasse 14, 8010 Graz",
            positionen: [P(2, "Monitor 24 Zoll", 189.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 14 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        const gwg = "0672";
        const zeilen = [Z(gwg, lief, s.netto), Z("2500", lief, s.ust)];
        zeilen.push(Z("7060", gwg, s.netto));
        return zeilen;
      },
      hinweisLoesung: "Ein Wirtschaftsgut bis € 1.000,00 netto ist ein geringwertiges Wirtschaftsgut. Es wird auf das GWG-Konto gebucht und sofort voll abgeschrieben: 7060 an das GWG-Konto."
    },
    {
      id: "anlage", kapitel: "anlagen", stufe: "schwer", art: "beleg",
      fassungen: [
        {
          branche: "Spedition",
          wir: "Tauernlogistik Spedition GmbH, Salzburg",
          text: "Die Tauernlogistik Spedition GmbH kauft einen Lkw für den eigenen Fuhrpark. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie den Kauf. Der Lkw ist kein geringwertiges Wirtschaftsgut.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0512", datum: "01.03.2027",
            von: "Nutzfahrzeugzentrum Spurweite GmbH, Innsbrucker Bundesstraße 95, 5020 Salzburg",
            an: "Tauernlogistik Spedition GmbH, Vogelweiderstraße 60, 5020 Salzburg",
            positionen: [P(1, "Lkw 7,5 t", 48600.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        },
        {
          branche: "Tischlerei",
          wir: "Tischlerei Ahorn e.U., St. Pölten",
          text: "Die Tischlerei Ahorn e.U. kauft eine Formatkreissäge für die eigene Werkstatt. Die Eingangsrechnung ist auf Ziel ausgestellt. Buchen Sie den Kauf. Die Säge ist kein geringwertiges Wirtschaftsgut.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0660", datum: "22.03.2027",
            von: "Maschinenhandel Steinbach GmbH, Traisenpark 2, 3100 St. Pölten",
            an: "Tischlerei Ahorn e.U., Linzer Straße 18, 3100 St. Pölten",
            positionen: [P(1, "Formatkreissäge", 7450.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33020" }
        },
        {
          branche: "Spedition",
          wir: "Tauernlogistik Spedition GmbH, Salzburg",
          text: "Ein Lkw wird für den eigenen Fuhrpark auf Ziel gekauft. Verbuchen Sie den Anlagenkauf. Eine sofortige Vollabschreibung ist nicht vorzunehmen.",
          beleg: { typ: "Eingangsrechnung", titel: "Rechnung", nr: "2027-0512", datum: "01.03.2027",
            von: "Nutzfahrzeugzentrum Spurweite GmbH, Innsbrucker Bundesstraße 95, 5020 Salzburg",
            an: "Tauernlogistik Spedition GmbH, Vogelweiderstraße 60, 5020 Salzburg",
            positionen: [P(1, "Lkw 7,5 t", 48600.00)],
            ust: 20, hinweis: "Zahlbar innerhalb von 30 Tagen ohne Abzug.", konto: "Lieferantennummer: 33010" }
        }
      ],
      loesung: function (f) {
        const s = summen(f.beleg);
        const lief = f.beleg.konto.indexOf("33020") >= 0 ? "33020" : "33010";
        const anlage = f.branche === "Tischlerei" ? "0400" : "0640";
        return [Z(anlage, lief, s.netto), Z("2500", lief, s.ust)];
      },
      hinweisLoesung: "Liegt der Nettopreis über € 1.000,00, wird das Wirtschaftsgut auf dem Anlagenkonto aktiviert. Die Abschreibung erfolgt erst am Jahresende."
    },

    /* ---------- Personalverrechnung ---------- */
    {
      id: "gehalt", kapitel: "personal", stufe: "mittel", art: "fall",
      fassungen: [
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Für die Angestellte Frau M. wird das Monatsgehalt abgerechnet. Buchen Sie die Gehaltsverrechnung und die Überweisung des Nettogehalts per Bank.",
          fall: "Bruttogehalt € 2.400,00. Sozialversicherung Dienstnehmer € 434,88. Lohnsteuer € 186,40. Das Nettogehalt wird per Bank überwiesen."
        },
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Für den Angestellten Herrn K. wird das Monatsgehalt abgerechnet. Buchen Sie die Gehaltsverrechnung und die Überweisung des Nettogehalts per Bank.",
          fall: "Bruttogehalt € 2.800,00. Sozialversicherung Dienstnehmer € 507,36. Lohnsteuer € 268,15. Das Nettogehalt wird per Bank überwiesen."
        },
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Das Monatsgehalt einer Angestellten wird abgerechnet und das Nettogehalt per Bank überwiesen. Verbuchen Sie beide Schritte.",
          fall: "Bruttogehalt € 2.400,00. Sozialversicherung Dienstnehmer € 434,88. Lohnsteuer € 186,40. Das Nettogehalt wird per Bank überwiesen."
        }
      ],
      loesung: function (f) {
        const b = f.branche === "Möbelhandel";
        const brutto = b ? 2800 : 2400;
        const sv = b ? 507.36 : 434.88;
        const lst = b ? 268.15 : 186.40;
        const netto = rund(brutto - sv - lst);
        return [Z("6200", "3600", sv), Z("6200", "3540", lst), Z("6200", "3850", netto), Z("3850", "2800", netto)];
      },
      hinweisLoesung: "Das Bruttogehalt wird auf 6200 Gehälter gebucht. Sozialversicherung und Lohnsteuer der Dienstnehmerin bzw. des Dienstnehmers sind Abzüge. Das Nettogehalt wird über 3850 an die Bank überwiesen."
    },
    {
      id: "dg-anteil", kapitel: "personal", stufe: "schwer", art: "fall",
      fassungen: [
        {
          branche: "Spedition",
          wir: "Tauernlogistik Spedition GmbH, Salzburg",
          text: "Die Tauernlogistik Spedition GmbH bucht den Dienstgeberanteil zur Sozialversicherung für die Angestellten. Buchen Sie den Dienstgeberanteil.",
          fall: "Dienstgeberanteil zur Sozialversicherung der Angestellten: € 612,40."
        },
        {
          branche: "Tischlerei",
          wir: "Tischlerei Ahorn e.U., St. Pölten",
          text: "Die Tischlerei Ahorn e.U. bucht den Dienstgeberanteil zur Sozialversicherung für die Arbeiter. Buchen Sie den Dienstgeberanteil.",
          fall: "Dienstgeberanteil zur Sozialversicherung der Arbeiter: € 488,70."
        },
        {
          branche: "Spedition",
          wir: "Tauernlogistik Spedition GmbH, Salzburg",
          text: "Der Anteil des Dienstgebers an der Sozialversicherung der Angestellten ist zu verbuchen.",
          fall: "Dienstgeberanteil zur Sozialversicherung der Angestellten: € 612,40."
        }
      ],
      loesung: function (f) {
        if (f.branche === "Tischlerei") return [Z("6500", "3600", 488.70)];
        return [Z("6560", "3600", 612.40)];
      },
      hinweisLoesung: "Der Dienstgeberanteil ist Aufwand des Unternehmens und wird auf 6560 bzw. 6500 gebucht. Gegenkonto ist 3600 Verbindlichkeiten Gesundheitskasse."
    },

    /* ---------- Zahlungsverkehr ---------- */
    {
      id: "zahlung-lieferant", kapitel: "zahlung", stufe: "leicht", art: "fall",
      fassungen: [
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Der Elektrofachhandel Ohmreich GmbH überweist eine offene Lieferantenrechnung ohne Abzug. Buchen Sie die Zahlung laut Kontoauszug.",
          fall: "Kontoauszug: Überweisung an den Lieferanten € 661,20. Kein Skonto. Lieferantenkonto 33010."
        },
        {
          branche: "Sporthandel",
          wir: "Gipfelgriff Sport e.U., Innsbruck",
          text: "Gipfelgriff Sport e.U. überweist eine offene Lieferantenrechnung ohne Abzug. Buchen Sie die Zahlung laut Kontoauszug.",
          fall: "Kontoauszug: Überweisung an den Lieferanten € 984,00. Kein Skonto. Lieferantenkonto 33020."
        },
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Eine offene Lieferantenrechnung wird ohne Abzug per Bank bezahlt. Verbuchen Sie die Zahlung.",
          fall: "Kontoauszug: Überweisung an den Lieferanten € 661,20. Kein Skonto. Lieferantenkonto 33010."
        }
      ],
      loesung: function (f) {
        if (f.branche === "Sporthandel") return [Z("33020", "2800", 984.00)];
        return [Z("33010", "2800", 661.20)];
      },
      hinweisLoesung: "Die Zahlung vermindert die Lieferverbindlichkeit und das Bankguthaben: Lieferantenkonto an Bank."
    },
    {
      id: "zahlung-kunde", kapitel: "zahlung", stufe: "mittel", art: "fall",
      fassungen: [
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Eine Kundin überweist den offenen Rechnungsbetrag ohne Abzug. Buchen Sie den Zahlungseingang laut Kontoauszug.",
          fall: "Kontoauszug: Zahlungseingang der Kundin € 1.764,00. Kein Skonto. Kundenkonto 20010."
        },
        {
          branche: "Fahrradhandel",
          wir: "Speichenwerk Fahrradhandel e.U., Graz",
          text: "Ein Kunde überweist den offenen Rechnungsbetrag ohne Abzug. Buchen Sie den Zahlungseingang laut Kontoauszug.",
          fall: "Kontoauszug: Zahlungseingang des Kunden € 2.466,00. Kein Skonto. Kundenkonto 20020."
        },
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Der offene Rechnungsbetrag einer Kundin geht ohne Abzug auf dem Bankkonto ein. Verbuchen Sie den Zahlungseingang.",
          fall: "Kontoauszug: Zahlungseingang der Kundin € 1.764,00. Kein Skonto. Kundenkonto 20010."
        }
      ],
      loesung: function (f) {
        if (f.branche === "Fahrradhandel") return [Z("2800", "20020", 2466.00)];
        return [Z("2800", "20010", 1764.00)];
      },
      hinweisLoesung: "Der Zahlungseingang erhöht die Bank und vermindert die Forderung: Bank an Kundenkonto."
    },

    /* ---------- Mahnspesen ---------- */
    {
      id: "mahnung-kunde", kapitel: "mahnung", stufe: "mittel", art: "fall",
      fassungen: [
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Eine Kundin zahlt trotz Fälligkeit nicht. Die Innquell Möbelmanufaktur GmbH schickt eine Mahnung und verrechnet Mahnspesen. Buchen Sie die Mahnspesen.",
          fall: "Mahnspesen an die Kundin: € 12,00. Kundenkonto 20010. Mahnspesen sind nicht umsatzsteuerpflichtig."
        },
        {
          branche: "Fahrradhandel",
          wir: "Speichenwerk Fahrradhandel e.U., Graz",
          text: "Ein Kunde zahlt trotz Fälligkeit nicht. Speichenwerk Fahrradhandel e.U. schickt eine Mahnung und verrechnet Mahnspesen. Buchen Sie die Mahnspesen.",
          fall: "Mahnspesen an den Kunden: € 15,00. Kundenkonto 20020. Mahnspesen sind nicht umsatzsteuerpflichtig."
        },
        {
          branche: "Möbelhandel",
          wir: "Innquell Möbelmanufaktur GmbH, Innsbruck",
          text: "Wegen einer verspäteten Zahlung werden einer Kundin Mahnspesen verrechnet. Verbuchen Sie die Mahnspesen.",
          fall: "Mahnspesen an die Kundin: € 12,00. Kundenkonto 20010. Mahnspesen sind nicht umsatzsteuerpflichtig."
        }
      ],
      loesung: function (f) {
        if (f.branche === "Fahrradhandel") return [Z("20020", "4890", 15.00)];
        return [Z("20010", "4890", 12.00)];
      },
      hinweisLoesung: "Verrechnete Mahnspesen sind ein Ertrag: Kundenkonto an 4890 Mahnspesenvergütungen."
    },
    {
      id: "mahnung-lieferant", kapitel: "mahnung", stufe: "schwer", art: "fall",
      fassungen: [
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Der Elektrofachhandel Ohmreich GmbH hat eine Lieferantenrechnung zu spät bezahlt. Der Lieferant verrechnet Mahnspesen. Buchen Sie die Mahnspesen des Lieferanten.",
          fall: "Mahnspesen des Lieferanten: € 18,00. Lieferantenkonto 33010. Mahnspesen sind nicht umsatzsteuerpflichtig."
        },
        {
          branche: "Sporthandel",
          wir: "Gipfelgriff Sport e.U., Innsbruck",
          text: "Gipfelgriff Sport e.U. hat eine Lieferantenrechnung zu spät bezahlt. Der Lieferant verrechnet Mahnspesen und Verzugszinsen. Buchen Sie Mahnspesen und Verzugszinsen.",
          fall: "Mahnspesen des Lieferanten: € 20,00. Verzugszinsen: € 14,50. Lieferantenkonto 33020. Beide Beträge sind nicht umsatzsteuerpflichtig."
        },
        {
          branche: "Elektrofachhandel",
          wir: "Elektrofachhandel Ohmreich GmbH, Wien",
          text: "Wegen verspäteter Zahlung verrechnet der Lieferant Mahnspesen. Verbuchen Sie diese Mahnspesen.",
          fall: "Mahnspesen des Lieferanten: € 18,00. Lieferantenkonto 33010. Mahnspesen sind nicht umsatzsteuerpflichtig."
        }
      ],
      loesung: function (f) {
        if (f.branche === "Sporthandel") return [Z("8321", "33020", 20.00), Z("8320", "33020", 14.50)];
        return [Z("8321", "33010", 18.00)];
      },
      hinweisLoesung: "Mahnspesen, die der Lieferant verrechnet, sind Aufwand: 8321 Mahnspesenaufwand an Lieferantenkonto."
    }
  ];

  /* Zusätzliche Aufgaben für leichtere und schwerere Varianten sowie für Gruppe B und den Nachtermin. */
  const VARIANTEN = {
    leichter: {
      beleg: "beleg-bar", einkauf: "einkauf-10", verkauf: "verkauf-bar", rabatt: "rabatt-sofort",
      anlagen: "gwg", personal: "gehalt", zahlung: "zahlung-lieferant", mahnung: "mahnung-kunde"
    },
    schwerer: {
      beleg: "beleg-ziel", einkauf: "einkauf-20", verkauf: "verkauf-ziel", rabatt: "skonto-lieferant",
      anlagen: "anlage", personal: "dg-anteil", zahlung: "zahlung-kunde", mahnung: "mahnung-lieferant"
    }
  };

  function rund(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function summen(beleg) {
    let liste = 0;
    beleg.positionen.forEach(function (p) { liste = rund(liste + rund(p.menge * p.ep)); });
    const rabatt = beleg.rabatt ? rund(liste * beleg.rabatt / 100) : 0;
    const netto = rund(liste - rabatt);
    const ust = rund(netto * beleg.ust / 100);
    return { liste: liste, rabatt: rabatt, netto: netto, ust: ust, brutto: rund(netto + ust) };
  }

  function euro(n) {
    return n.toLocaleString("de-AT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function aufgabe(id) {
    for (let i = 0; i < AUFGABEN.length; i++) if (AUFGABEN[i].id === id) return AUFGABEN[i];
    return null;
  }

  function punkte(zeilen) {
    let n = 0;
    zeilen.forEach(function (z) { n += 3; });
    return n;
  }

  /* Namen der Personenkonten aus dem jeweiligen Beleg bzw. Fall */
  Object.keys(KONTEN).forEach(function (k) { if (/^(200|330)\d\d$/.test(k)) delete KONTEN[k]; });
  Object.assign(KONTEN, {
  "20010": "Kundenkonto Bergland Wohnen GmbH",
  "20020": "Kundenkonto Seeblick Freizeit GmbH",
  "33010": "Lieferantenkonto Holzfachhandel Nordwald GmbH",
  "33020": "Lieferantenkonto Farbenhandel Steinbach GmbH",
  "33030": "Lieferantenkonto Nadelstrom Elektronik Großhandel GmbH",
  "33040": "Lieferantenkonto Alpenkamm Sportgroßhandel GmbH",
  "33050": "Lieferantenkonto Wachau Genuss Großhandel",
  "33060": "Lieferantenkonto Bohnenwerk Kaffeehandel GmbH",
  "33070": "Lieferantenkonto Schallkern Bürotechnik GmbH",
  "33080": "Lieferantenkonto Nutzfahrzeugzentrum Spurweite GmbH",
  "33090": "Lieferantenkonto Maschinenhandel Steinbach GmbH"
});
  [
  {
    "id": "beleg-bar",
    "i": 0,
    "text": "Die Stadtbäckerei Kornfeld e.U. braucht Allzweckreiniger und Spülmittel für ihre Backstube. Sie geht in die Drogerie und bezahlt gleich bar. Buchen Sie den Kassabeleg.",
    "wir": "Stadtbäckerei Kornfeld e.U., Linz"
  },
  {
    "id": "beleg-bar",
    "i": 1,
    "text": "Die Gärtnerei Blütenweg e.U. kauft Allzweckreiniger und Scheuermilch, um den Verkaufsraum zu putzen. Sie bezahlt bar. Buchen Sie den Kassabeleg.",
    "wir": "Gärtnerei Blütenweg e.U., Wels"
  },
  {
    "id": "beleg-bar",
    "i": 2,
    "text": "Für das Putzen der Backstube erwirbt die Stadtbäckerei Kornfeld e.U. Reinigungsmittel gegen Bargeld. Verbuchen Sie den Kassabeleg.",
    "wir": "Stadtbäckerei Kornfeld e.U., Linz"
  },
  {
    "id": "beleg-ziel",
    "i": 0,
    "text": "In der Werkstatt der Tischlerei Ahorn e.U. gehen Schleifpapier und Holzleim aus. Der Betrieb bestellt neue Ware und darf die Rechnung später bezahlen. Buchen Sie die Rechnung.",
    "wir": "Tischlerei Ahorn e.U., St. Pölten",
    "partner": "Holzfachhandel Nordwald GmbH",
    "partnerKonto": "33010"
  },
  {
    "id": "beleg-ziel",
    "i": 1,
    "text": "Der Malerbetrieb Farbklang e.U. bestellt Abdeckfolie und Malerkrepp für seine Malerarbeiten. Er überweist den Betrag erst in den nächsten zwei Wochen. Buchen Sie die Rechnung.",
    "wir": "Malerbetrieb Farbklang e.U., Krems",
    "partner": "Farbenhandel Steinbach GmbH",
    "partnerKonto": "33020"
  },
  {
    "id": "beleg-ziel",
    "i": 2,
    "text": "Die Tischlerei Ahorn e.U. bestellt Schleifpapier und Holzleim für ihren Betrieb. Bezahlt wird innerhalb von 14 Tagen. Verbuchen Sie die erhaltene Rechnung.",
    "wir": "Tischlerei Ahorn e.U., St. Pölten",
    "partner": "Holzfachhandel Nordwald GmbH",
    "partnerKonto": "33010"
  },
  {
    "id": "einkauf-20",
    "i": 0,
    "text": "Die Ohmreich Elektrofachhandel GmbH kauft Ladekabel für den Verkauf im Geschäft ein. Sie erhält vom Großhändler eine Rechnung mit 30 Tagen Zahlungsziel. Buchen Sie die Rechnung.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "einkauf-20",
    "i": 1,
    "text": "Gipfelgriff Sport e.U. stellt Trinkflaschen und Stirnlampen ins Geschäft, um sie an Kundinnen und Kunden zu verkaufen. Die Rechnung des Großhändlers ist in 30 Tagen fällig. Buchen Sie die Rechnung.",
    "wir": "Gipfelgriff Sport e.U., Innsbruck",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "einkauf-20",
    "i": 2,
    "text": "Die Ohmreich Elektrofachhandel GmbH bestellt neue Ladekabel, die im Geschäft verkauft werden. Bezahlt wird später. Verbuchen Sie die Rechnung des Lieferanten.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "einkauf-10",
    "i": 0,
    "text": "Kornblatt Feinkost e.U. kauft Winzersekt für den Verkauf im Geschäft ein. Die Rechnung überweist der Betrieb später. Buchen Sie die Rechnung.",
    "wir": "Kornblatt Feinkost e.U., Salzburg",
    "partner": "Wachau Genuss Großhandel",
    "partnerKonto": "33050"
  },
  {
    "id": "einkauf-10",
    "i": 1,
    "text": "Kornblatt Feinkost e.U. füllt das Kaffeeregal im Geschäft auf. Die Rechnung des Großhändlers wird erst später bezahlt. Buchen Sie die Rechnung.",
    "wir": "Kornblatt Feinkost e.U., Salzburg",
    "partner": "Bohnenwerk Kaffeehandel GmbH",
    "partnerKonto": "33060"
  },
  {
    "id": "einkauf-10",
    "i": 2,
    "text": "Für das Sortiment im Geschäft bestellt Kornblatt Feinkost e.U. Winzersekt und bezahlt die Rechnung in 30 Tagen. Verbuchen Sie die erhaltene Rechnung.",
    "wir": "Kornblatt Feinkost e.U., Salzburg",
    "partner": "Wachau Genuss Großhandel",
    "partnerKonto": "33050"
  },
  {
    "id": "verkauf-ziel",
    "i": 0,
    "text": "Die Innquell Möbelmanufaktur GmbH liefert einen Esstisch und vier Stühle an Bergland Wohnen GmbH. Bergland Wohnen GmbH zahlt erst nach Rechnungsstellung. Buchen Sie die Rechnung.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "verkauf-ziel",
    "i": 1,
    "text": "Speichenwerk Fahrradhandel e.U. liefert drei Fahrräder und drei Helme an Seeblick Freizeit GmbH. Der Kunde bezahlt innerhalb von 14 Tagen. Buchen Sie die Rechnung.",
    "wir": "Speichenwerk Fahrradhandel e.U., Graz",
    "partner": "Seeblick Freizeit GmbH",
    "partnerKonto": "20020"
  },
  {
    "id": "verkauf-ziel",
    "i": 2,
    "text": "Bergland Wohnen GmbH bestellt bei der Innquell Möbelmanufaktur GmbH einen Esstisch und vier Stühle und erhält 14 Tage Zeit zum Bezahlen. Verbuchen Sie die Rechnung der Innquell Möbelmanufaktur GmbH.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "verkauf-bar",
    "i": 0,
    "text": "Eine Kundin nimmt bei Kornblatt Feinkost e.U. Käse und Weckerl mit. An der Kassa bezahlt sie bar. Buchen Sie den Kassabeleg.",
    "wir": "Kornblatt Feinkost e.U., Salzburg"
  },
  {
    "id": "verkauf-bar",
    "i": 1,
    "text": "Ein Kunde kauft in der Buchhandlung Seitenlicht e.U. Romane und weitere Bücher. Er zahlt mit Bargeld. Buchen Sie den Kassabeleg.",
    "wir": "Buchhandlung Seitenlicht e.U., Klagenfurt",
    "positionen": [
      {
        "menge": 4,
        "bez": "Roman, gebunden",
        "ep": 22
      },
      {
        "menge": 6,
        "bez": "Sachbuch, Taschenbuch",
        "ep": 6.5
      }
    ]
  },
  {
    "id": "verkauf-bar",
    "i": 2,
    "text": "Im Geschäft von Kornblatt Feinkost e.U. kauft eine Kundin Bergkäse und Weckerl gegen Bargeld. Verbuchen Sie den Kassabeleg.",
    "wir": "Kornblatt Feinkost e.U., Salzburg"
  },
  {
    "id": "rabatt-sofort",
    "i": 0,
    "text": "Gipfelgriff Sport e.U. bestellt Rucksäcke und Trinkflaschen für den Verkauf im Geschäft. Weil es eine größere Bestellung ist, gibt der Großhändler gleich auf der Rechnung einen Nachlass. Bezahlt wird in 30 Tagen. Buchen Sie die Rechnung.",
    "wir": "Gipfelgriff Sport e.U., Innsbruck",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "rabatt-sofort",
    "i": 1,
    "text": "Die Ohmreich Elektrofachhandel GmbH kauft Lautsprecher und HDMI-Kabel für den Verkauf im Geschäft ein. Der Großhändler zieht auf der Rechnung einen Mengenrabatt ab. Bezahlt wird in 30 Tagen. Buchen Sie die Rechnung.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "rabatt-sofort",
    "i": 2,
    "text": "Gipfelgriff Sport e.U. kauft für den Verkauf im Geschäft Rucksäcke und Trinkflaschen ein und bekommt beim Kauf einen Preisnachlass. Die Rechnung wird später bezahlt. Verbuchen Sie die Rechnung.",
    "wir": "Gipfelgriff Sport e.U., Innsbruck",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "skonto-lieferant",
    "i": 0,
    "text": "Die Innquell Möbelmanufaktur GmbH bezahlt die Rechnung für Sofas, die sie im Geschäft verkauft. Sie überweist früh und nutzt das vereinbarte Skonto. Buchen Sie die Zahlung.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Lieferant: Holzfachhandel Nordwald GmbH. Rechnung für Sofas: € 1.200,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 3 % Skonto per Banküberweisung.",
    "partner": "Holzfachhandel Nordwald GmbH",
    "partnerKonto": "33010"
  },
  {
    "id": "skonto-lieferant",
    "i": 1,
    "text": "Speichenwerk Fahrradhandel e.U. bezahlt Fahrräder, die im Geschäft verkauft werden. Wegen der frühen Überweisung zieht der Betrieb Skonto ab. Buchen Sie die Zahlung.",
    "wir": "Speichenwerk Fahrradhandel e.U., Graz",
    "fall": "Lieferant: Alpenkamm Sportgroßhandel GmbH. Rechnung für Fahrräder: € 2.000,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 2 % Skonto per Banküberweisung.",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "skonto-lieferant",
    "i": 2,
    "text": "Die Innquell Möbelmanufaktur GmbH überweist eine Rechnung für Sofas rechtzeitig, um Skonto zu erhalten. Verbuchen Sie diese Überweisung.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Lieferant: Holzfachhandel Nordwald GmbH. Rechnung für Sofas: € 1.200,00 netto + 20 % USt. Zahlung innerhalb der Skontofrist mit 3 % Skonto per Banküberweisung.",
    "partner": "Holzfachhandel Nordwald GmbH",
    "partnerKonto": "33010"
  },
  {
    "id": "gwg",
    "i": 0,
    "text": "Die Kanzlei Leitner kauft zwei Monitore für ihre Arbeitsplätze und bezahlt die Rechnung später. Buchen Sie den Kauf und schreiben Sie die Monitore sofort voll ab.",
    "wir": "Kanzlei Leitner, Graz",
    "partner": "Schallkern Bürotechnik GmbH",
    "partnerKonto": "33070"
  },
  {
    "id": "gwg",
    "i": 1,
    "text": "Das Architekturbüro Planquadrat e.U. kauft einen Drucker für sein Büro und bezahlt die Rechnung später. Buchen Sie den Kauf und schreiben Sie den Drucker sofort voll ab.",
    "wir": "Architekturbüro Planquadrat e.U., Wien",
    "partner": "Schallkern Bürotechnik GmbH",
    "partnerKonto": "33070"
  },
  {
    "id": "gwg",
    "i": 2,
    "text": "Für ihre Arbeitsplätze schafft die Kanzlei Leitner zwei Monitore an. Die Rechnung ist in 14 Tagen fällig. Verbuchen Sie den Kauf. Die Monitore sind sofort voll abzuschreiben.",
    "wir": "Kanzlei Leitner, Graz",
    "partner": "Schallkern Bürotechnik GmbH",
    "partnerKonto": "33070"
  },
  {
    "id": "anlage",
    "i": 0,
    "text": "Die Tauernlogistik Spedition GmbH schafft einen neuen Lkw für ihre Transporte an. Sie möchte ihn viele Jahre verwenden und bezahlt die Rechnung in 30 Tagen. Buchen Sie den Kauf.",
    "wir": "Tauernlogistik Spedition GmbH, Salzburg",
    "partner": "Nutzfahrzeugzentrum Spurweite GmbH",
    "partnerKonto": "33080"
  },
  {
    "id": "anlage",
    "i": 1,
    "text": "Die Tischlerei Ahorn e.U. kauft eine Formatkreissäge, die viele Jahre in der Werkstatt bleiben soll. Die Rechnung wird später bezahlt. Buchen Sie den Kauf.",
    "wir": "Tischlerei Ahorn e.U., St. Pölten",
    "partner": "Maschinenhandel Steinbach GmbH",
    "partnerKonto": "33090"
  },
  {
    "id": "anlage",
    "i": 2,
    "text": "Für den Fuhrpark der Tauernlogistik Spedition GmbH kommt ein neuer Lkw, der mehrere Jahre genutzt werden soll. Bezahlt wird innerhalb von 30 Tagen. Verbuchen Sie den Kauf.",
    "wir": "Tauernlogistik Spedition GmbH, Salzburg",
    "partner": "Nutzfahrzeugzentrum Spurweite GmbH",
    "partnerKonto": "33080"
  },
  {
    "id": "gehalt",
    "i": 0,
    "text": "Ende des Monats rechnet die Ohmreich Elektrofachhandel GmbH das Gehalt von Frau M. ab. Berechnen Sie das Nettogehalt. Buchen Sie die Gehaltsabrechnung und die Überweisung an Frau M.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Bruttogehalt € 2.400,00. Sozialversicherung Dienstnehmer € 434,88. Lohnsteuer € 186,40. Das Nettogehalt wird per Bank überwiesen."
  },
  {
    "id": "gehalt",
    "i": 1,
    "text": "Ende des Monats rechnet die Innquell Möbelmanufaktur GmbH das Gehalt von Herrn K. ab. Berechnen Sie das Nettogehalt. Buchen Sie die Gehaltsabrechnung und die Überweisung an Herrn K.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Bruttogehalt € 2.800,00. Sozialversicherung Dienstnehmer € 507,36. Lohnsteuer € 268,15. Das Nettogehalt wird per Bank überwiesen."
  },
  {
    "id": "gehalt",
    "i": 2,
    "text": "Frau M. bekommt bei der Ohmreich Elektrofachhandel GmbH ihr Monatsgehalt. Berechnen Sie den Auszahlungsbetrag. Verbuchen Sie die Abrechnung und die Überweisung an Frau M.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Bruttogehalt € 2.400,00. Sozialversicherung Dienstnehmer € 434,88. Lohnsteuer € 186,40. Das Nettogehalt wird per Bank überwiesen."
  },
  {
    "id": "dg-anteil",
    "i": 0,
    "text": "Für die Angestellten der Tauernlogistik Spedition GmbH zahlt auch der Betrieb selbst Beiträge zur Sozialversicherung. Buchen Sie diese Beiträge.",
    "wir": "Tauernlogistik Spedition GmbH, Salzburg",
    "fall": "Dienstgeberanteil zur Sozialversicherung der Angestellten: € 612,40."
  },
  {
    "id": "dg-anteil",
    "i": 1,
    "text": "Die Tischlerei Ahorn e.U. muss für ihre Arbeiter zusätzlich zum Lohn Sozialversicherungsbeiträge tragen. Buchen Sie diese Beiträge des Betriebs.",
    "wir": "Tischlerei Ahorn e.U., St. Pölten",
    "fall": "Dienstgeberanteil zur Sozialversicherung der Arbeiter: € 488,70."
  },
  {
    "id": "dg-anteil",
    "i": 2,
    "text": "Die Tauernlogistik Spedition GmbH erhält die Abrechnung ihrer eigenen Sozialversicherungsbeiträge für die Angestellten. Verbuchen Sie den Vorgang.",
    "wir": "Tauernlogistik Spedition GmbH, Salzburg",
    "fall": "Dienstgeberanteil zur Sozialversicherung der Angestellten: € 612,40."
  },
  {
    "id": "zahlung-lieferant",
    "i": 0,
    "text": "Die Ohmreich Elektrofachhandel GmbH überweist den vollen Betrag einer Rechnung für früher gekaufte Ladekabel. Buchen Sie den Vorgang laut Kontoauszug.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Kontoauszug: Überweisung an die Nadelstrom Elektronik Großhandel GmbH € 661,20. Kein Skonto.",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "zahlung-lieferant",
    "i": 1,
    "text": "Gipfelgriff Sport e.U. überweist den vollen Betrag einer Rechnung für früher gekaufte Sportartikel. Buchen Sie den Vorgang laut Kontoauszug.",
    "wir": "Gipfelgriff Sport e.U., Innsbruck",
    "fall": "Kontoauszug: Überweisung an die Alpenkamm Sportgroßhandel GmbH € 984,00. Kein Skonto.",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "zahlung-lieferant",
    "i": 2,
    "text": "Die Ohmreich Elektrofachhandel GmbH begleicht die gesamte Rechnung für die früher gekauften Ladekabel per Überweisung. Verbuchen Sie den Kontoauszug.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Kontoauszug: Überweisung an die Nadelstrom Elektronik Großhandel GmbH € 661,20. Kein Skonto.",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "zahlung-kunde",
    "i": 0,
    "text": "Bergland Wohnen GmbH überweist der Innquell Möbelmanufaktur GmbH den vollen Betrag für einen Esstisch mit Stühlen. Buchen Sie den Vorgang laut Kontoauszug.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Kontoauszug: Zahlungseingang von der Bergland Wohnen GmbH € 1.764,00. Kein Skonto.",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "zahlung-kunde",
    "i": 1,
    "text": "Seeblick Freizeit GmbH überweist an Speichenwerk Fahrradhandel e.U. den vollen Betrag für gekaufte Fahrräder und Helme. Buchen Sie den Vorgang laut Kontoauszug.",
    "wir": "Speichenwerk Fahrradhandel e.U., Graz",
    "fall": "Kontoauszug: Zahlungseingang von der Seeblick Freizeit GmbH € 2.466,00. Kein Skonto.",
    "partner": "Seeblick Freizeit GmbH",
    "partnerKonto": "20020"
  },
  {
    "id": "zahlung-kunde",
    "i": 2,
    "text": "Auf dem Bankkonto der Innquell Möbelmanufaktur GmbH geht der vollständige Betrag für die Möbel von Bergland Wohnen GmbH ein. Verbuchen Sie den Kontoauszug.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Kontoauszug: Zahlungseingang von der Bergland Wohnen GmbH € 1.764,00. Kein Skonto.",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "mahnung-kunde",
    "i": 0,
    "text": "Bergland Wohnen GmbH hat noch nicht für ihre Möbel bezahlt. Die Innquell Möbelmanufaktur GmbH schickt eine Mahnung und stellt dafür € 12,00 in Rechnung. Buchen Sie diesen Vorgang.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Mahnung an die Bergland Wohnen GmbH: € 12,00. Der Betrag ersetzt nur die Kosten der Mahnung; es fällt keine Umsatzsteuer an.",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "mahnung-kunde",
    "i": 1,
    "text": "Seeblick Freizeit GmbH bezahlt die gekauften Fahrräder zu spät. Speichenwerk Fahrradhandel e.U. verschickt eine Mahnung und verlangt dafür € 15,00. Buchen Sie diesen Vorgang.",
    "wir": "Speichenwerk Fahrradhandel e.U., Graz",
    "fall": "Mahnung an die Seeblick Freizeit GmbH: € 15,00. Der Betrag ersetzt nur die Kosten der Mahnung; es fällt keine Umsatzsteuer an.",
    "partner": "Seeblick Freizeit GmbH",
    "partnerKonto": "20020"
  },
  {
    "id": "mahnung-kunde",
    "i": 2,
    "text": "Weil Bergland Wohnen GmbH die Zahlungsfrist versäumt, schickt die Innquell Möbelmanufaktur GmbH eine Mahnung und verlangt € 12,00. Verbuchen Sie den Vorgang.",
    "wir": "Innquell Möbelmanufaktur GmbH, Innsbruck",
    "fall": "Mahnung an die Bergland Wohnen GmbH: € 12,00. Der Betrag ersetzt nur die Kosten der Mahnung; es fällt keine Umsatzsteuer an.",
    "partner": "Bergland Wohnen GmbH",
    "partnerKonto": "20010"
  },
  {
    "id": "mahnung-lieferant",
    "i": 0,
    "text": "Die Ohmreich Elektrofachhandel GmbH hat eine Rechnung des Großhändlers zu spät bezahlt. Nun schickt der Großhändler eine Mahnung und verlangt dafür € 18,00. Buchen Sie diesen Vorgang.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Mahnung der Nadelstrom Elektronik Großhandel GmbH: € 18,00. Es fällt keine Umsatzsteuer an.",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  },
  {
    "id": "mahnung-lieferant",
    "i": 1,
    "text": "Gipfelgriff Sport e.U. hat eine Rechnung zu spät bezahlt. Der Großhändler schickt eine Mahnung und verlangt dafür € 20,00 sowie Verzugszinsen. Buchen Sie diesen Vorgang.",
    "wir": "Gipfelgriff Sport e.U., Innsbruck",
    "fall": "Mahnung der Alpenkamm Sportgroßhandel GmbH: € 20,00 und Verzugszinsen € 14,50. Es fällt keine Umsatzsteuer an.",
    "partner": "Alpenkamm Sportgroßhandel GmbH",
    "partnerKonto": "33040"
  },
  {
    "id": "mahnung-lieferant",
    "i": 2,
    "text": "Wegen einer verspäteten Zahlung erhält die Ohmreich Elektrofachhandel GmbH eine Mahnung des Großhändlers über € 18,00. Verbuchen Sie den Vorgang.",
    "wir": "Ohmreich Elektrofachhandel GmbH, Wien",
    "fall": "Mahnung der Nadelstrom Elektronik Großhandel GmbH: € 18,00. Es fällt keine Umsatzsteuer an.",
    "partner": "Nadelstrom Elektronik Großhandel GmbH",
    "partnerKonto": "33030"
  }
].forEach(function (u) {
    const a = aufgabe(u.id), f = a.fassungen[u.i];
    f.text = u.text; f.wir = u.wir;
    if (u.fall) f.fall = u.fall;
    if (u.positionen) f.beleg.positionen = u.positionen;
    if (u.partner) { f.partner = u.partner; f.partnerKonto = u.partnerKonto; }
  });
  AUFGABEN.forEach(function (a) {
    const original = a.loesung;
    a.loesung = function (f) {
      const daten = f.partnerKonto ? f : a.fassungen.find(function (x) { return x.beleg && x.beleg === f.beleg || x.fall && x.fall === f.fall; }) || f;
      const eingabe = Object.assign({}, f);
      if (f.beleg) eingabe.beleg = Object.assign({}, f.beleg, { konto: "Lieferantennummer" });
      return original(eingabe).map(function (z) {
        const ersetze = function (k) { return /^(200|330)\d\d$/.test(k) && daten.partnerKonto ? daten.partnerKonto : k; };
        return Z(ersetze(z.soll), ersetze(z.haben), z.betrag);
      });
    };
  });
  AUFGABEN.forEach(function (a) { a.fassungen.forEach(function (f) { if (f.beleg) delete f.beleg.konto; }); });

  return { KAPITEL: KAPITEL, KONTEN: KONTEN, AUFGABEN: AUFGABEN, VARIANTEN: VARIANTEN, summen: summen, euro: euro, rund: rund, aufgabe: aufgabe, punkte: punkte };
})();
