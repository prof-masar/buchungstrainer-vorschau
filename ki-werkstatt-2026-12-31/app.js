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
  const FOERDERTEXT = "Überlegen Sie Schritt für Schritt: Welches Unternehmen bucht? Wird bar, per Bank oder erst später bezahlt? Schreiben Sie sich die Beträge auf und finden Sie dann die passenden Konten.";
  function fassungsZusatz() {
    return ({ B: " · Gruppe B", nach: " · Nachtermin", foerder: " · Förderfassung", einfach: " · Sprachlich vereinfacht" })[zustand.fassung] || "";
  }
  function gruppeName() {
    return ({ B: "B", nach: "________", foerder: "________", einfach: "A" })[zustand.fassung] || (zustand.fassung === "A" ? "A" : "________");
  }

  function kontoName(nr) { return D.KONTEN[nr] || nr; }
  function reduziert() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function kapitelName(id) {
    const k = D.KAPITEL.find(x => x.id === id);
    return k ? k.name : id;
  }

  function punkteTeil(k) {
    return zeilenTeil(k).length * 3 + (k.rechnungen || []).length + (k.zusatz || 0);
  }
  function zeilenTeil(k) { return k.zeilen || []; }
  function teileVon(k) { return k && k.teile ? k.teile : k ? [k] : []; }
  function rechnungenVon(k) {
    return (k.rechnungen || []).concat((k.zusatzOptionen || []).slice(0, k.zusatz || 0));
  }
  function poolFuer(kapitel, stufe) {
    return D.AUFGABEN.filter(a => a.kapitel === kapitel && a.stufe === stufe);
  }
  function basisPunkte(a) {
    const f = a.fassungen[0];
    return f.zeilen.length * 3 + f.rechnungen.length;
  }

  function baueSatz(fassungIndex, stufe, versatz) {
    const kapitel = zustand.kapitel.length ? zustand.kapitel : ["einkauf"];
    const dauer = Number(zustand.dauer);
    const ziel = dauer - dauer % 3;
    const kandidaten = [];
    const gesehen = new Set();

    function sammle(gruppen) {
      const pools = gruppen.map(kid => {
        const pool = poolFuer(kid, stufe);
        if (!pool.length) return pool;
        const off = (versatz || 0) % pool.length;
        return pool.slice(off).concat(pool.slice(0, off));
      });
      const max = Math.max(0, ...pools.map(p => p.length));
      for (let r = 0; r < max; r++) {
        pools.forEach(pool => {
          const a = pool[r];
          if (a && !gesehen.has(a.basis)) {
            gesehen.add(a.basis);
            kandidaten.push(a);
          }
        });
      }
    }
    sammle(kapitel);
    const weitere = ["verkauf"].concat(D.KAPITEL.map(k => k.id));
    sammle(weitere.filter((k, i, arr) => !kapitel.includes(k) && arr.indexOf(k) === i));

    function auswahl(list, target) {
      const memo = new Map();
      function moeglich(i, rest) {
        if (rest === 0) return true;
        if (rest < 0 || i >= list.length) return false;
        const key = i + ":" + rest;
        if (!memo.has(key)) memo.set(key, moeglich(i + 1, rest - basisPunkte(list[i])) || moeglich(i + 1, rest));
        return memo.get(key);
      }
      if (!moeglich(0, target)) return null;
      const out = [];
      let rest = target;
      for (let i = 0; i < list.length && rest > 0; i++) {
        const pk = basisPunkte(list[i]);
        if (pk <= rest && moeglich(i + 1, rest - pk)) {
          out.push(list[i]);
          rest -= pk;
        }
      }
      return out;
    }

    const eigene = kandidaten.filter(a => kapitel.includes(a.kapitel));
    const fremde = kandidaten.filter(a => !kapitel.includes(a.kapitel));
    const versuche = [ziel, ziel - 3];
    let gewaehlt = null;
    for (const v of versuche) {
      gewaehlt = auswahl(eigene, v);
      if (gewaehlt) break;
    }
    if (!gewaehlt) {
      const summeEigene = eigene.reduce((sum, a) => sum + basisPunkte(a), 0);
      if (summeEigene <= ziel) {
        for (const v of versuche) {
          const fuellung = auswahl(fremde, v - summeEigene);
          if (fuellung) { gewaehlt = eigene.concat(fuellung); break; }
        }
      }
    }
    if (!gewaehlt) {
      for (const v of versuche) {
        gewaehlt = auswahl(kandidaten, v);
        if (gewaehlt) break;
      }
    }
    const einheiten = (gewaehlt || []).map(a => neueKarte(a, 0, stufe));

    let zusatz = dauer - restSumme(einheiten);
    // Zusatzfragen möglichst auf Aufgaben außerhalb der ersten Aufgabe verteilen.
    const reihenfolge = einheiten.slice(1).reverse().concat(einheiten.slice(0, 1));
    for (const e of reihenfolge) {
      if (zusatz <= 0) break;
      if ((e.zusatzOptionen || []).length) {
        e.zusatz = 1;
        zusatz--;
      }
    }

    let liste;
    const test = zustand.format !== "Schularbeit";
    if (dauer >= 100 || test) {
      liste = [];
      let offen = [];
      const groesse = dauer >= 100 && test ? 3 : 2;
      function schliessen() {
        if (offen.length === 1) liste.push(offen[0]);
        else if (offen.length > 1) liste.push(gruppeVon(offen));
        offen = [];
      }
      einheiten.forEach(e => {
        // Die GWG-Aufgabe bleibt eine einzelne Aufgabe mit 6 Punkten.
        if (D.aufgabe(e.vorlageId).basis === "gwg") {
          schliessen();
          liste.push(e);
        } else {
          offen.push(e);
          if (offen.length === groesse) schliessen();
        }
      });
      schliessen();
    } else liste = einheiten;

    if (fassungIndex === 0) return liste;
    liste = liste.map(k => k.teile
      ? gruppeVon(k.teile.map(t => umwandeln(t, fassungIndex)))
      : umwandeln(k, fassungIndex));
    if (fassungIndex === 2) liste = mischen(liste);
    return liste;
  }

  function restSumme(liste) { return liste.reduce((s, k) => s + punkteVon(k), 0); }

  function umwandeln(t, fi) {
    const n = neueKarte(D.aufgabe(t.vorlageId), fi, t.stufe);
    n.zusatz = t.zusatz || 0;
    return n;
  }

  function gruppeVon(teile) {
    const kapitel = Array.from(new Set(teile.map(t => t.kapitel)));
    const stufen = Array.from(new Set(teile.map(t => t.stufe)));
    return {
      teile: teile,
      kapitel: kapitel[0],
      kapitelListe: kapitel,
      stufe: stufen[0],
      bearbeitet: false
    };
  }

  function mischen(liste) {
    if (liste.length < 2) return liste;
    const out = [];
    for (let i = 1; i < liste.length; i += 2) out.push(liste[i]);
    for (let i = 0; i < liste.length; i += 2) out.push(liste[i]);
    for (let i = 0; i < out.length; i++) {
      if (out[i] !== liste[i]) continue;
      for (let j = 0; j < out.length; j++) {
        if (j !== i && out[j] !== liste[i] && out[i] !== liste[j]) {
          const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
          break;
        }
      }
    }
    return out;
  }

  function neueKarte(vorlage, fassungIndex, stufe) {
    const f = JSON.parse(JSON.stringify(vorlage.fassungen[fassungIndex]));
    return Object.assign(f, {
      vorlageId: vorlage.id,
      kapitel: vorlage.kapitel,
      stufe: vorlage.stufe,
      fassungIndex: fassungIndex,
      bearbeitet: false,
      manuell: false,
      zusatz: 0,
      zaehlerNeu: fassungIndex
    });
  }

  function zeilenVon(karte) {
    return teileVon(karte).reduce((alle, t) => alle.concat(D.aufgabe(t.vorlageId).loesung(t)), []);
  }

  function punkteVon(karte) { return teileVon(karte).reduce((s, t) => s + punkteTeil(t), 0); }
  function summePunkte(liste) { return liste.reduce((s, k) => s + punkteVon(k), 0); }
  function stufenName(st) { return ({ leicht: "Leicht", mittel: "Mittel", schwer: "Schwer" })[st] || st; }
  function kapitelTitel(k) {
    return (k.kapitelListe || [k.kapitel]).map(kapitelName).join(", ");
  }

  function personennummer(beleg) {
    if (!beleg || !beleg.konto) return "";
    return (beleg.konto.startsWith("33") ? "Lieferantennummer: " : "Kundennummer: ") + beleg.konto;
  }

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
    const html = '<div class="beleg"><p class="meta">' + esc(beleg.typ) + " · " + esc(beleg.nr) + " · " + esc(beleg.datum) + "</p>" +
      "<h3>" + esc(beleg.titel) + "</h3>" +
      "<p><strong>" + esc(beleg.von) + "</strong><br>An: " + esc(beleg.an) + "</p>" +
      "<table><thead><tr><th>Pos.</th><th>Bezeichnung</th><th class=\"zahl\">Menge</th><th class=\"zahl\">Einzelpreis</th><th class=\"zahl\">Gesamt</th></tr></thead><tbody>" +
      zeilen + sum + "</tbody></table><p>" + esc(beleg.hinweis || "") + "</p></div>";
    return html + (beleg.konto ? "<p class='personennummer'>" + esc(personennummer(beleg)) + "</p>" : "");
  }

  function teilHtml(t, i, j, editierbar) {
    const attr = editierbar ? ' data-text="' + i + '" data-teil="' + j + '"' + (t.bearbeitet ? ' contenteditable="true"' : "") : "";
    return (editierbar ? '<div class="editierbar"' + attr + ">" + esc(t.text) + "</div>" : '<p class="aufgabentext">' + esc(t.text) + "</p>") +
      (t.beleg ? belegHtml(t.beleg) : "") +
      (t.fall ? '<p class="fall">' + esc(t.fall) + "</p>" : "") +
      rechnungenVon(t).map(r => '<p class="frage">' + esc(r.frage) + " (1 P)</p>").join("");
  }

  function zusammengesetzt(t) {
    const z = zeilenTeil(t);
    if (z.length === 2 && z[0].haben === z[1].haben) {
      return z[0].soll + " " + D.euro(z[0].betrag) + " / " + z[1].soll + " " + D.euro(z[1].betrag) +
        " an " + z[0].haben + " " + D.euro(D.rund(z[0].betrag + z[1].betrag));
    }
    return "";
  }

  function teilLoesungHtml(t) {
    const zeilen = zeilenTeil(t);
    let s = '<div class="loesung">';
    if (zeilen.length) {
      const rows = zeilen.map(z => "<tr><td>" + esc(z.soll) + " " + esc(kontoName(z.soll)) + "</td><td>" + esc(z.haben) + " " + esc(kontoName(z.haben)) + "</td><td>" + D.euro(z.betrag) + "</td></tr>").join("");
      s += "<table><thead><tr><th>Soll</th><th>Haben</th><th>Betrag</th></tr></thead><tbody>" + rows + "</tbody></table>";
      const kurz = zusammengesetzt(t);
      if (kurz) s += '<p class="meta">Zusammengesetzter Buchungssatz: ' + esc(kurz) + "</p>";
    }
    rechnungenVon(t).forEach(r => { s += "<p>" + esc(r.label) + ": € " + D.euro(r.betrag) + "</p>"; });
    return s + '<p class="meta">' + esc(t.hinweis) + "</p></div>";
  }

  function erwartungVon(k) {
    return teileVon(k).map((t, j) => (k.teile ? String.fromCharCode(97 + j) + ") " : "") + t.hinweis).join(" ");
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
    const alle = teileVon(karte);
    const kannLeichter = alle.some(t => t.stufe !== "leicht");
    const kannSchwerer = alle.some(t => t.stufe !== "schwer");
    const knoepfe = [["neu", "Neu erzeugen"]];
    if (kannLeichter) knoepfe.push(["leichter", "Leichter"]);
    if (kannSchwerer) knoepfe.push(["schwerer", "Schwerer"]);
    knoepfe.push(["umformulieren", "Umformulieren"], ["bearbeiten", karte.bearbeitet ? "Bearbeiten beenden" : "Bearbeiten"]);
    const werkzeuge = optionen.ohneWerkzeuge ? "" :
      '<div class="werkzeuge">' + knoepfe.map(b => '<button type="button" class="knopf" data-akt="' + b[0] + '" data-i="' + i + '">' + b[1] + "</button>").join("") + "</div>";
    const foerder = optionen.foerder ? '<p class="foerder"><strong>Hinweis:</strong> ' + esc(FOERDERTEXT) + "</p>" : "";
    const kopf = '<div class="aufgabe-kopf"><h2>Aufgabe ' + (i + 1) + " · " + esc(kapitelTitel(karte)) + '</h2><span class="siegel">Rechenweg und Buchung vom Regelwerk geprüft</span></div>';
    let inhalt = "";
    alle.forEach((t, j) => {
      inhalt += (karte.teile ? '<div class="teil"><h3>' + String.fromCharCode(97 + j) + ") " + punkteVon(t) + " Punkte</h3>" : "");
      inhalt += '<p class="meta">' + esc(t.branche) + " · " + esc(t.wir) + " · " + esc(stufenName(t.stufe)) +
        (karte.teile ? "" : " · " + punkteVon(karte) + " Punkte nach festem Schlüssel") + "</p>";
      inhalt += teilHtml(t, i, j, !optionen.ohneWerkzeuge);
      if (karte.teile) inhalt += "</div>";
    });
    if (karte.teile) inhalt = '<p class="meta">' + punkteVon(karte) + " Punkte nach festem Schlüssel</p>" + inhalt;
    return '<article class="aufgabe">' + kopf + inhalt + foerder + werkzeuge + "</article>";
  }

  function speichereTexte() {
    $$("[data-text]").forEach(el => {
      const i = Number(el.dataset.text);
      const j = Number(el.dataset.teil || 0);
      const t = teileVon(zustand.aufgaben[i])[j];
      if (t) t.text = el.textContent.trim();
    });
  }

  function ergebnis() {
    const ergaenzt = Array.from(new Set(zustand.aufgaben.flatMap(k => teileVon(k)).map(t => t.kapitel).filter(k => !zustand.kapitel.includes(k))));
    main.innerHTML = nav() + '<section aria-labelledby="e-titel">' + kopfErgebnis().replace("<h1>", '<h1 id="e-titel">') +
      '<p class="meta">Gesamt: ' + summePunkte(zustand.aufgaben) + " Punkte</p>" +
      (ergaenzt.length ? '<p class="hinweis">Damit die Aufgaben zur gewählten Schwierigkeit und Dauer passen, wurden Aufgaben aus weiteren Kapiteln ergänzt: ' + esc(ergaenzt.map(kapitelName).join(", ")) + ".</p>" : "") +
      zustand.aufgaben.map((k, i) => aufgabeHtml(k, i)).join("") +
      '<div class="aktionen"><button type="button" class="knopf knopf-primaer" data-nav="fassungen">Weitere Fassungen</button><button type="button" class="knopf" data-nav="export">Word-Vorschau</button></div>' +
      "</section>";
    bindeNav();
    $$("[data-akt]").forEach(b => b.addEventListener("click", () => aktion(b.dataset.akt, Number(b.dataset.i))));
    $$("[data-text][contenteditable=true]").forEach(el => el.addEventListener("input", speichereTexte));
  }

  function aktion(art, i) {
    speichereTexte();
    const karte = zustand.aufgaben[i];
    if (!karte) return;
    if (art === "bearbeiten") {
      karte.bearbeitet = !karte.bearbeitet;
      teileVon(karte).forEach(t => { t.bearbeitet = karte.bearbeitet; });
      ergebnis();
      const el = $('[data-text="' + i + '"]');
      if (karte.bearbeitet && el) el.focus();
      ansage(karte.bearbeitet ? "Der Aufgabentext kann jetzt bearbeitet werden." : "Bearbeiten beendet.");
      return;
    }
    mitLaden(() => {
      const eigene = teileVon(karte);
      const benutzt = new Set(zustand.aufgaben.flatMap(k => teileVon(k)).map(t => D.aufgabe(t.vorlageId).basis));
      const stufen = ["leicht", "mittel", "schwer"];
      const neu = eigene.map(t => {
        const aktuell = D.aufgabe(t.vorlageId);
        let n = null;
        if (art === "neu") {
          // Zuerst eine andere Fassung derselben Vorlage, danach eine andere unbenutzte Vorlage.
          if (t.fassungIndex !== 1) n = neueKarte(aktuell, 1, t.stufe);
          else {
            const andere = poolFuer(t.kapitel, t.stufe).find(a => !benutzt.has(a.basis) && basisPunkte(a) === basisPunkte(aktuell));
            if (andere) {
              benutzt.delete(aktuell.basis);
              benutzt.add(andere.basis);
              n = neueKarte(andere, 0, t.stufe);
            } else n = neueKarte(aktuell, 0, t.stufe);
          }
          n.manuell = t.manuell;
        } else if (art === "umformulieren") {
          n = neueKarte(aktuell, t.fassungIndex === 3 ? 0 : 3, t.stufe);
          n.manuell = t.manuell;
        } else if (art === "leichter" || art === "schwerer") {
          const idx = stufen.indexOf(t.stufe);
          const zielStufe = stufen[Math.max(0, Math.min(2, idx + (art === "leichter" ? -1 : 1)))];
          if (zielStufe === t.stufe) return Object.assign({}, t, { bearbeitet: false });
          let ziel = D.AUFGABEN.find(a => a.basis === aktuell.basis && a.stufe === zielStufe && basisPunkte(a) === basisPunkte(aktuell));
          if (!ziel) {
            const passt = a => a.stufe === zielStufe && basisPunkte(a) === basisPunkte(aktuell) && (a.basis === aktuell.basis || !benutzt.has(a.basis));
            ziel = D.AUFGABEN.find(a => a.kapitel === t.kapitel && passt(a)) || D.AUFGABEN.find(passt);
          }
          if (!ziel) return Object.assign({}, t, { bearbeitet: false });
          benutzt.delete(aktuell.basis);
          benutzt.add(ziel.basis);
          n = neueKarte(ziel, t.fassungIndex === 3 ? 0 : t.fassungIndex, zielStufe);
          n.manuell = zielStufe !== zustand.schwierigkeit;
        }
        if (!n) return t;
        n.zusatz = t.zusatz || 0;
        return n;
      });
      zustand.aufgaben[i] = karte.teile ? gruppeVon(neu) : neu[0];
      ergebnis();
      ansage("Aufgabe " + (i + 1) + " wurde aktualisiert.");
    }, "Aufgabe wird neu zusammengestellt …");
  }

  function fassungsListe(art) {
    if (art === "B") return baueSatz(1, zustand.schwierigkeit, 0);
    if (art === "nach") return baueSatz(2, zustand.schwierigkeit, 0);
    if (art === "foerder") return baueSatz(0, "leicht", 0);
    if (art === "einfach") {
      return baueSatz(0, zustand.schwierigkeit, 0).map(k => {
        teileVon(k).forEach(t => {
          if (D.aufgabe(t.vorlageId).basis === "gwg") return;
          t.text = t.text
            .replace("Die Rechnung wird später bezahlt.", "Der Betrieb bezahlt später.")
            .replace("Berücksichtigen Sie den Rabatt auf der Rechnung.", "Ziehen Sie den Rabatt auf der Rechnung ab.")
            .replace("Buchen Sie die Eingangsrechnung.", "Schreiben Sie diese Rechnung in die Buchhaltung.")
            .replace("Buchen Sie die Ausgangsrechnung.", "Schreiben Sie diese Rechnung in die Buchhaltung.")
            .replace("Buchen Sie den Kassabeleg.", "Schreiben Sie diesen Kassabeleg in die Buchhaltung.")
            .replace("Buchen Sie diesen Vorgang.", "Schreiben Sie die Buchung auf.");
        });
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
      '<p class="lead">Gruppe A und Gruppe B sind gleichwertig: gleiche Kapitel, gleiche Punkte, andere Zahlen und Branchen. Der Nachtermin hat andere Betriebe und Beträge sowie eine andere Reihenfolge. Die Förderfassung und die sprachlich vereinfachte Fassung sind eigene Varianten.</p>' +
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
    teileVon(karte).forEach((t, j) => {
      if (karte.teile) s += '<div class="teil"><h4>' + String.fromCharCode(97 + j) + ") (" + punkteVon(t) + " P)</h4>";
      s += firmaKasten(t);
      s += teilHtml(t, i, j, false);
      if (optionen.foerder) s += '<p class="foerder"><strong>Hinweis:</strong> ' + esc(FOERDERTEXT) + "</p>";
      if (loesung) s += teilLoesungHtml(t);
      else s += '<div class="linien"></div><div class="linien"></div><div class="linien"></div>';
      if (karte.teile) s += "</div>";
    });
    s += "</div>";
    return s;
  }

  function punkteschluesselHtml() {
    return '<div class="sa-aufgabe"><h3>Punkteschlüssel</h3>' +
      "<p>Der Punkteschlüssel folgt festen Regeln und wird nicht von der KI vergeben.</p>" +
      "<ul><li>1 Punkt für jedes richtige Sollkonto.</li><li>1 Punkt für jedes richtige Habenkonto.</li><li>1 Punkt für jeden richtigen Betrag.</li></ul>" +
      "<p>Eine einfache Buchung hat 3 Punkte. Bei einem zusammengesetzten Buchungssatz wie beim Kauf geringwertiger Wirtschaftsgüter werden die beiden Beträge und das gemeinsame Gegenkonto mit seinem Gesamtbetrag gezählt: 6 Punkte. Jede zusätzliche Rechenfrage gibt 1 Punkt für den richtigen Betrag. Folgefehler werden nicht doppelt gezählt, wenn Konto und Betrag erkennbar richtig gemeint sind. Die Lehrkraft entscheidet über die Bewertung.</p></div>";
  }

  function erwartungHtml(liste) {
    return '<div class="sa-aufgabe"><h3>Erwartungshorizont</h3>' +
      liste.map((k, i) => "<p><strong>Aufgabe " + (i + 1) + ":</strong> " + esc(erwartungVon(k)) + " Erwartet werden " + punkteVon(k) + " Punkte.</p>").join("") +
      "</div>";
  }

  function folgematerialHtml(liste) {
    const original = teileVon(liste[0])[0];
    let erste = original;
    if (original) {
      const fi = original.fassungIndex === 0 ? 1 : 0;
      erste = neueKarte(D.aufgabe(original.vorlageId), fi, original.stufe);
    }
    return '<div class="seite"><p class="art">FOLGEMATERIAL</p><h2 class="sa-titel">Übungsblatt, Wiederholung und Nachbesprechung</h2>' +
      '<p class="sub">Rechnungswesen · zum Anschluss an die ' + esc(zustand.format) + "</p>" +
      "<h3>Übungsblatt</h3><p>Üben Sie denselben Geschäftsfall noch einmal mit anderen Beträgen.</p>" +
      (erste ? firmaKasten(erste) + teilHtml(erste, 0, 0, false) : "") +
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
      inhalt = '<div class="seite">' + dokumentKopf(loesung ? "LÖSUNG" : "ANGABE", zustand.format + fassungsZusatz(), summe, gruppeName()) +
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
    return '<w:p><w:pPr>' + jc + '</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>' + b + farbe + '<w:sz w:val="' + sz + '"/></w:rPr><w:t xml:space="preserve">' + String(text).split(String.fromCharCode(10)).map(esc).join("</w:t><w:br/><w:t xml:space='preserve'>") + "</w:t></w:r></w:p>";
  }
  function docxLaden(liste, loesung) {
    const summe = summePunkte(liste);
    let body = wP(loesung ? "LÖSUNG" : "ANGABE", { rechts: true, farbe: "595959" });
    body += wP(zustand.format + fassungsZusatz(), { fett: true, farbe: "1F4E79", gross: true });
    body += wP("Rechnungswesen · " + zustand.kapitel.map(kapitelName).join(", "), { farbe: "555555" });
    if (!loesung) body += wP("Nachname: ___________    Vorname: ___________    Klasse: ________    Gruppe: " + gruppeName() + "    Punkte: ____ / " + summe);
    else body += wP("Lösung · " + summe + " Punkte");
    if (!loesung) body += wP("Dauer: " + zustand.dauer + " Minuten");
    body += wP("Buchen Sie die folgenden Geschäftsfälle. Geben Sie Kontonummer, Kontoname sowie die Vorsteuer oder Umsatzsteuer an.");
    liste.forEach((k, i) => {
      body += wP("Aufgabe " + (i + 1) + " (" + punkteVon(k) + " P)", { fett: true });
      teileVon(k).forEach((t, j) => {
        if (k.teile) body += wP(String.fromCharCode(97 + j) + ") (" + punkteVon(t) + " P)", { fett: true });
        body += wP(t.wir + " · " + t.branche, { farbe: "1F4E79" });
        body += wP(t.text);
        if (t.beleg) {
          const s = D.summen(t.beleg);
          body += wP(t.beleg.titel + " " + t.beleg.nr + " vom " + t.beleg.datum);
          body += wP(t.beleg.von);
          body += wP("An: " + t.beleg.an);
          t.beleg.positionen.forEach((p, n) => body += wP((n + 1) + "  " + p.bez + "   " + p.menge + " × " + D.euro(p.ep) + " = " + D.euro(D.rund(p.menge * p.ep))));
          if (t.beleg.rabatt) body += wP("− " + t.beleg.rabatt + " % Sofortrabatt: − " + D.euro(s.rabatt));
          body += wP("Nettobetrag: " + D.euro(s.netto));
          body += wP("zuzüglich " + t.beleg.ust + " % USt: " + D.euro(s.ust));
          body += wP("Rechnungsbetrag: " + D.euro(s.brutto), { fett: true });
          if (t.beleg.hinweis) body += wP(t.beleg.hinweis);
          if (t.beleg.konto) body += wP(personennummer(t.beleg));
        }
        if (t.fall) body += wP(t.fall);
        rechnungenVon(t).forEach(r => body += wP(r.frage + " (1 P)"));
        if (zustand.fassung === "foerder") body += wP("Hinweis: " + FOERDERTEXT);
        if (loesung) {
          zeilenTeil(t).forEach(z => body += wP(z.soll + " " + kontoName(z.soll) + " an " + z.haben + " " + kontoName(z.haben) + "    " + D.euro(z.betrag)));
          const kurz = zusammengesetzt(t);
          if (kurz) body += wP("Zusammengesetzter Buchungssatz: " + kurz);
          rechnungenVon(t).forEach(r => body += wP(r.label + ": € " + D.euro(r.betrag)));
          body += wP(t.hinweis);
        }
      });
    });
    if (loesung) {
      body += wP("Punkteschlüssel", { fett: true });
      body += wP("Feste Regeln, nicht von der KI vergeben: 1 Punkt für jedes richtige Sollkonto, 1 Punkt für jedes richtige Habenkonto, 1 Punkt für jeden richtigen Betrag. Jede zusätzliche Rechenfrage gibt 1 Punkt für den richtigen Betrag.");
      body += wP("Erwartungshorizont", { fett: true });
      liste.forEach((k, i) => body += wP("Aufgabe " + (i + 1) + ": " + erwartungVon(k)));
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
