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
  "0200": "Unbebaute Grundstücke",
  "0400": "Maschinen",
  "0620": "Büromaschinen, EDV-Anlagen",
  "0630": "Pkw und Kombis",
  "0640": "Lkw",
  "0660": "Betriebs- und Geschäftsausstattung",
  "1340": "Vorrat Verpackungsmaterial",
  "1360": "Vorrat Heizöl",
  "1364": "Vorrat feste Brennstoffe",
  "1370": "Vorrat Reinigungsmaterial",
  "1390": "Vorrat Büromaterial",
  "20010": "Kammfeder Fitness e.U.",
  "20020": "Atemweide Yoga & Pilates e.U.",
  "20030": "Innquell Möbelmanufaktur GmbH",
  "2500": "Vorsteuer",
  "2700": "Kassa",
  "2800": "Bank (Guthaben bei Kreditinstituten)",
  "2870": "Barverkehr mit Banken",
  "2880": "Forderungen Kreditkartenunternehmen",
  "2885": "Forderungen Debitkarten",
  "3180": "Verbindlichkeiten Kreditkartenunternehmen",
  "3190": "Verbindlichkeiten Debitkarten",
  "33010": "Nadelstrom Elektronik Großhandel GmbH",
  "33020": "Schallkern Audio GmbH",
  "33030": "Tauernlogistik Spedition GmbH",
  "33040": "Wachaustern Transport AG",
  "33050": "Kammerstapel Großhandel GmbH",
  "33070": "Pultmacher Bürobedarf GmbH",
  "33080": "Murbogen Frachtlogistik GmbH",
  "33090": "Kieselfahrt Transporte e.U.",
  "3500": "Umsatzsteuer",
  "3520": "USt-Zahllast",
  "4000": "Handelswarenerlöse 20 %",
  "4400": "Erlösberichtigungen 20 %",
  "4410": "Kundenskonti 20 %",
  "4890": "Mahnspesenvergütungen",
  "4900": "Eigenverbrauch 20 %",
  "5000": "Handelswareneinsatz 20 %",
  "5001": "Handelswareneinsatz 10 %",
  "5340": "Verpackungsmaterialverbrauch",
  "5450": "Reinigungsmaterialverbrauch",
  "5880": "Lieferantenskonti auf Wareneinkauf (Materialaufwand) 20 %",
  "7010": "Abschreibungen von Sachanlagen (Absetzung für Abnutzung, AfA)",
  "7060": "Abschreibungen geringwertiger Wirtschaftsgüter",
  "7100": "Grundsteuer",
  "7180": "Gebühren",
  "7240": "Heizölverbrauch",
  "7280": "Heizmaterialverbrauch (feste Brennstoffe)",
  "7300": "Ausgangsfrachten 20 % (Transporte durch Dritte)",
  "7310": "Paketgebühren 20 %",
  "7311": "Paketgebühren 0 %",
  "7320": "Pkw- und Kombi-Betriebsaufwand",
  "7330": "Lkw-Betriebsaufwand",
  "7600": "Büromaterial (Büroaufwand, Bürobedarf)",
  "7780": "Kammerumlage",
  "7790": "Spesen des Geldverkehrs",
  "7792": "Provisionen, Gebühren Kredit- und Debitkarten",
  "8050": "Zinsenerträge aus Bankguthaben",
  "8055": "Verzugszinsenerträge",
  "8310": "Zinsenaufwand für Bankkredite",
  "8320": "Verzugszinsenaufwand",
  "8321": "Mahnspesenaufwand",
  "9600": "Privat"
};
  const AUFGABEN = [];
  function rund(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function euro(n) { return n.toLocaleString("de-AT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function EUR(n) { return "€ " + euro(n); }
  function Z(soll, haben, betrag) { return { soll: soll, haben: haben, betrag: rund(betrag) }; }
  function K(n) { return n + " " + KONTEN[n]; }
  function summen(beleg) {
    let liste = 0;
    beleg.positionen.forEach(function (p) { liste = rund(liste + rund(p.menge * p.ep)); });
    const rabatt = beleg.rabatt ? rund(liste * beleg.rabatt / 100) : 0;
    const netto = rund(liste - rabatt);
    const ust = rund(netto * beleg.ust / 100);
    return { liste: liste, rabatt: rabatt, netto: netto, ust: ust, brutto: rund(netto + ust) };
  }
  const BETRIEBE = [
    { name: "Ohmreich Elektrofachhandel GmbH", ort: "Wien", adr: "Wagramer Straße 188, 1220 Wien", branche: "Elektronikhandel" },
    { name: "Gipfelgriff Sport e.U.", ort: "Wien", adr: "Hernalser Hauptstraße 97, 1170 Wien", branche: "Sporthandel" },
    { name: "Wohnwelt Lärchenhof GmbH", ort: "Linz", adr: "4020 Linz", branche: "Wohn- und Geschenkhandel" }
  ];
  const ADRESSEN = {
    "33010": "Gewerbepark Süd 7, 2351 Wiener Neudorf",
    "33020": "Wienerbergstraße 49, 1120 Wien",
    "33030": "Ostbahnstraße 14, 2320 Schwechat",
    "33040": "Hafenstraße 22, 3500 Krems an der Donau",
    "33050": "Großmarktstraße 6, 1230 Wien",
    "33070": "Mariahilfer Straße 190, 1150 Wien",
    "20010": "Meidlinger Hauptstraße 40, 1120 Wien",
    "20020": "Neubaugasse 33, 1070 Wien",
    "20030": "Innstraße 27, 4910 Ried im Innkreis"
  };
  function adr(n) { return KONTEN[n] + (ADRESSEN[n] ? ", " + ADRESSEN[n] : ""); }
  const L = ["33010", "33020", "33050"];
  const F = ["33030", "33040", "33080"];
  const C = ["20010", "20020", "20030"];
  const ARTIKEL = [
    [["USB-C-Ladekabel 1 m", 10], ["Funkmaus", 20]],
    [["Kopfhörer", 25], ["Bluetooth-Lautsprecher", 30]],
    [["Trinkflasche 1 l", 18], ["Tischleuchte", 75]]
  ];
  let nr = 100;

  function basis(v, text) {
    const b = BETRIEBE[v];
    return { branche: b.branche, wir: b.name + ", " + b.ort, text: text, beleg: null, fall: null, zeilen: [], rechnungen: [], zusatzOptionen: [] };
  }
  function erklaere(zeilen) {
    return zeilen.map(function (z) { return K(z.soll) + " an " + K(z.haben); }).join("; ") + ".";
  }
  function person(n) {
    return (n.startsWith("33") ? "Lieferant" : "Kunde") + " (" + n + "): " + KONTEN[n];
  }
  function beleg(f, v, opt) {
    const b = BETRIEBE[v];
    const wir = b.name + ", " + b.adr;
    const verkauf = !!opt.verkauf;
    const bar = opt.zahlung === "bar";
    const karte = opt.zahlung === "karte";
    const partner = opt.partner;
    const fremd = partner ? adr(partner) : opt.fremd;
    f.beleg = {
      typ: bar ? "Kassabeleg" : karte ? "Kartenbeleg" : verkauf ? "Ausgangsrechnung" : "Eingangsrechnung",
      titel: bar ? "Kassabeleg" : karte ? "Kartenbeleg" : "Rechnung",
      nr: (bar ? "K-" : verkauf ? "AR-" : "ER-") + "2027-" + (++nr),
      datum: String(3 + v * 7 + (nr % 5)).padStart(2, "0") + "." + String(3 + v).padStart(2, "0") + ".2027",
      von: verkauf ? wir : fremd,
      an: verkauf ? (partner ? adr(partner) : karte ? "Kartenzahlung" : "Barverkauf") : wir,
      richtung: verkauf ? "verkauf" : "einkauf",
      positionen: opt.positionen.map(function (p) { return { menge: p[0], bez: p[1], ep: p[2] }; }),
      ust: opt.ust == null ? 20 : opt.ust,
      hinweis: bar ? "Bar bezahlt." : karte ? "Mit Kreditkarte bezahlt." : "Zahlbar innerhalb von 14 Tagen ohne Abzug."
    };
    if (opt.rabatt) f.beleg.rabatt = opt.rabatt;
    if (partner) f.beleg.konto = partner;
    const s = summen(f.beleg);
    const gegen = bar ? "2700" : karte ? "2880" : partner;
    f.zeilen = verkauf
      ? [Z(gegen, opt.konto, s.netto), Z(gegen, "3500", s.ust)]
      : [Z(opt.konto, gegen, s.netto), Z("2500", gegen, s.ust)];
    if (!bar && !karte) {
      const teil = Math.floor(s.brutto / 4);
      f.zusatzOptionen.push({
        frage: verkauf
          ? "Angenommen, der Kunde zahlt zunächst " + EUR(teil) + ". Berechnen Sie, wie viel von dieser Rechnung noch offen ist."
          : "Angenommen, der Betrieb zahlt zunächst " + EUR(teil) + ". Berechnen Sie, wie viel von dieser Rechnung noch offen ist.",
        label: "Noch offener Betrag", betrag: rund(s.brutto - teil)
      });
    } else if (bar) {
      const gegeben = Math.ceil((s.brutto + 10) / 50) * 50;
      f.zusatzOptionen.push({
        frage: (verkauf ? "Die Kundin gibt " : "Beim Bezahlen geben Sie ") + EUR(gegeben) + " in bar. Berechnen Sie das Wechselgeld.",
        label: "Wechselgeld", betrag: rund(gegeben - s.brutto)
      });
    } else {
      const teil = Math.floor(s.brutto / 4);
      f.zusatzOptionen.push({
        frage: "Angenommen, das Kartenunternehmen zahlt zunächst " + EUR(teil) + ". Berechnen Sie den verbleibenden Betrag ohne Gebühren.",
        label: "Verbleibender Betrag", betrag: rund(s.brutto - teil)
      });
    }
    return f;
  }

  function einkaufOption(v, stufe, extra) {
    const a = ARTIKEL[v];
    const pos = [[4, a[0][0], a[0][1]]];
    if (stufe !== "leicht") pos.push([3, a[1][0], a[1][1]]);
    return Object.assign({ partner: L[v], konto: "5000", positionen: pos, rabatt: stufe === "schwer" ? [10, 15, 20][v] : 0 }, extra || {});
  }
  function kaufText(v, stufe, satz) {
    return BETRIEBE[v].name + " " + satz + " " + (stufe === "schwer" ? "Berücksichtigen Sie den Rabatt auf der Rechnung. " : "") + "Buchen Sie die Eingangsrechnung.";
  }

  function add(base, kapitel, bauen) {
    ["leicht", "mittel", "schwer"].forEach(function (stufe) {
      const id = stufe === "mittel" ? base : base + "-" + stufe;
      const fs = [0, 1, 2].map(function (v) {
        const f = bauen(v, stufe);
        if (!f.hinweis) f.hinweis = "Buchung: " + erklaere(f.zeilen);
        f.basis = base;
        return f;
      });
      const um = JSON.parse(JSON.stringify(fs[0]));
      if (base !== "gwg") {
        um.text = "Sehen Sie sich die folgenden Angaben an. " + um.text
          .replace("Buchen Sie die Eingangsrechnung.", "Erfassen Sie die Eingangsrechnung in der Buchhaltung.")
          .replace("Buchen Sie den Kassabeleg.", "Erfassen Sie den Kassabeleg in der Buchhaltung.")
          .replace("Buchen Sie die Ausgangsrechnung.", "Erfassen Sie die Ausgangsrechnung in der Buchhaltung.");
      }
      fs.push(um);
      AUFGABEN.push({
        id: id, basis: base, kapitel: kapitel, stufe: stufe, fassungen: fs,
        hinweisLoesung: fs[0].hinweis,
        loesung: function (f) { return f.zeilen || []; }
      });
    });
  }
  add("beleg-bar", "beleg", function (v, st) {
    const liefer = ["33050", "33070", "33010"][v];
    const items = [
      [["Allzweckreiniger 1 l", 4], ["Spülmittel 1 l", 3]],
      [["Kopierpapier A4, 500 Blatt", 6], ["Kugelschreiber, 10 Stück", 8]],
      [["Sanitärreiniger 1 l", 12], ["Flüssigseife 1 l", 10]]
    ][v];
    const konto = v === 1 ? "7600" : "5450";
    const pos = [[5, items[0][0], items[0][1]]];
    if (st !== "leicht") pos.push([4, items[1][0], items[1][1]]);
    const f = basis(v, BETRIEBE[v].name + " kauft die angeführten Dinge für den eigenen Gebrauch und bezahlt bar. " +
      (st === "schwer" ? "Berücksichtigen Sie den Rabatt auf dem Kassabeleg. " : "") + "Buchen Sie den Kassabeleg.");
    beleg(f, v, { partner: null, fremd: adr(liefer), konto: konto, positionen: pos, zahlung: "bar", rabatt: st === "schwer" ? 10 : 0 });
    f.hinweis = "Was der Betrieb selbst verbraucht, wird sofort als Aufwand gebucht: " + K(konto) + " und " + K("2500") + " an " + K("2700") + ".";
    return f;
  });

  add("beleg-ziel", "beleg", function (v, st) {
    const liefer = ["33050", "33070", "33020"][v];
    const items = [
      [["Versandkarton 30 × 20 × 15 cm", 2], ["Klebebandrolle 50 mm", 3]],
      [["Luftpolsterfolie 10 m", 8], ["Füllpapier 5 kg", 12]],
      [["Giftband, satin, 25 m", 11], ["Geschenkpapier, Rolle", 7]]
    ][v];
    if (v === 2) items[0][0] = "Geschenkband, Satin, 25 m";
    const pos = [[10, items[0][0], items[0][1]]];
    if (st !== "leicht") pos.push([5, items[1][0], items[1][1]]);
    const f = basis(v, kaufText(v, st, "verwendet die angeführten Dinge im eigenen Betrieb. Der Betrieb bestellt neues Material und darf die Rechnung später bezahlen."));
    beleg(f, v, { partner: liefer, konto: "5340", positionen: pos, rabatt: st === "schwer" ? 10 : 0 });
    f.hinweis = "Material für den eigenen Betrieb wird beim Einkauf sofort als Aufwand gebucht: " + K("5340") + " und " + K("2500") + " an das Lieferantenkonto.";
    return f;
  });

  add("beleg-versand", "beleg", function (v, st) {
    const pos = [[1, ["Transport einer Palette zum Kunden", "Transport von zwei Kartons zum Kunden", "Transport von drei Kisten zum Kunden"][v], [80, 120, 260][v]]];
    if (st !== "leicht") pos.push([1, ["Hebebühnenservice", "Zustellung am Vormittag", "Abholung auf Abruf"][v], [20, 30, 50][v]]);
    const f = basis(v, kaufText(v, st, "lässt verkaufte Ware durch einen Spediteur zum Kunden bringen. Der Spediteur stellt seine Leistung in Rechnung und gewährt 14 Tage Zahlungsziel."));
    return beleg(f, v, { partner: F[v], konto: "7300", positionen: pos, rabatt: st === "schwer" ? 10 : 0 });
  });

  add("einkauf-20", "einkauf", function (v, st) {
    const f = basis(v, kaufText(v, st, "kauft die angeführten Artikel für den Verkauf im Geschäft ein. Die Rechnung wird später bezahlt."));
    return beleg(f, v, einkaufOption(v, st));
  });

  add("einkauf-10", "einkauf", function (v, st) {
    const partner = ["33050", "33070", null][v];
    const items = [
      [["Bergkäse 250 g", 5], ["Apfelstrudel 400 g", 3]],
      [["Sachbuch", 14], ["Roman", 10]],
      [["Apfelsaft 1 l", 3], ["Haferkekse 300 g", 8]]
    ][v];
    const pos = [[10, items[0][0], items[0][1]]];
    if (st !== "leicht") pos.push([6, items[1][0], items[1][1]]);
    const zahlung = v === 2 ? "bar" : "ziel";
    let f;
    if (v === 2) {
      f = basis(v, BETRIEBE[v].name + " kauft die angeführten Artikel für den Verkauf im Geschäft ein und bezahlt bar. " +
        (st === "schwer" ? "Berücksichtigen Sie den Rabatt auf dem Kassabeleg. " : "") + "Buchen Sie den Kassabeleg.");
    } else {
      f = basis(v, kaufText(v, st, "kauft die angeführten Artikel für den Verkauf im Geschäft ein. Die Rechnung wird später bezahlt."));
    }
    beleg(f, v, { partner: partner, fremd: "Feinkost Traunbrücke GmbH, 4020 Linz", konto: "5001", positionen: pos, ust: 10, zahlung: zahlung, rabatt: st === "schwer" ? 10 : 0 });
    f.hinweis = "Bei 10 % Umsatzsteuer wird der Einkauf auf " + K("5001") + " gebucht, die Steuer auf " + K("2500") + ".";
    return f;
  });

  add("einkauf-bezug", "einkauf", function (v, st) {
    const pos = [[1, "Transport der eingekauften Ware in das Lager des Betriebs", [100, 160, 350][v]]];
    if (st !== "leicht") pos.push([1, "Transportversicherung für diese Lieferung", [20, 40, 70][v]]);
    const f = basis(v, kaufText(v, st, "lässt eingekaufte Artikel, die im Geschäft verkauft werden, in das eigene Lager bringen. Der Betrieb trägt diese Transportkosten und bezahlt den Spediteur später."));
    return beleg(f, v, { partner: ["33040", "33030", "33090"][v], konto: "5000", positionen: pos, rabatt: st === "schwer" ? 10 : 0 });
  });

  function verkaufOption(v, st, extra) {
    return einkaufOption(v, st, Object.assign({ verkauf: true, konto: "4000", partner: C[v] }, extra || {}));
  }
  add("verkauf-bar", "verkauf", function (v, st) {
    const f = basis(v, BETRIEBE[v].name + " verkauft die angeführten Artikel im Geschäft. Die Kundin bezahlt bar. " +
      (st === "schwer" ? "Berücksichtigen Sie den Rabatt auf dem Kassabeleg. " : "") + "Buchen Sie den Kassabeleg.");
    return beleg(f, v, verkaufOption(v, st, { partner: null, zahlung: "bar" }));
  });
  add("verkauf-ziel", "verkauf", function (v, st) {
    const f = basis(v, BETRIEBE[v].name + " verkauft die angeführten Artikel. Der Kunde bezahlt erst in 14 Tagen. " +
      (st === "schwer" ? "Berücksichtigen Sie den Rabatt auf der Rechnung. " : "") + "Buchen Sie die Ausgangsrechnung.");
    return beleg(f, v, verkaufOption(v, st));
  });
  add("verkauf-karte", "verkauf", function (v, st) {
    const f = basis(v, BETRIEBE[v].name + " verkauft die angeführten Artikel. Die Kundin bezahlt mit Kreditkarte. Gebühren werden gesondert abgerechnet. " +
      (st === "schwer" ? "Berücksichtigen Sie den Rabatt auf dem Kartenbeleg. " : "") + "Buchen Sie den Kartenbeleg.");
    return beleg(f, v, verkaufOption(v, st, { partner: null, zahlung: "karte" }));
  });

  add("rabatt-sofort", "rabatt", function (v, st) {
    const verkauf = st === "mittel" || st === "schwer";
    const o = verkauf ? verkaufOption(v, st) : einkaufOption(v, st);
    o.rabatt = st === "leicht" ? [5, 10, 15][v] : st === "mittel" ? [10, 15, 20][v] : [12, 15, 20][v];
    const f = basis(v, BETRIEBE[v].name + (verkauf
      ? " verkauft die angeführten Artikel mit einem sofortigen Rabatt. Der Kunde bezahlt später. Buchen Sie die Ausgangsrechnung."
      : " kauft die angeführten Artikel für den Verkauf im Geschäft mit einem sofortigen Rabatt. Der Betrieb bezahlt später. Buchen Sie die Eingangsrechnung."));
    beleg(f, v, o);
    f.hinweis = "Der Sofortrabatt wird sofort abgezogen. Gebucht werden der Nettobetrag nach Rabatt und die Steuer davon: " + erklaere(f.zeilen);
    return f;
  });

  function skonto(v, st, kunde) {
    const p = kunde ? C[v] : L[v];
    const netto = [1200, 1800, 3200][v] + (kunde ? 200 : 0);
    const satz = [3, 2, 3][v];
    const brutto = rund(netto * 1.2);
    const sn = rund(netto * satz / 100);
    const su = rund(sn * .2);
    let f;
    if (st === "leicht") {
      f = basis(v, BETRIEBE[v].name + (kunde
        ? " gewährt einem Kunden nachträglich einen Rabatt. Die Ware bleibt beim Kunden."
        : " erhält nachträglich einen Rabatt für eingekaufte Artikel, die im Geschäft verkauft werden. Die Ware bleibt im Betrieb.") + " Buchen Sie die Gutschrift.");
      f.fall = person(p) + ". Gutschrift: " + EUR(sn) + " netto + 20 % USt " + EUR(su) + " = " + EUR(sn + su) + " brutto.";
      f.zeilen = kunde ? [Z("4400", p, sn), Z("3500", p, su)] : [Z(p, "5000", sn), Z(p, "2500", su)];
      f.zusatzOptionen = [
        { frage: "Berechnen Sie, wie viel die Gutschrift bei einer doppelt so großen Menge brutto betragen würde.", label: "Doppelte Gutschrift", betrag: rund(2 * (sn + su)) }
      ];
    } else {
      const teilweise = st === "schwer";
      const skBasis = teilweise ? netto / 2 : netto;
      const n2 = rund(skBasis * satz / 100), u2 = rund(n2 * .2);
      const zahl = rund(brutto - n2 - u2);
      f = basis(v, BETRIEBE[v].name + (kunde
        ? " erhält die vollständige Zahlung einer Rechnung per Bank."
        : " bezahlt eine Rechnung für Artikel, die im Geschäft verkauft werden, vollständig per Bank.") + " Buchen Sie die Zahlung.");
      f.fall = person(p) + ". Rechnung: " + EUR(netto) + " netto + 20 % USt. " +
        (teilweise ? "Laut Vereinbarung gibt es " + satz + " % Skonto nur auf die Hälfte dieser Rechnung. Für die andere Hälfte gibt es keinen Skonto. "
          : "Bei Zahlung innerhalb der Frist gibt es " + satz + " % Skonto auf die ganze Rechnung. ") +
        "Die gesamte Rechnung wird innerhalb der Skontofrist per Bank ausgeglichen.";
      f.zeilen = kunde
        ? [Z("2800", p, zahl), Z("4410", p, n2), Z("3500", p, u2)]
        : [Z(p, "2800", zahl), Z(p, "5880", n2), Z(p, "2500", u2)];
      f.zusatzOptionen = [
        { frage: "Berechnen Sie den Bruttobetrag der ursprünglichen Rechnung vor Skonto.", label: "Ursprünglicher Rechnungsbetrag", betrag: brutto }
      ];
    }
    f.hinweis = "Beim Nachlass wird auch die Steuer berichtigt: " + erklaere(f.zeilen);
    return f;
  }
  // Zwei Buchungszeilen bei leichter Stufe, drei bei mittlerer und schwerer Stufe:
  // Schwere Skontoaufgaben bleiben eigenständig; die Auswahl berücksichtigt die tatsächlichen Punkte.
  add("skonto-lieferant", "rabatt", function (v, st) { return skonto(v, st, false); });
  add("skonto-kunde", "rabatt", function (v, st) { return skonto(v, st, true); });
  add("gwg", "anlagen", function (v, st) {
    const f = basis(v, "Buchen Sie die Eingangsrechnung. GWGs sind sofort voll abzuschreiben.");
    const partner = v === 2 ? "33010" : "33070";
    let pos, rabatt = 0;
    if (v < 2) {
      if (st === "leicht") pos = [[1, "Monitor 24 Zoll", [378, 420][v]]];
      else if (st === "mittel") pos = [[2, "Monitor 24 Zoll", [189, 210][v]]];
      else { pos = [[2, "Monitor 24 Zoll", [236.25, 262.50][v]]]; rabatt = 20; }
    } else {
      if (st === "leicht") pos = [[1, "Monitor 27 Zoll", 315]];
      else if (st === "mittel") pos = [[3, "Monitor 27 Zoll", 315]];
      else { pos = [[3, "Monitor 27 Zoll", 350]]; rabatt = 10; }
    }
    beleg(f, v, { partner: partner, konto: "7060", positionen: pos, rabatt: rabatt });
    const kaeufer = [
      { satz: "Die Kanzlei Leitner", name: "Kanzlei Leitner", ort: "Graz", adr: "Herrengasse 14, 8010 Graz", branche: "Rechtsberatung" },
      { satz: "Die Pension Alpenblick e.U.", name: "Pension Alpenblick e.U.", ort: "Salzburg", adr: "5020 Salzburg", branche: "Beherbergung" },
      { satz: "Die Bäckerei Donaukorn GmbH", name: "Bäckerei Donaukorn GmbH", ort: "Linz", adr: "4020 Linz", branche: "Bäckerei" }
    ][v];
    const anzahl = pos[0][0];
    const monito = anzahl === 1 ? "einen Monitor" : (anzahl === 2 ? "zwei" : "drei") + " Monitore";
    f.wir = kaeufer.name + ", " + kaeufer.ort;
    f.branche = kaeufer.branche;
    f.beleg.an = kaeufer.name + ", " + kaeufer.adr;
    f.text = kaeufer.satz + " kauft " + monito + " für das eigene Büro." + String.fromCharCode(10) + f.text;
    f.zusatzOptionen = [];
    f.hinweis = "Liegt der Nettobetrag bei höchstens € 1.000,00, ist es ein geringwertiges Wirtschaftsgut. Es wird sofort als Aufwand gebucht: 7060 Abschreibungen geringwertiger Wirtschaftsgüter und 2500 Vorsteuer an das Lieferantenkonto.";
    return f;
  });

  add("anlage", "anlagen", function (v, st) {
    const partner = ["33070", "33050", "33020"][v];
    const items = [
      [["Aktenschrank aus Holz", 1400], ["Empfangstheke", 1600]],
      [["Verkaufsregal aus Metall", 1800], ["Verkaufstisch", 1200]],
      [["Präsentationsschrank", 2800], ["Lagerregal", 2400]]
    ][v];
    const pos = [[1, items[0][0], items[0][1]]];
    if (st !== "leicht") pos.push([1, items[1][0], items[1][1]]);
    const f = basis(v, kaufText(v, st, "kauft neue Möbel für die eigenen Geschäftsräume. Die Möbel werden viele Jahre verwendet. Die Rechnung wird später bezahlt."));
    beleg(f, v, { partner: partner, konto: "0660", positionen: pos, rabatt: st === "schwer" ? 10 : 0 });
    f.hinweis = "Ein Wirtschaftsgut, das länger als ein Jahr verwendet wird und mehr als € 1.000,00 netto kostet, wird aktiviert: " + K("0660") + " und " + K("2500") + " an das Lieferantenkonto.";
    return f;
  });

  add("abschreibung", "anlagen", function (v, st) {
    const werte = [[2400, 3600], [3000, 4800], [6000, 8400]][v];
    const jahre = [4, 6];
    const konten = ["0660", "0620"];
    const namen = [["Verkaufsregal", "Computer"], ["Empfangstheke", "Kopiergerät"], ["Lagerregal", "Server"]][v];
    const f = basis(v, BETRIEBE[v].name + " erstellt den Jahresabschluss am 31.12.2027. Buchen Sie die Abschreibungen für beide Wirtschaftsgüter.");
    const teile = [];
    for (let i = 0; i < 2; i++) {
      let betrag = werte[i] / jahre[i];
      if (st === "schwer" && i === 1) betrag /= 2;
      if (st === "leicht") teile.push(namen[i] + ": Abschreibung für dieses Jahr " + EUR(betrag) + ".");
      else teile.push(namen[i] + ": Anschaffungskosten " + EUR(werte[i]) + ", Nutzungsdauer " + jahre[i] + " Jahre, lineare Abschreibung. " +
        (st === "schwer" && i === 1 ? "Im Juli 2027 angeschafft; im ersten Jahr halbe Jahresabschreibung." : "Volle Jahresabschreibung."));
      f.zeilen.push(Z("7010", konten[i], betrag));
    }
    f.fall = teile.join(" ");
    f.zusatzOptionen = [{
      frage: "Berechnen Sie die Summe beider Abschreibungen.",
      label: "Summe der Abschreibungen", betrag: rund(f.zeilen[0].betrag + f.zeilen[1].betrag)
    }];
    return f;
  });

  /* Der Kontenplan des Buchungstrainers enthält keine Konten der Personalverrechnung.
     In diesem Kapitel werden daher nur Beträge berechnet. */
  function gehalt(v, st, anzahl, abw) {
    const f = basis(v, "");
    const personen = ["A.", "B.", "C.", "D.", "E.", "F."];
    const teile = [];
    let nettoSumme = 0;
    for (let i = 0; i < anzahl; i++) {
      const brutto = [2400, 2800, 3600][v] + i * 200 + abw;
      const sv = rund(brutto * .18);
      const lst = [180, 240, 410][v] + i * 30;
      const dg = rund(brutto * .2);
      const name = "Frau " + personen[(i + abw / 300 + v * 2) % personen.length];
      let fall = name + ": Bruttogehalt " + EUR(brutto) + ". ";
      fall += st === "schwer" ? "Sozialversicherung Dienstnehmer 18 % des Bruttogehalts. " : "Sozialversicherung Dienstnehmer " + EUR(sv) + ". ";
      fall += "Lohnsteuer " + EUR(lst) + ".";
      if (st === "leicht") {
        fall += " " + name + " erhält 14 gleiche Monatsgehälter im Jahr; dieses Bruttogehalt gilt vereinfacht auch für das 13. und 14. Gehalt.";
        f.rechnungen.push({ frage: "Berechnen Sie das Nettogehalt von " + name + ".", label: "Nettogehalt " + name, betrag: rund(brutto - sv - lst) });
        f.rechnungen.push({ frage: "Berechnen Sie die Summe der Abzüge von " + name + ".", label: "Abzüge " + name, betrag: rund(sv + lst) });
        f.rechnungen.push({ frage: "Berechnen Sie das Jahresbruttogehalt von " + name + ".", label: "Jahresbruttogehalt " + name, betrag: rund(brutto * 14) });
      } else if (st === "mittel") {
        fall += " Dienstgeberbeitrag " + EUR(dg) + ".";
        f.rechnungen.push({ frage: "Berechnen Sie die Summe der Abzüge von " + name + ".", label: "Abzüge " + name, betrag: rund(sv + lst) });
        f.rechnungen.push({ frage: "Berechnen Sie das Nettogehalt von " + name + ".", label: "Nettogehalt " + name, betrag: rund(brutto - sv - lst) });
        f.rechnungen.push({ frage: "Berechnen Sie die Personalkosten: Bruttogehalt von " + name + " plus Dienstgeberbeitrag.", label: "Personalkosten " + name, betrag: rund(brutto + dg) });
      } else {
        fall += " Dienstgeberbeitrag 20 % des Bruttogehalts.";
        f.rechnungen.push({ frage: "Berechnen Sie den Dienstnehmeranteil zur Sozialversicherung von " + name + ".", label: "Sozialversicherung " + name, betrag: sv });
        f.rechnungen.push({ frage: "Berechnen Sie das Nettogehalt von " + name + ".", label: "Nettogehalt " + name, betrag: rund(brutto - sv - lst) });
        f.rechnungen.push({ frage: "Berechnen Sie den Dienstgeberbeitrag für " + name + ".", label: "Dienstgeberbeitrag " + name, betrag: dg });
      }
      nettoSumme = rund(nettoSumme + brutto - sv - lst);
      teile.push(fall);
    }
    f.text = BETRIEBE[v].name + " rechnet die Gehälter ab. Berechnen Sie die folgenden Beträge. Verwenden Sie die angegebenen vereinfachten Werte.";
    f.fall = teile.join(" ");
    f.hinweis = "Das Nettogehalt ist das Bruttogehalt abzüglich Sozialversicherung und Lohnsteuer der Dienstnehmerin. Der Dienstgeberbeitrag ist eine zusätzliche Ausgabe des Betriebs.";
    f.zusatzOptionen = [{
      frage: "Berechnen Sie die Summe der Nettogehälter beider Mitarbeiterinnen.",
      label: "Summe der Nettogehälter", betrag: nettoSumme
    }];
    return f;
  }
  add("gehalt", "personal", function (v, st) { return gehalt(v, st, 2, 0); });
  add("gehalt-team", "personal", function (v, st) { return gehalt(v, st, 2, 600); });

  function summenFrage(f, frage) {
    f.zusatzOptionen = [{ frage: frage, label: "Summe", betrag: rund(f.zeilen.reduce(function (s, z) { return s + z.betrag; }, 0)) }];
    return f;
  }

  add("zahlung-lieferant", "zahlung", function (v, st) {
    const ps = [L[v], ["33070", "33050", "33020"][v]];
    const netto = [[300, 500], [440, 760], [900, 1250]][v];
    const f = basis(v, BETRIEBE[v].name + " bezahlt zwei offene Rechnungen per Bank. Buchen Sie beide Vorgänge laut Kontoauszug.");
    f.fall = ps.map(function (p, i) {
      const n = netto[i], br = rund(n * 1.2);
      let betrag = br, txt;
      if (st === "leicht") txt = "Überweisung " + EUR(br) + ". ";
      else if (st === "mittel") txt = "Die Rechnung über " + EUR(n) + " netto + 20 % USt wird per Bank vollständig bezahlt. ";
      else {
        const frueher = [100, 150, 200][v];
        betrag = rund(br - frueher);
        txt = "Rechnung " + EUR(n) + " netto + 20 % USt. Davon wurden bereits " + EUR(frueher) + " bezahlt. Nun wird der Rest per Bank überwiesen. ";
      }
      f.zeilen.push(Z(p, "2800", betrag));
      return (i + 1) + ". " + person(p) + ". " + txt + "Kein Skonto.";
    }).join(" ");
    return summenFrage(f, "Berechnen Sie die Summe der beiden jetzt gebuchten Überweisungen.");
  });

  add("zahlung-kunde", "zahlung", function (v, st) {
    const p = C[v];
    const werte = [[240, 360], [480, 600], [1320, 1560]][v];
    const f = basis(v, "Ein Kunde bezahlt bei " + BETRIEBE[v].name + " zwei offene Rechnungen. Buchen Sie beide Zahlungen.");
    f.fall = person(p) + ". " + werte.map(function (br, i) {
      let betrag = br, txt;
      if (i === 0) {
        if (st === "leicht") txt = EUR(br) + ": Zahlungseingang auf der Bank.";
        else if (st === "mittel") txt = "Die Rechnung lautet auf " + EUR(br / 1.2) + " netto + 20 % USt. Der ganze Betrag geht auf der Bank ein.";
        else {
          betrag = br - 120;
          txt = "Rechnung über " + EUR(br) + ". Bereits bezahlt: " + EUR(120) + ". Der Rest geht jetzt auf der Bank ein.";
        }
        f.zeilen.push(Z("2800", p, betrag));
      } else {
        f.zeilen.push(Z(st === "leicht" ? "2800" : "2700", p, betrag));
        txt = EUR(br) + (st === "leicht" ? ": Zahlungseingang auf der Bank." : ": Zahlung in bar.");
      }
      return (i + 1) + ". " + txt + " Kein Skonto.";
    }).join(" ");
    return summenFrage(f, "Berechnen Sie die Summe beider jetzt erhaltenen Zahlungen.");
  });

  add("zahlung-bar", "zahlung", function (v, st) {
    const betrag = [800, 1200, 2250][v];
    const bank = v === 2 ? "Praterbank AG" : "Saumland Bank AG";
    const f = basis(v, "");
    if (st !== "schwer") {
      const ein = st === "leicht" || v !== 1;
      f.text = BETRIEBE[v].name + (ein ? " bringt Bargeld zur " + bank + "." : " hebt Bargeld bei der " + bank + " ab.") + " Buchen Sie den Kassabeleg und den Kontoauszug getrennt.";
      f.fall = (ein ? "Bareinzahlung: " : "Barbehebung: ") + EUR(betrag) + ".";
      f.zeilen = ein ? [Z("2870", "2700", betrag), Z("2800", "2870", betrag)] : [Z("2700", "2870", betrag), Z("2870", "2800", betrag)];
      f.hinweis = "Für Bargeld zwischen Kassa und Bank wird das Zwischenkonto " + K("2870") + " verwendet: " + erklaere(f.zeilen);
      f.zusatzOptionen = [{ frage: "Vor diesem Vorgang waren " + EUR(betrag + 500) + " in der Kassa. Berechnen Sie den Kassabestand danach.", label: "Kassabestand danach", betrag: ein ? 500 : 2 * betrag + 500 }];
    } else {
      const zins = [48, 72, 128][v];
      const kest = rund(zins * .25);
      f.wir = ["Fahrradhandel Auer e.U., Graz", "Blumenladen Wieser e.U., Salzburg", "Spielwaren Huber e.U., Linz"][v];
      f.branche = ["Fahrradhandel", "Blumenhandel", "Spielwarenhandel"][v];
      f.text = f.wir.split(",")[0] + " erhält von der " + bank + " eine Abrechnung über Habenzinsen. Buchen Sie die Zinsen und die Kapitalertragsteuer.";
      f.fall = "Habenzinsen brutto " + EUR(zins) + ". Die Bank behält 25 % Kapitalertragsteuer (KESt) ein und schreibt den Rest gut. Die KESt ist eine Privatsteuer der Inhaberin.";
      f.zeilen = [Z("2800", "8050", rund(zins - kest)), Z("9600", "8050", kest)];
      f.zusatzOptionen = [{ frage: "Berechnen Sie die Habenzinsen für ein doppelt so hohes Guthaben bei gleichem Zinssatz und gleicher Dauer.", label: "Doppelte Habenzinsen", betrag: zins * 2 }];
    }
    return f;
  });

  add("bank-zinsen", "zahlung", function (v, st) {
    const bank = v === 2 ? "Praterbank AG" : "Saumland Bank AG";
    const a = [24, 36, 64][v], b = [12, 18, 30][v];
    const f = basis(v, BETRIEBE[v].name + " erhält einen Kontoauszug der " + bank + ". Buchen Sie beide Abbuchungen.");
    if (st === "leicht") {
      f.fall = "Kontoauszug: Sollzinsen " + EUR(a) + ". Spesen für die Kontoführung " + EUR(b) + ". Keine Umsatzsteuer.";
      f.zeilen = [Z("8310", "2800", a), Z("7790", "2800", b)];
    } else if (st === "mittel") {
      const kredit = [6000, 9000, 12000][v];
      f.fall = "Kontoauszug: Die Bank bucht Sollzinsen für einen Kredit über " + EUR(kredit) + " für ein ganzes Jahr ab. Zinssatz 4 % pro Jahr. Außerdem bucht die Bank " + EUR(b) + " für die Kontoführung ab. Keine Umsatzsteuer.";
      f.zeilen = [Z("8310", "2800", kredit * .04), Z("7790", "2800", b)];
    } else {
      const kredit = [6000, 9000, 12000][v];
      f.fall = "Kontoauszug: Die Bank bucht Sollzinsen für einen Kredit über " + EUR(kredit) + " ab. Zinssatz 4 % pro Jahr, Dauer 90 Tage, ein Jahr hat 360 Tage. Außerdem bucht die Bank " + EUR(b) + " für die Kontoführung ab. Keine Umsatzsteuer.";
      f.zeilen = [Z("8310", "2800", kredit * .04 * 90 / 360), Z("7790", "2800", b)];
    }
    return summenFrage(f, "Berechnen Sie die Summe beider Abbuchungen.");
  });

  function mahnung(v, st, kunde) {
    const p = kunde ? C[v] : L[v];
    const offen = [1200, 1800, 3600][v];
    const spesen = [10, 15, 25][v];
    const zinsSatz = [5, 6, 8][v];
    const tage = [36, 60, 90][v];
    const zinsen = rund(offen * zinsSatz / 100 * tage / 360);
    const f = basis(v, "");
    if (st === "leicht") {
      f.text = BETRIEBE[v].name + (kunde ? " verschickt zwei Mahnungen an denselben Kunden." : " erhält zwei Mahnungen vom selben Lieferanten.") + " Buchen Sie beide Mahnungen.";
      const zweite = spesen + 5;
      f.fall = person(p) + ". Erste Mahnung " + EUR(spesen) + ". Zweite Mahnung zusätzlich " + EUR(zweite) + ". Keine Umsatzsteuer.";
      f.zeilen = kunde ? [Z(p, "4890", spesen), Z(p, "4890", zweite)] : [Z("8321", p, spesen), Z("8321", p, zweite)];
    } else {
      f.text = BETRIEBE[v].name + (kunde ? " verrechnet einem Kunden Mahnspesen und Verzugszinsen." : " erhält von einem Lieferanten eine Mahnung mit Mahnspesen und Verzugszinsen.") + " Buchen Sie die Mahnspesen und die Verzugszinsen.";
      f.fall = person(p) + ". Mahnspesen " + EUR(spesen) + ". " +
        (st === "mittel" ? "Verzugszinsen " + EUR(zinsen) + "." :
          "Verzugszinsen auf " + EUR(offen) + " für " + tage + " Tage zu " + zinsSatz + " % pro Jahr. Rechnen Sie mit 360 Tagen pro Jahr.") +
        " Keine Umsatzsteuer.";
      f.zeilen = kunde ? [Z(p, "4890", spesen), Z(p, "8055", zinsen)] : [Z("8321", p, spesen), Z("8321", p, 0)];
      if (!kunde) f.zeilen[1] = Z("8320", p, zinsen);
    }
    return summenFrage(f, "Berechnen Sie die Summe der beiden Beträge in dieser Aufgabe.");
  }
  add("mahnung-kunde", "mahnung", function (v, st) { return mahnung(v, st, true); });
  add("mahnung-lieferant", "mahnung", function (v, st) { return mahnung(v, st, false); });

  function aufgabe(id) {
    for (let i = 0; i < AUFGABEN.length; i++) if (AUFGABEN[i].id === id) return AUFGABEN[i];
    return null;
  }
  function punkte(zeilen) { return zeilen.length * 3; }
  return { KAPITEL: KAPITEL, KONTEN: KONTEN, AUFGABEN: AUFGABEN, summen: summen, euro: euro, rund: rund, aufgabe: aufgabe, punkte: punkte };
})();
