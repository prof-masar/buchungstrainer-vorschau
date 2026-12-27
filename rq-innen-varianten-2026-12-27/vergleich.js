/* Vergleichs-Vorschau: drei Innenansichten für Arbeit und Soziales. Lokal, ohne Tracking. */
(function () {
  "use strict";

  var THEMEN = [
    { name: "Arbeitsvertrag und Kündigung", faelle: [["F10", "Schwarz und 50 Stunden"], ["11.4", "Ferialjob nur per Handschlag"], ["11.5", "Der Ferialjob endet am 31. August"], ["11.6", "Entlassen wegen Krankenstand"], ["11.7", "Probezeit: Wie lange?"], ["11.12", "Eine Woche Festival ohne Meldung"], ["11.15", "Gehalt zwei Monate nicht bezahlt"], ["11.17", "Lehrling im dritten Monat"], ["11.18", "Kündigung der Angestellten"]] },
    { name: "Arbeitszeit, Urlaub und Krankenstand", faelle: [["11.8", "Skiunfall und Krankenstand"], ["11.9", "Urlaub einfach angeordnet"], ["11.13", "Überstunden vor Weihnachten"], ["11.14", "Schwanger und gekündigt"], ["11.16", "Papa braucht Pflege"], ["11.19", "Urlaub bei Kündigung"]] },
    { name: "Kollektivvertrag, Betriebsrat und Kammern", faelle: [["11.2", "Der Kollektivvertrag gilt auch für mich"], ["11.3", "Betriebsrat im Restaurant"], ["11.10", "Fünf Jugendliche im Friseursalon"], ["11.11", "Betriebsvereinbarung oder Kollektivvertrag?"], ["12.9", "Praktikantin unter dem Kollektivvertrag"], ["13.11", "AK-Umlage am Gehaltszettel"], ["13.12", "Gewerbe angemeldet, Kammer dabei?"]] },
    { name: "Praktikum: Arbeitszeit und Jugendschutz", faelle: [["12.2", "17 und schon geschützt?"], ["12.3", "Fünf Stunden ohne Pause?"], ["12.4", "Inventur bis 21 Uhr"], ["12.5", "Neun Stunden täglich im Büro"], ["12.10", "Pause schon nach fünf Stunden"], ["12.11", "Servieren bis 22 Uhr?"], ["12.12", "Sonntag im Modegeschäft"], ["12.13", "Prämie für jedes Paket"], ["12.17", "Dienst bis 23 Uhr, Beginn um 8 Uhr?"]] },
    { name: "Praktikum: Zeugnis und Haftung", faelle: [["M3", "Praktikum, aber kein Wort über Geld"], ["12.6", "Zeugnis nach dem Praktikum"], ["12.14", "Schlechte Note im Zeugnis?"], ["12.15", "Gläser am Boden"], ["12.16", "Schaden einfach vom Gehalt abgezogen"], ["12.18", "Versehen mit der Teigmaschine"]] },
    { name: "Sozialversicherung und Leistungen", faelle: [["11.1", "Nebenjob ohne Anmeldung?"], ["13.1", "Sturz auf dem Weg zur Arbeit"], ["13.4", "Sturz auf dem Weg zur Schule"], ["12.7", "Volontärin rutscht aus"], ["12.8", "Pflichtpraktikum mit Gehalt"], ["13.6", "Arbeitslos mit 23"], ["13.7", "Wie viel Pflegegeld für Oma Hermine?"], ["13.8", "Mitversichert bei Papa?"], ["13.13", "Ferialjob und Familienbeihilfe"]] },
    { name: "Gesundheit, Behörden und Gewerbe", faelle: [["F12", "Mirella macht auf"], ["13.2", "Impfung ohne Eltern"], ["13.3", "Papa ruft in der Ordination an"], ["13.5", "Umzug in die erste Wohnung"], ["13.9", "Die Strafverfügung"], ["13.10", "Acht Monate ohne Bescheid"], ["13.14", "Der Brief liegt am Postamt"]] }
  ];
  var FALLZAHL = THEMEN.reduce(function (n, t) { return n + t.faelle.length; }, 0);
  var EINSPRUCH = [
    { titel: "Arbeitsvertrag & Kündigung", kurz: "Dienstvertrag eines Angestellten prüfen" },
    { titel: "Behördenbescheid", kurz: "Strafbescheid prüfen" }
  ];
  var BLITZ = [
    "Bescheid mit falscher Beschwerdefrist",
    "Ferialjob nur mündlich vereinbart",
    "Kündigung im Krankenstand",
    "Alkoholverkauf an einen 17-Jährigen"
  ];
  var GEGNER_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 60c0-12 8-18 18-18s18 6 18 18z" fill="#2f3a4a"/><path d="M28 44h8l-4 14z" fill="#d23b3b"/><circle cx="32" cy="28" r="15" fill="#f1c9a5"/><path d="M17 26c0-12 7-16 15-16s15 4 15 16c-4-4-9-6-15-6s-11 2-15 6z" fill="#4a3a2a"/><circle cx="26" cy="28" r="2.4" fill="#1f2430"/><circle cx="38" cy="28" r="2.4" fill="#1f2430"/><path d="M27 36c3-2 7-2 10 0" stroke="#1f2430" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="20" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><rect x="34" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><path d="M30 27h4" stroke="#1f2430" stroke-width="1.6"/></svg>';
  var SPIEL = "../rq-lernweg-2026-12-27/";

  var buehne = document.getElementById("buehne");
  var sheetHg = document.getElementById("sheet-hg");
  var letzterFokus = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function spielLink(text) {
    var a = el("a", "spiel-link", text || "Im Spiel öffnen");
    a.href = SPIEL;
    return a;
  }

  function schliesseSheet() {
    sheetHg.hidden = true;
    sheetHg.innerHTML = "";
    if (letzterFokus) letzterFokus.focus();
  }

  function oeffneSheet(titel, fuellen) {
    letzterFokus = document.activeElement;
    sheetHg.hidden = false;
    sheetHg.innerHTML = "";
    var sheet = el("div", "sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-labelledby", "sheet-h");
    var zu = el("button", "sheet-zu", "✕");
    zu.type = "button";
    zu.setAttribute("aria-label", "Schließen");
    zu.addEventListener("click", schliesseSheet);
    var h = el("h2", "", titel);
    h.id = "sheet-h";
    sheet.appendChild(zu);
    sheet.appendChild(h);
    fuellen(sheet);
    sheetHg.appendChild(sheet);
    zu.focus();
  }

  sheetHg.addEventListener("click", function (ev) { if (ev.target === sheetHg) schliesseSheet(); });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !sheetHg.hidden) { ev.preventDefault(); schliesseSheet(); }
  });

  function faelleInhalt(sheet) {
    var p = el("p", "sheet-meta", "0 von " + FALLZAHL + " Fällen erledigt · 7 Unterthemen");
    sheet.appendChild(p);
    THEMEN.forEach(function (t) {
      var d = el("details", "thema");
      var s = el("summary", "", t.name + " · " + t.faelle.length + " Fälle");
      d.appendChild(s);
      var ul = el("ul", "fallliste");
      t.faelle.forEach(function (f) {
        var li = el("li");
        li.appendChild(el("span", "fk", f[0]));
        li.appendChild(el("span", "ft", f[1]));
        li.appendChild(el("span", "fs", "Offen"));
        ul.appendChild(li);
      });
      d.appendChild(ul);
      sheet.appendChild(d);
    });
    sheet.appendChild(spielLink("Fälle im Spiel öffnen"));
  }

  function sonderInhalt(sheet) {
    sheet.appendChild(el("p", "sheet-meta", "2 Einspruch!-Akten und 4 Blitz-Fragen"));
    EINSPRUCH.forEach(function (e) {
      var row = el("div", "sonder-zeile");
      row.appendChild(el("strong", "", "Einspruch! · " + e.titel));
      row.appendChild(el("span", "", e.kurz));
      sheet.appendChild(row);
    });
    var bl = el("div", "sonder-zeile");
    bl.appendChild(el("strong", "", "Blitz-Check · 4 Fragen"));
    var ul = el("ul", "mini");
    BLITZ.forEach(function (b) { ul.appendChild(el("li", "", b)); });
    bl.appendChild(ul);
    sheet.appendChild(bl);
    sheet.appendChild(spielLink("Sonderaufgaben im Spiel öffnen"));
  }

  function duellInhalt(sheet) {
    var box = el("div", "duell-box");
    var bild = el("div", "duell-bild");
    bild.innerHTML = GEGNER_SVG;
    var info = el("div");
    info.appendChild(el("p", "duell-name", "Ausreden-Anwalt"));
    info.appendChild(el("p", "sheet-meta", "Gegenseite von Arbeit und Soziales · Noch offen"));
    box.appendChild(bild);
    box.appendChild(info);
    sheet.appendChild(box);
    sheet.appendChild(el("p", "", "Überstunden im Ferialjob? Das machen bei uns alle freiwillig."));
    var start = el("a", "start-btn", "Verhandlung starten");
    start.href = SPIEL;
    sheet.appendChild(start);
  }

  function pin(cls, label, sub, aktion) {
    var b = el("button", "pin " + cls);
    b.type = "button";
    b.setAttribute("aria-label", label + ". " + sub);
    var m = el("span", "pin-med");
    m.setAttribute("aria-hidden", "true");
    var pill = el("span", "pin-pill");
    pill.appendChild(el("strong", "", label));
    pill.appendChild(el("span", "", sub));
    b.appendChild(m);
    b.appendChild(pill);
    b.addEventListener("click", aktion);
    return b;
  }

  function varianteA() {
    var sec = el("section", "raum");
    sec.setAttribute("aria-label", "Illustrierter Raum");
    var bild = el("div", "raum-bild");
    var img = el("img");
    img.src = "bilder/raum.webp";
    img.alt = "Heller Werkstattraum mit Schreibtisch und Akten, Pinnwand und Verhandlungstisch mit goldener Waage";
    bild.appendChild(img);
    bild.appendChild(pin("pin-faelle", "Fälle", "0 von " + FALLZAHL, function () { oeffneSheet("Fälle", faelleInhalt); }));
    bild.appendChild(pin("pin-sonder", "Einspruch! & Blitz-Check", "2 Akten · 4 Fragen", function () { oeffneSheet("Einspruch! & Blitz-Check", sonderInhalt); }));
    bild.appendChild(pin("pin-duell", "Gerichtsverhandlung", "Ausreden-Anwalt", function () { oeffneSheet("Gerichtsverhandlung", duellInhalt); }));
    sec.appendChild(bild);
    return sec;
  }

  function ring(anteil) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", "ring");
    svg.setAttribute("aria-hidden", "true");
    var bg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    bg.setAttribute("cx", "32"); bg.setAttribute("cy", "32"); bg.setAttribute("r", "27"); bg.setAttribute("class", "ring-bg");
    var fg = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    fg.setAttribute("cx", "32"); fg.setAttribute("cy", "32"); fg.setAttribute("r", "27"); fg.setAttribute("class", "ring-fg");
    var u = 2 * Math.PI * 27;
    fg.setAttribute("stroke-dasharray", u.toFixed(2));
    fg.setAttribute("stroke-dashoffset", (u * (1 - anteil)).toFixed(2));
    svg.appendChild(bg); svg.appendChild(fg);
    return svg;
  }

  function varianteB() {
    var sec = el("section", "pfad");
    sec.setAttribute("aria-label", "Level-Pfad im Gebäude");
    var kopf = el("div", "pfad-kopf");
    var img = el("img", "pfad-haus");
    img.src = "bilder/arbeit.webp";
    img.alt = "";
    var t = el("div");
    t.appendChild(el("p", "etappe", "Etappe 5"));
    t.appendChild(el("h1", "", "Arbeit und Soziales"));
    t.appendChild(el("p", "pfad-sub", "0 von " + FALLZAHL + " Fällen · 7 Unterthemen"));
    kopf.appendChild(img);
    kopf.appendChild(t);
    sec.appendChild(kopf);

    var liste = el("ol", "pfad-liste");
    var stationen = THEMEN.map(function (th, i) {
      return { nr: String(i + 1), titel: th.name, sub: th.faelle.length + " Fälle", art: "thema", thema: th, dran: i === 0 };
    });
    stationen.push({ nr: "✦", titel: "Einspruch! & Blitz-Check", sub: "2 Akten · 4 Fragen", art: "sonder" });
    stationen.push({ nr: "⚖", titel: "Finale: Gerichtsverhandlung", sub: "Ausreden-Anwalt", art: "duell" });

    stationen.forEach(function (st, i) {
      var li = el("li", "pfad-station " + (i % 2 ? "rechts" : "links") + (st.dran ? " dran" : ""));
      var btn = el("button", "pfad-knopf");
      btn.type = "button";
      btn.setAttribute("aria-expanded", "false");
      var med = el("span", "med");
      med.appendChild(ring(0));
      med.appendChild(el("span", "med-nr", st.nr));
      var lab = el("span", "pfad-label");
      lab.appendChild(el("strong", "", st.titel));
      lab.appendChild(el("span", "", st.sub));
      btn.appendChild(med);
      btn.appendChild(lab);
      var detail = el("div", "pfad-detail");
      detail.hidden = true;
      if (st.art === "thema") {
        st.thema.faelle.forEach(function (f) {
          var z = el("div", "detail-zeile");
          z.appendChild(el("span", "fk", f[0]));
          z.appendChild(el("span", "", f[1]));
          z.appendChild(el("span", "fs", "Offen"));
          detail.appendChild(z);
        });
      } else if (st.art === "sonder") {
        EINSPRUCH.forEach(function (e) { detail.appendChild(el("div", "detail-zeile", "Einspruch! · " + e.titel)); });
        detail.appendChild(el("div", "detail-zeile", "Blitz-Check · 4 Fragen"));
      } else {
        var box = el("div", "duell-box");
        var bild = el("div", "duell-bild");
        bild.innerHTML = GEGNER_SVG;
        box.appendChild(bild);
        box.appendChild(el("p", "duell-name", "Ausreden-Anwalt · Noch offen"));
        detail.appendChild(box);
      }
      detail.appendChild(spielLink(st.art === "duell" ? "Verhandlung starten" : "Im Spiel öffnen"));
      btn.addEventListener("click", function () {
        var offen = btn.getAttribute("aria-expanded") === "true";
        Array.prototype.forEach.call(liste.querySelectorAll(".pfad-knopf"), function (k) { k.setAttribute("aria-expanded", "false"); });
        Array.prototype.forEach.call(liste.querySelectorAll(".pfad-detail"), function (d) { d.hidden = true; });
        if (!offen) { btn.setAttribute("aria-expanded", "true"); detail.hidden = false; }
      });
      li.appendChild(btn);
      li.appendChild(detail);
      liste.appendChild(li);
    });
    sec.appendChild(liste);
    requestAnimationFrame(function () { zeichnePfad(sec); });
    return sec;
  }

  function zeichnePfad(sec) {
    var alt = sec.querySelector(".pfad-svg");
    if (alt) alt.remove();
    var meds = sec.querySelectorAll(".med");
    if (meds.length < 2) return;
    var box = sec.getBoundingClientRect();
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "pfad-svg");
    svg.setAttribute("aria-hidden", "true");
    var w = Math.round(box.width), h = Math.round(sec.scrollHeight);
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var pts = [];
    Array.prototype.forEach.call(meds, function (m) {
      var r = m.getBoundingClientRect();
      pts.push({ x: r.left - box.left + r.width / 2, y: r.top - box.top + sec.scrollTop + r.height / 2 });
    });
    var d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var my = (a.y + b.y) / 2;
      var bend = (i % 2 ? 1 : -1) * Math.min(46, w * 0.12);
      d += " C " + (a.x + bend).toFixed(1) + " " + my.toFixed(1) + ", " + (b.x - bend).toFixed(1) + " " + my.toFixed(1) + ", " + b.x.toFixed(1) + " " + b.y.toFixed(1);
    }
    [["pfad-rand", d], ["pfad-linie", d]].forEach(function (p) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", p[1]);
      path.setAttribute("class", p[0]);
      svg.appendChild(path);
    });
    sec.insertBefore(svg, sec.querySelector(".pfad-liste"));
  }

  function karteC(icon, titel, sub, aktion) {
    var b = el("button", "c-karte");
    b.type = "button";
    b.appendChild(el("span", "c-icon", icon));
    var t = el("span", "c-text");
    t.appendChild(el("strong", "", titel));
    t.appendChild(el("span", "", sub));
    b.appendChild(t);
    b.addEventListener("click", aktion);
    return b;
  }

  function varianteC() {
    var sec = el("section", "stadt");
    sec.setAttribute("aria-label", "Spiel-Pop-up auf der Stadtkarte");
    var bg = el("div", "stadt-bg");
    bg.setAttribute("aria-hidden", "true");
    sec.appendChild(bg);
    var pop = el("div", "popup");
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "c-h");
    var kopf = el("div", "popup-kopf");
    var img = el("img");
    img.src = "bilder/arbeit.webp";
    img.alt = "";
    var ringBox = el("div", "popup-ring");
    ringBox.appendChild(ring(0));
    ringBox.appendChild(el("span", "popup-ring-text", "0/" + FALLZAHL));
    var titel = el("div");
    titel.appendChild(el("p", "etappe", "Etappe 5"));
    var h = el("h1", "", "Arbeit und Soziales");
    h.id = "c-h";
    titel.appendChild(h);
    titel.appendChild(el("p", "pfad-sub", "0 von " + FALLZAHL + " Fällen erledigt"));
    kopf.appendChild(img);
    kopf.appendChild(titel);
    kopf.appendChild(ringBox);
    pop.appendChild(kopf);
    var grid = el("div", "c-grid");
    grid.appendChild(karteC("📁", "Fälle", "7 Unterthemen · " + FALLZAHL + " Fälle", function () { oeffneSheet("Fälle", faelleInhalt); }));
    grid.appendChild(karteC("✋", "Einspruch!", "2 Akten", function () { oeffneSheet("Einspruch!", function (sheet) {
      EINSPRUCH.forEach(function (e) {
        var row = el("div", "sonder-zeile");
        row.appendChild(el("strong", "", e.titel));
        row.appendChild(el("span", "", e.kurz));
        sheet.appendChild(row);
      });
      sheet.appendChild(spielLink("Einspruch! im Spiel öffnen"));
    }); }));
    grid.appendChild(karteC("⚡", "Blitz-Check", "4 Fragen", function () { oeffneSheet("Blitz-Check", function (sheet) {
      var ul = el("ul", "mini");
      BLITZ.forEach(function (b) { ul.appendChild(el("li", "", b)); });
      sheet.appendChild(ul);
      sheet.appendChild(spielLink("Blitz-Check im Spiel öffnen"));
    }); }));
    grid.appendChild(karteC("", "Gerichtsverhandlung", "Ausreden-Anwalt", function () { oeffneSheet("Gerichtsverhandlung", duellInhalt); }));
    var letzte = grid.lastChild;
    letzte.querySelector(".c-icon").innerHTML = GEGNER_SVG;
    pop.appendChild(grid);
    sec.appendChild(pop);
    return sec;
  }

  function aktuell() {
    var h = (location.hash || "#a").replace("#", "").toLowerCase();
    return h === "b" || h === "c" ? h : "a";
  }

  function zeige() {
    schliesseSheet();
    var v = aktuell();
    ["a", "b", "c"].forEach(function (k) {
      var tab = document.getElementById("tab-" + k);
      var an = k === v;
      tab.setAttribute("aria-selected", an ? "true" : "false");
      tab.tabIndex = an ? 0 : -1;
    });
    buehne.innerHTML = "";
    document.body.className = "var-" + v;
    if (v === "b") buehne.appendChild(varianteB());
    else if (v === "c") buehne.appendChild(varianteC());
    else buehne.appendChild(varianteA());
  }

  Array.prototype.forEach.call(document.querySelectorAll(".tabs button"), function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-var");
      if (location.hash !== "#" + v) location.hash = v;
      else zeige();
    });
  });
  window.addEventListener("hashchange", zeige);
  window.addEventListener("resize", function () {
    var pfad = document.querySelector(".pfad");
    if (pfad) zeichnePfad(pfad);
  });
  if (!location.hash) history.replaceState(null, "", "#a");
  zeige();
})();
