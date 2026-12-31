/* KI-Werkstatt · klickbarer Prototyp. Erzeugung wird mit vorbereiteten Beispielen simuliert. */
(function () {
  "use strict";
  const D = window.KW_DATEN;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const main = $("#inhalt");

  const zustand = {
    bestaetigt: false,
    schirm: "hinweis",
    schulform: "HLW",
    jahrgang: "2",
    kapitel: ["einkauf", "verkauf", "anlagen"],
    format: "Schularbeit",
    dauer: "50",
    schwierigkeit: "mittel",
    aufgaben: [],
    fassung: "A",
    exportTeil: "angabe",
    laden: false
  };

  const JAHRGAENGE = {
    HLW: ["1", "2", "3", "4", "5"],
    HAK: ["1", "2", "3", "4", "5"],
    Fachschule: ["1", "2", "3"]
  };

  function ansage(t) {
    const l = $("#live");
    l.textContent = "";
    setTimeout(() => { l.textContent = t; }, 30);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function kontoName(nr) { return D.KONTEN[nr] || nr; }
  function reduziert() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function kapitelName(id) {
    const k = D.KAPITEL.find(x => x.id === id);
    return k ? k.name : id;
  }

  function anzahlAufgaben() {
    const d = Number(zustand.dauer);
    if (zustand.format === "Test") return d >= 50 ? 3 : 2;
    if (zustand.format === "Wiederholung") return 3;
    if (d >= 100) return 5;
    if (d <= 25) return 3;
    return 4;
  }

  function poolFuer(kapitel, stufe) {
    const alle = D.AUFGABEN.filter(a => a.kapitel === kapitel);
    const passend = alle.filter(a => a.stufe === stufe);
    return passend.length ? passend : alle;
  }

  function baueSatz(fassungIndex, stufe, versatz) {
    const kapitel = zustand.kapitel.length ? zustand.kapitel : ["einkauf"];
    const n = anzahlAufgaben();
    const liste = [];
    for (let i = 0; i < n; i++) {
      const kid = kapitel[(i + versatz) % kapitel.length];
      const pool = poolFuer(kid, stufe);
      const vorlage = pool[(i + versatz) % pool.length];
      const fi = Math.min(fassungIndex, vorlage.fassungen.length - 1);
      liste.push(neueKarte(vorlage, fi, stufe));
    }
    return liste;
  }

  function neueKarte(vorlage, fassungIndex, stufe) {
    const f = vorlage.fassungen[fassungIndex];
    return {
      vorlageId: vorlage.id,
      kapitel: vorlage.kapitel,
      stufe: stufe || vorlage.stufe,
      fassungIndex: fassungIndex,
      text: f.text,
      branche: f.branche,
      wir: f.wir,
      beleg: f.beleg || null,
      fall: f.fall || null,
      bearbeitet: false,
      zaehlerNeu: fassungIndex
    };
  }

  function zeilenVon(karte) {
    const vorlage = D.aufgabe(karte.vorlageId);
    const f = {
      branche: karte.branche,
      beleg: karte.beleg,
      fall: karte.fall
    };
    return vorlage.loesung(f);
  }

  function punkteVon(karte) { return zeilenVon(karte).length * 3; }
  function summePunkte(liste) { return liste.reduce((s, k) => s + punkteVon(k), 0); }

  function belegHtml(beleg) {
    if (!beleg) return "";
    const s = D.summen(beleg);
    let zeilen = beleg.positionen.map((p, i) => {
      const ges = D.rund(p.menge * p.ep);
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(p.bez) + "</td><td class=\"zahl\">" + p.menge + "</td><td class=\"zahl\">" + D.euro(p.ep) + "</td><td class=\"zahl\">" + D.euro(ges) + "</td></tr>";
    }).join("");
    let sum = "";
    if (beleg.rabatt) {
      sum += "<tr><td colspan=\"4\" class=\"zahl\">Summe</td><td class=\"zahl\">" + D.euro(s.liste) + "</td></tr>";
      sum += "<tr><td colspan=\"4\" class=\"zahl\">− " + beleg.rabatt + " % Sofortrabatt</td><td class=\"zahl\">− " + D.euro(s.rabatt) + "</td></tr>";
    }
    sum += "<tr><td colspan=\"4\" class=\"zahl\">Nettobetrag</td><td class=\"zahl\">" + D.euro(s.netto) + "</td></tr>";
    sum += "<tr><td colspan=\"4\" class=\"zahl\">zuzüglich " + beleg.ust + " % USt</td><td class=\"zahl\">" + D.euro(s.ust) + "</td></tr>";
    sum += "<tr class=\"summe\"><td colspan=\"4\" class=\"zahl\">Rechnungsbetrag</td><td class=\"zahl\">" + D.euro(s.brutto) + "</td></tr>";
    return '<div class="beleg"><p class="meta">' + esc(beleg.typ) + " · " + esc(beleg.nr) + " · " + esc(beleg.datum) + "</p>" +
      "<h3>" + esc(beleg.titel) + "</h3>" +
      "<p><strong>" + esc(beleg.von) + "</strong><br>An: " + esc(beleg.an) + "</p>" +
      "<table><thead><tr><th>Pos.</th><th>Bezeichnung</th><th class=\"zahl\">Menge</th><th class=\"zahl\">Einzelpreis</th><th class=\"zahl\">Gesamt</th></tr></thead><tbody>" +
      zeilen + sum + "</tbody></table><p>" + esc(beleg.hinweis || "") + "</p></div>";
  }

  function loesungHtml(karte) {
    const zeilen = zeilenVon(karte);
    const vorlage = D.aufgabe(karte.vorlageId);
    const rows = zeilen.map(z => "<tr><td>" + esc(z.soll) + " " + esc(kontoName(z.soll)) + "</td><td>" + esc(z.haben) + " " + esc(kontoName(z.haben)) + "</td><td>" + D.euro(z.betrag) + "</td></tr>").join("");
    return '<div class="loesung"><table><thead><tr><th>Soll</th><th>Haben</th><th>Betrag</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      "<p class=\"meta\">" + esc(vorlage.hinweisLoesung) + "</p></div>";
  }

  function mitLaden(danach, text) {
    zustand.laden = true;
    main.innerHTML = '<div class="laden" role="status"><span class="punkt" aria-hidden="true"></span><p>' + esc(text || "Beispiel wird zusammengestellt …") + ' <span class="ki-marke">Demo</span></p></div>';
    const warte = reduziert() ? 0 : 650;
    setTimeout(() => { zustand.laden = false; danach(); }, warte);
  }

  function hinweis() {
    main.innerHTML = '<section class="karte" aria-labelledby="h-titel">' +
      '<p class="ki-marke">Hinweis vor der ersten Nutzung</p>' +
      '<h1 id="h-titel">Diese Werkstatt erzeugt Aufgaben mit KI</h1>' +
      '<p>Die KI-Werkstatt erstellt Schularbeiten, Tests und Wiederholungen für Rechnungswesen. Die Aufgaben, Belege und Fälle werden mit Unterstützung von KI erzeugt.</p>' +
      '<p>Bitte prüfen Sie jede Aufgabe, bevor Sie sie im Unterricht verwenden. Sie entscheiden, was Ihre Klasse bekommt.</p>' +
      '<div class="hinweis"><strong>Vorschau:</strong> In diesem Prototyp wird keine echte KI aufgerufen. Nach einer kurzen Wartezeit erscheint ein vorbereitetes Beispiel. Jede Ausgabe ist als Demo gekennzeichnet.</div>' +
      '<p class="korrektur-hinweis">Dieses Tool korrigiert nichts und schlägt keine Noten oder Punkte für Schülerarbeiten vor.</p>' +
      '<div class="aktionen"><button type="button" class="knopf knopf-primaer" id="btn-ok">Verstanden, weiter zur Auswahl</button></div>' +
      "</section>";
    $("#btn-ok").addEventListener("click", () => {
      zustand.bestaetigt = true;
      zustand.schirm = "auswahl";
      auswahl();
      ansage("Auswahl geöffnet.");
    });
  }

  function auswahl() {
    const jahre = JAHRGAENGE[zustand.schulform];
    if (!jahre.includes(zustand.jahrgang)) zustand.jahrgang = jahre[0];
    const kapitel = D.KAPITEL.map(k => '<label><input type="checkbox" name="kapitel" value="' + k.id + '"' + (zustand.kapitel.includes(k.id) ? " checked" : "") + "> " + esc(k.name) + "</label>").join("");
    main.innerHTML = '<section class="karte" aria-labelledby="a-titel">' +
      "<h1 id=\"a-titel\">Was möchten Sie erstellen?</h1>" +
      '<p class="lead">Wählen Sie Schulform, Jahrgang und Kapitel. Danach stellt die Demo eine passende Aufgabe aus den vorbereiteten Beispielen zusammen.</p>' +
      '<div class="raster zwei">' +
      '<label class="feld"><span>Schulform</span><select id="schulform">' +
      ["HLW", "HAK", "Fachschule"].map(s => "<option" + (s === zustand.schulform ? " selected" : "") + ">" + s + "</option>").join("") +
      "</select></label>" +
      '<label class="feld"><span>Jahrgang</span><select id="jahrgang">' +
      jahre.map(j => "<option value=\"" + j + "\"" + (j === zustand.jahrgang ? " selected" : "") + ">" + j + ". Jahrgang</option>").join("") +
      "</select></label>" +
      '<label class="feld"><span>Format</span><select id="format">' +
      ["Schularbeit", "Test", "Wiederholung"].map(s => "<option" + (s === zustand.format ? " selected" : "") + ">" + s + "</option>").join("") +
      "</select></label>" +
      '<label class="feld"><span>Dauer</span><select id="dauer">' +
      [["25", "25 Minuten"], ["50", "50 Minuten"], ["100", "100 Minuten"]].map(s => "<option value=\"" + s[0] + "\"" + (s[0] === zustand.dauer ? " selected" : "") + ">" + s[1] + "</option>").join("") +
      "</select></label>" +
      "</div>" +
      '<fieldset class="feld"><legend class="gruppe-titel">Schwierigkeit</legend><div class="wahl">' +
      [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]].map(s => '<label><input type="radio" name="stufe" value="' + s[0] + '"' + (zustand.schwierigkeit === s[0] ? " checked" : "") + "> " + s[1] + "</label>").join("") +
      "</div></fieldset>" +
      '<fieldset class="feld"><legend class="gruppe-titel">Lehrplankapitel Rechnungswesen</legend><div class="kapitel">' + kapitel + "</div></fieldset>" +
      '<p class="meldung" id="wahl-fehler" hidden>Bitte wählen Sie mindestens ein Kapitel.</p>' +
      '<div class="aktionen"><button type="button" class="knopf knopf-primaer" id="btn-erzeugen">Aufgaben erzeugen</button></div>' +
      "</section>";

    $("#schulform").addEventListener("change", e => {
      zustand.schulform = e.target.value;
      auswahl();
    });
    $("#btn-erzeugen").addEventListener("click", () => {
      zustand.jahrgang = $("#jahrgang").value;
      zustand.format = $("#format").value;
      zustand.dauer = $("#dauer").value;
      const st = $("input[name=stufe]:checked");
      if (st) zustand.schwierigkeit = st.value;
      zustand.kapitel = $$("input[name=kapitel]:checked").map(x => x.value);
      if (!zustand.kapitel.length) {
        $("#wahl-fehler").hidden = false;
        ansage("Bitte wählen Sie mindestens ein Kapitel.");
        return;
      }
      mitLaden(() => {
        zustand.aufgaben = baueSatz(0, zustand.schwierigkeit, 0);
        zustand.fassung = "A";
        zustand.schirm = "ergebnis";
        ergebnis();
        ansage("Die Aufgaben sind bereit.");
      }, "Aufgaben werden zusammengestellt …");
    });
  }

  function nav() {
    const items = [["ergebnis", "Ergebnis"], ["fassungen", "Weitere Fassungen"], ["export", "Word-Vorschau"]];
    return '<div class="tabs" role="navigation" aria-label="Bereiche">' + items.map(([id, name]) =>
      '<button type="button" class="knopf" data-nav="' + id + '" aria-pressed="' + (zustand.schirm === id ? "true" : "false") + '">' + name + "</button>"
    ).join("") + '<button type="button" class="knopf" data-nav="auswahl">Auswahl ändern</button></div>';
  }

  function bindeNav() {
    $$("[data-nav]").forEach(b => b.addEventListener("click", () => {
      const ziel = b.dataset.nav;
      zustand.schirm = ziel;
      if (ziel === "auswahl") auswahl();
      else if (ziel === "fassungen") fassungen();
      else if (ziel === "export") exportAnsicht();
      else ergebnis();
    }));
  }

  function kopfErgebnis() {
    return '<p class="ki-marke">KI-erzeugt · Demo mit vorbereiteten Beispielen</p>' +
      "<h1>" + esc(zustand.format) + " · " + esc(zustand.schulform) + " · " + esc(zustand.jahrgang) + ". Jahrgang</h1>" +
      '<p class="meta">' + esc(zustand.kapitel.map(kapitelName).join(" · ")) + " · " + esc(zustand.dauer) + " Minuten · " + esc(zustand.schwierigkeit) + "</p>" +
      '<p class="korrektur-hinweis">Dieses Tool korrigiert nichts und schlägt keine Noten oder Punkte für Schülerarbeiten vor.</p>';
  }

  function aufgabeHtml(karte, i, optionen) {
    optionen = optionen || {};
    const werkzeuge = optionen.ohneWerkzeuge ? "" :
      '<div class="werkzeuge">' +
      '<button type="button" class="knopf" data-akt="neu" data-i="' + i + '">Neu erzeugen</button>' +
      '<button type="button" class="knopf" data-akt="leichter" data-i="' + i + '">Leichter</button>' +
      '<button type="button" class="knopf" data-akt="schwerer" data-i="' + i + '">Schwerer</button>' +
      '<button type="button" class="knopf" data-akt="umformulieren" data-i="' + i + '">Umformulieren</button>' +
      '<button type="button" class="knopf" data-akt="bearbeiten" data-i="' + i + '">' + (karte.bearbeitet ? "Bearbeiten beenden" : "Bearbeiten") + "</button>" +
      "</div>";
    const foerder = optionen.foerder ? '<p class="foerder"><strong>Hinweis:</strong> ' + esc("Überlegen Sie Schritt für Schritt: Welches Unternehmen bucht? Wird bar, per Bank oder erst später bezahlt? Schreiben Sie sich die Beträge auf und finden Sie dann die passenden Konten.") + "</p>" : "";
    return '<article class="aufgabe">' +
      '<div class="aufgabe-kopf"><h2>Aufgabe ' + (i + 1) + " · " + esc(kapitelName(karte.kapitel)) + '</h2><span class="siegel">Rechenweg und Buchung vom Regelwerk geprüft</span></div>' +
      '<p class="meta">' + esc(karte.branche) + " · " + esc(karte.wir) + " · " + punkteVon(karte) + " Punkte nach festem Schlüssel</p>" +
      '<div class="editierbar" data-text="' + i + '"' + (karte.bearbeitet ? ' contenteditable="true"' : "") + ">" + esc(karte.text) + "</div>" +
      (karte.beleg ? belegHtml(karte.beleg) : "") +
      (karte.fall ? '<p class="fall">' + esc(karte.fall) + "</p>" : "") +
      foerder + werkzeuge +
      "</article>";
  }

  function speichereTexte() {
    $$("[data-text]").forEach(el => {
      const i = Number(el.dataset.text);
      if (zustand.aufgaben[i]) zustand.aufgaben[i].text = el.textContent.trim();
    });
  }

  function ergebnis() {
    main.innerHTML = nav() + '<section aria-labelledby="e-titel">' + kopfErgebnis().replace("<h1>", '<h1 id="e-titel">') +
      zustand.aufgaben.map((k, i) => aufgabeHtml(k, i)).join("") +
      '<div class="aktionen"><button type="button" class="knopf knopf-primaer" data-nav="fassungen">Weitere Fassungen</button><button type="button" class="knopf" data-nav="export">Word-Vorschau</button></div>' +
      "</section>";
    bindeNav();
    $$("[data-akt]").forEach(b => b.addEventListener("click", () => aktion(b.dataset.akt, Number(b.dataset.i))));
    $$("[data-text][contenteditable=true]").forEach(el => el.addEventListener("input", () => {
      const i = Number(el.dataset.text);
      zustand.aufgaben[i].text = el.textContent.trim();
    }));
  }

  function aktion(art, i) {
    speichereTexte();
    const karte = zustand.aufgaben[i];
    if (!karte) return;
    if (art === "bearbeiten") {
      karte.bearbeitet = !karte.bearbeitet;
      ergebnis();
      const el = $('[data-text="' + i + '"]');
      if (karte.bearbeitet && el) el.focus();
      ansage(karte.bearbeitet ? "Der Aufgabentext kann jetzt bearbeitet werden." : "Bearbeiten beendet.");
      return;
    }
    mitLaden(() => {
      const aktuell = D.aufgabe(karte.vorlageId);
      if (art === "neu") {
        const next = (karte.fassungIndex + 1) % aktuell.fassungen.length;
        const neu = neueKarte(aktuell, next === 0 ? 1 : next, karte.stufe);
        if (next === 0) {
          const pool = D.AUFGABEN.filter(a => a.kapitel === karte.kapitel && a.id !== karte.vorlageId);
          if (pool.length) zustand.aufgaben[i] = neueKarte(pool[0], 1, karte.stufe);
          else zustand.aufgaben[i] = neu;
        } else zustand.aufgaben[i] = neu;
      } else if (art === "umformulieren") {
        zustand.aufgaben[i] = neueKarte(aktuell, 2, karte.stufe);
      } else if (art === "leichter" || art === "schwerer") {
        const zielId = D.VARIANTEN[art][karte.kapitel];
        const ziel = D.aufgabe(zielId) || aktuell;
        const stufe = art === "leichter" ? "leicht" : "schwer";
        const fi = ziel.id === karte.vorlageId ? 1 : 0;
        zustand.aufgaben[i] = neueKarte(ziel, fi, stufe);
      }
      ergebnis();
      ansage("Aufgabe " + (i + 1) + " wurde aktualisiert.");
    }, "Aufgabe wird neu zusammengestellt …");
  }

  function fassungsListe(art) {
    if (art === "B") return baueSatz(1, zustand.schwierigkeit, 0);
    if (art === "nach") return baueSatz(1, zustand.schwierigkeit, 0).map(k => { k.text = "Nachtermin: " + k.text; return k; });
    if (art === "foerder") return baueSatz(0, "leicht", 0);
    if (art === "einfach") {
      return baueSatz(0, zustand.schwierigkeit, 0).map(k => {
        k.text = k.text
          .replace("Die Rechnung überweist der Betrieb später.", "Der Betrieb bezahlt die Rechnung später.")
          .replace("Er überweist den Betrag erst in den nächsten zwei Wochen.", "Er bezahlt innerhalb von zwei Wochen.")
          .replace(/Buchen Sie die Eingangsrechnung\./g, "Schreiben Sie diese Rechnung in die Buchhaltung.")
          .replace(/Buchen Sie die Rechnung\./g, "Schreiben Sie diese Rechnung in die Buchhaltung.")
          .replace(/Buchen Sie den Kassabeleg\./g, "Schreiben Sie diesen Kassabeleg in die Buchhaltung.")
          .replace(/Buchen Sie den Vorgang laut Kontoauszug\./g, "Lesen Sie den Kontoauszug. Schreiben Sie die Buchung auf.")
          .replace(/Buchen Sie diesen Vorgang\./g, "Schreiben Sie die Buchung auf.")
          .replace(/Lesen Sie/, "Lesen Sie");
        return k;
      });
    }
    return zustand.aufgaben;
  }

  function fassungen() {
    const arten = [
      ["A", "Gruppe A"],
      ["B", "Gruppe B"],
      ["nach", "Nachtermin"],
      ["foerder", "Förderfassung"],
      ["einfach", "Sprachlich vereinfacht"]
    ];
    const liste = zustand.fassung === "A" ? zustand.aufgaben : fassungsListe(zustand.fassung);
    const titel = (arten.find(a => a[0] === zustand.fassung) || arten[0])[1];
    main.innerHTML = nav() + "<section><h1>Weitere Fassungen</h1>" +
      '<p class="lead">Gruppe A und Gruppe B sind gleichwertig: gleiche Kapitel, gleiche Punkte, andere Zahlen und Branchen. Der Nachtermin, die Förderfassung und die sprachlich vereinfachte Fassung sind eigene Varianten.</p>' +
      '<p class="ki-marke">KI-erzeugt · Demo mit vorbereiteten Beispielen</p>' +
      '<div class="wahl" role="group" aria-label="Fassung wählen">' +
      arten.map(([id, name]) => '<button type="button" class="knopf" data-fassung="' + id + '" aria-pressed="' + (zustand.fassung === id ? "true" : "false") + '">' + name + "</button>").join("") +
      "</div>" +
      "<h2 style=\"margin-top:14px\">" + esc(titel) + " · " + summePunkte(liste) + " Punkte</h2>" +
      liste.map((k, i) => aufgabeHtml(k, i, { ohneWerkzeuge: true, foerder: zustand.fassung === "foerder" })).join("") +
      "</section>";
    bindeNav();
    $$("[data-fassung]").forEach(b => b.addEventListener("click", () => {
      zustand.fassung = b.dataset.fassung;
      fassungen();
      ansage(b.textContent + " angezeigt.");
    }));
  }

  function dokumentKopf(art, titel, summe, gruppe) {
    let s = '<p class="art">' + esc(art) + "</p>";
    s += '<h2 class="sa-titel">' + esc(titel) + "</h2>";
    s += '<p class="sub">Rechnungswesen · ' + esc(zustand.kapitel.map(kapitelName).join(", ")) + (art === "ANGABE" ? " · Datum: ________" : "") + "</p>";
    if (art === "ANGABE") {
      s += '<table class="nametab"><tr><td>Nachname: ___________<br>Vorname: ___________</td><td>Klasse: ________<br>Gruppe: ' + esc(gruppe || "________") + '</td><td class="pkt">Punkte: ____ / ' + summe + "</td></tr></table>";
      s += '<p class="sub">Dauer: ' + esc(zustand.dauer) + " Minuten</p>";
    } else {
      s += '<p class="sub">Lösung · ' + summe + " Punkte</p>";
    }
    return s;
  }

  function firmaKasten(karte) {
    return '<div class="firma"><div class="logo">RW</div><div class="ft"><strong>' + esc(karte.wir) + "</strong><br>" + esc(karte.branche) + "</div></div>";
  }

  function seiteAufgabe(karte, i, loesung, optionen) {
    optionen = optionen || {};
    let s = '<div class="sa-aufgabe"><h3><span>Aufgabe ' + (i + 1) + "</span><span>(" + punkteVon(karte) + " P)</span></h3>";
    s += firmaKasten(karte);
    s += "<p>" + esc(karte.text) + "</p>";
    if (karte.beleg) s += belegHtml(karte.beleg);
    if (karte.fall) s += '<p class="fall">' + esc(karte.fall) + "</p>";
    if (optionen.foerder) s += '<p class="foerder"><strong>Hinweis:</strong> ' + esc("Überlegen Sie Schritt für Schritt: Welches Unternehmen bucht? Wird bar, per Bank oder erst später bezahlt? Schreiben Sie sich die Beträge auf und finden Sie dann die passenden Konten.") + "</p>";
    if (loesung) s += loesungHtml(karte);
    else s += '<div class="linien"></div><div class="linien"></div><div class="linien"></div>';
    s += "</div>";
    return s;
  }

  function punkteschluesselHtml() {
    return '<div class="sa-aufgabe"><h3>Punkteschlüssel</h3>' +
      "<p>Der Punkteschlüssel folgt festen Regeln und wird nicht von der KI vergeben.</p>" +
      "<ul><li>1 Punkt für jedes richtige Sollkonto.</li><li>1 Punkt für jedes richtige Habenkonto.</li><li>1 Punkt für jeden richtigen Betrag.</li></ul>" +
      "<p>Eine Buchungszeile hat damit 3 Punkte. Folgefehler werden nicht doppelt gezählt, wenn Konto und Betrag erkennbar richtig gemeint sind. Die Lehrkraft entscheidet über die Bewertung.</p></div>";
  }

  function erwartungHtml(liste) {
    return '<div class="sa-aufgabe"><h3>Erwartungshorizont</h3>' +
      liste.map((k, i) => "<p><strong>Aufgabe " + (i + 1) + ":</strong> " + esc(D.aufgabe(k.vorlageId).hinweisLoesung) + " Erwartet werden " + punkteVon(k) + " Punkte.</p>").join("") +
      "</div>";
  }

  function folgematerialHtml(liste) {
    const erste = liste[0];
    return '<div class="seite"><p class="art">FOLGEMATERIAL</p><h2 class="sa-titel">Übungsblatt, Wiederholung und Nachbesprechung</h2>' +
      '<p class="sub">Rechnungswesen · zum Anschluss an die ' + esc(zustand.format) + "</p>" +
      "<h3>Übungsblatt</h3><p>Üben Sie denselben Geschäftfall noch einmal mit anderen Beträgen. " + esc(erste ? erste.text : "") + "</p>" +
      (erste && erste.beleg ? belegHtml(erste.beleg) : "") +
      "<h3>Wiederholung</h3><p>Wiederholen Sie: Welche Konten stehen beim Einkauf im Soll, welche beim Verkauf? Nennen Sie die Vorsteuer und die Umsatzsteuer.</p>" +
      "<h3>Nachbesprechung</h3><p>Besprechen Sie mit der Klasse, woran man den Beleg erkennt: Eingangsrechnung, Ausgangsrechnung oder Kassabeleg. Vergleichen Sie danach den Rechenweg mit dem Punkteschlüssel.</p>" +
      "</div>";
  }

  function exportAnsicht() {
    const liste = zustand.fassung === "A" ? zustand.aufgaben : fassungsListe(zustand.fassung);
    const summe = summePunkte(liste);
    const gruppe = zustand.fassung === "B" ? "B" : "A";
    const teile = [["angabe", "Angabe"], ["loesung", "Lösung"], ["folge", "Folgematerial"]];
    let inhalt = "";
    if (zustand.exportTeil === "folge") inhalt = folgematerialHtml(liste);
    else {
      const loesung = zustand.exportTeil === "loesung";
      inhalt = '<div class="seite">' + dokumentKopf(loesung ? "LÖSUNG" : "ANGABE", zustand.format + (gruppe === "B" ? " · Gruppe B" : ""), summe, gruppe) +
        "<p>Buchen Sie die folgenden Geschäftsfälle. Geben Sie Kontonummer, Kontoname sowie die Vorsteuer oder Umsatzsteuer an.</p>" +
        liste.map((k, i) => seiteAufgabe(k, i, loesung, { foerder: zustand.fassung === "foerder" })).join("") +
        (loesung ? punkteschluesselHtml() + erwartungHtml(liste) : "") +
        "</div>";
    }
    main.innerHTML = nav() + "<section><h1>Word-Vorschau</h1>" +
      '<p class="lead">Seitenansicht im Layout der Schularbeiten aus dem Schularbeitsgenerator: Kopf, Namensfeld, Sie-Form. Die Lösung verwendet dasselbe Layout.</p>' +
      '<p class="ki-marke">KI-erzeugt · Demo mit vorbereiteten Beispielen</p>' +
      '<div class="wahl no-print">' + teile.map(([id, name]) => '<button type="button" class="knopf" data-export="' + id + '" aria-pressed="' + (zustand.exportTeil === id ? "true" : "false") + '">' + name + "</button>").join("") +
      '<button type="button" class="knopf knopf-primaer" id="btn-docx">Word-Datei herunterladen</button></div>' +
      inhalt + "</section>";
    bindeNav();
    $$("[data-export]").forEach(b => b.addEventListener("click", () => {
      zustand.exportTeil = b.dataset.export;
      exportAnsicht();
    }));
    $("#btn-docx").addEventListener("click", () => docxLaden(liste, zustand.exportTeil === "loesung"));
  }

  /* Minimales DOCX ohne externe Bibliothek: ZIP ohne Kompression. */
  function crc32(bytes) {
    let c = ~0;
    for (let i = 0; i < bytes.length; i++) {
      c ^= bytes[i];
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
    }
    return ~c >>> 0;
  }
  function u16(n) { return [n & 255, (n >>> 8) & 255]; }
  function u32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
  function zip(dateien) {
    const enc = new TextEncoder();
    const teile = [];
    const zentral = [];
    let offset = 0;
    dateien.forEach(d => {
      const name = enc.encode(d.name);
      const data = enc.encode(d.text);
      const crc = crc32(data);
      const lokal = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), 0, 0, ...name]);
      teile.push(lokal, data);
      zentral.push(new Uint8Array([0x50, 0x4b, 0x01, 0x02, 20, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(offset), ...name]));
      offset += lokal.length + data.length;
    });
    const start = offset;
    let zlen = 0;
    zentral.forEach(z => { teile.push(z); zlen += z.length; });
    teile.push(new Uint8Array([0x50, 0x4b, 0x05, 0x06, 0, 0, 0, 0, ...u16(dateien.length), ...u16(dateien.length), ...u32(zlen), ...u32(start), 0, 0]));
    return new Blob(teile, { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  function wP(text, opt) {
    opt = opt || {};
    const b = opt.fett ? "<w:b/>" : "";
    const farbe = opt.farbe ? '<w:color w:val="' + opt.farbe + '"/>' : "";
    const sz = opt.gross ? "28" : "22";
    const jc = opt.rechts ? '<w:jc w:val="right"/>' : "";
    return '<w:p><w:pPr>' + jc + '</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>' + b + farbe + '<w:sz w:val="' + sz + '"/></w:rPr><w:t xml:space="preserve">' + esc(text) + "</w:t></w:r></w:p>";
  }
  function docxLaden(liste, loesung) {
    const summe = summePunkte(liste);
    let body = wP(loesung ? "LÖSUNG" : "ANGABE", { rechts: true, farbe: "595959" });
    body += wP(zustand.format, { fett: true, farbe: "1F4E79", gross: true });
    body += wP("Rechnungswesen · " + zustand.kapitel.map(kapitelName).join(", "), { farbe: "555555" });
    if (!loesung) body += wP("Nachname: ___________    Vorname: ___________    Klasse: ________    Gruppe: ________    Punkte: ____ / " + summe);
    else body += wP("Lösung · " + summe + " Punkte");
    body += wP("Buchen Sie die folgenden Geschäftsfälle. Geben Sie Kontonummer, Kontoname sowie die Vorsteuer oder Umsatzsteuer an.");
    liste.forEach((k, i) => {
      body += wP("Aufgabe " + (i + 1) + " (" + punkteVon(k) + " P)", { fett: true });
      body += wP(k.wir + " · " + k.branche, { farbe: "1F4E79" });
      body += wP(k.text);
      if (k.beleg) {
        const s = D.summen(k.beleg);
        body += wP(k.beleg.titel + " " + k.beleg.nr + " vom " + k.beleg.datum);
        body += wP(k.beleg.von);
        body += wP("An: " + k.beleg.an);
        k.beleg.positionen.forEach((p, n) => body += wP((n + 1) + "  " + p.bez + "   " + p.menge + " × " + D.euro(p.ep) + " = " + D.euro(D.rund(p.menge * p.ep))));
        if (k.beleg.rabatt) body += wP("− " + k.beleg.rabatt + " % Sofortrabatt: − " + D.euro(s.rabatt));
        body += wP("Nettobetrag: " + D.euro(s.netto));
        body += wP("zuzüglich " + k.beleg.ust + " % USt: " + D.euro(s.ust));
        body += wP("Rechnungsbetrag: " + D.euro(s.brutto), { fett: true });
      }
      if (k.fall) body += wP(k.fall);
      if (loesung) {
        zeilenVon(k).forEach(z => body += wP(z.soll + " " + kontoName(z.soll) + " an " + z.haben + " " + kontoName(z.haben) + "    " + D.euro(z.betrag)));
        body += wP(D.aufgabe(k.vorlageId).hinweisLoesung);
      }
    });
    if (loesung) {
      body += wP("Punkteschlüssel", { fett: true });
      body += wP("Feste Regeln, nicht von der KI vergeben: 1 Punkt für jedes richtige Sollkonto, 1 Punkt für jedes richtige Habenkonto, 1 Punkt für jeden richtigen Betrag.");
      body += wP("Erwartungshorizont", { fett: true });
      liste.forEach((k, i) => body += wP("Aufgabe " + (i + 1) + ": " + D.aufgabe(k.vorlageId).hinweisLoesung));
    }
    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>';
    const blob = zip([
      { name: "[Content_Types].xml", text: '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>' },
      { name: "_rels/.rels", text: '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: "word/document.xml", text: xml }
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (loesung ? "Loesung_" : "Angabe_") + zustand.format + ".docx";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    ansage("Die Word-Datei wurde erstellt.");
  }

  hinweis();
})();
