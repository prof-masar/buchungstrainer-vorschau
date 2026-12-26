/* Recht Quest – Kanzlei-Vorschau (26.12.2026)
   Kanzlei-Lernweg, 7 Gerichtsverhandlungen, 6 „Einspruch!“-Akten, 14 Blitz-Fälle, 3 Story-Musterfälle,
   Barrierefreiheit (Schrift, Kontrast, Ruhig-Modus) und kurze „So geht’s“-Tour.
   Kein Tracking, kein externes Netz, Speicherung nur lokal im Browser (localStorage). */
(function () {
  "use strict";
  var app = document.getElementById("app");
  if (!app) return;

  var KEY = "rq_kanzlei_v1";
  var BF_KEY = "rq_kanzlei_bf_v1";

  /* ---------------- Barrierefreiheit ---------------- */
  function ladeBf() {
    var d = { schrift: "normal", kontrast: "normal", ruhig: false };
    try {
      var r = JSON.parse(localStorage.getItem(BF_KEY) || "null");
      if (r && typeof r === "object") {
        if (r.schrift === "gross" || r.schrift === "sehrgross") d.schrift = r.schrift;
        if (r.kontrast === "hoch") d.kontrast = "hoch";
        if (r.ruhig === true) d.ruhig = true;
      }
    } catch (e) { }
    return d;
  }
  function wendeBfAn(bf) {
    var h = document.documentElement;
    h.classList.toggle("kz-schrift-gross", bf.schrift === "gross");
    h.classList.toggle("kz-schrift-sehrgross", bf.schrift === "sehrgross");
    h.classList.toggle("kz-kontrast-hoch", bf.kontrast === "hoch");
    h.classList.toggle("kz-ruhig", !!bf.ruhig);
  }
  function speichereBf(bf) {
    try { localStorage.setItem(BF_KEY, JSON.stringify(bf)); } catch (e) { }
    wendeBfAn(bf);
  }
  wendeBfAn(ladeBf());

  /* ---------------- Speicher & Karriereweg ---------------- */
  var STUFEN = [
    { ab: 0, name: "Praktikant:in" },
    { ab: 80, name: "Rechtsassistent:in" },
    { ab: 180, name: "Junior-Jurist:in" },
    { ab: 320, name: "Partner:in" }
  ];
  function stufeFuer(xp) {
    var idx = 0;
    for (var i = 0; i < STUFEN.length; i++) if (xp >= STUFEN[i].ab) idx = i;
    return { nr: idx + 1, name: STUFEN[idx].name, ab: STUFEN[idx].ab, next: STUFEN[idx + 1] || null };
  }
  function laden() {
    var s = { avatar: "eule", xp: 0, siege: {}, einspruch: {}, muster: {}, blitzBest: 0, letzteStufe: 1 };
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (r && typeof r === "object") {
        if (AVATARE.some(function (a) { return a.id === r.avatar; })) s.avatar = r.avatar;
        if (typeof r.xp === "number" && r.xp >= 0) s.xp = Math.floor(r.xp);
        if (r.siege && typeof r.siege === "object") s.siege = r.siege;
        if (r.einspruch && typeof r.einspruch === "object") s.einspruch = r.einspruch;
        if (r.muster && typeof r.muster === "object") s.muster = r.muster;
        if (typeof r.blitzBest === "number" && r.blitzBest >= 0) s.blitzBest = Math.floor(r.blitzBest);
        if (typeof r.letzteStufe === "number" && r.letzteStufe >= 1) s.letzteStufe = r.letzteStufe;
      }
    } catch (e) { }
    return s;
  }
  function speichern(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }

  var aufstiegHinweis = null;
  function plusXp(n, extraFn) {
    var s = laden();
    var vorher = stufeFuer(s.xp).nr;
    s.xp += n;
    if (extraFn) extraFn(s);
    var nachher = stufeFuer(s.xp);
    if (nachher.nr > vorher) {
      s.letzteStufe = nachher.nr;
      aufstiegHinweis = "Aufstieg in der Kanzlei! Du bist jetzt " + nachher.name + ".";
    }
    speichern(s);
    return s;
  }
  function gesamtSiege(s) {
    var k, c = 0;
    for (k in (s.siege || {})) if (s.siege[k]) c += s.siege[k];
    return c;
  }

  /* ---------------- DOM-Helfer ---------------- */
  function el(tag, attrs, kinder) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kinder || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function svgAus(markup, cls) {
    var w = document.createElement("div");
    w.innerHTML = markup;
    var s = w.firstChild;
    if (cls) s.setAttribute("class", cls);
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    return s;
  }
  function oben() { try { app.focus({ preventScroll: true }); } catch (e) { } window.scrollTo(0, 0); }
  function zurStart() {
    if (typeof window.RQZurStartseite === "function") window.RQZurStartseite();
    else location.reload();
  }
  function ansichtStarten(cls) {
    while (app.firstChild) app.removeChild(app.firstChild);
    app.className = "app view-wide kz-view" + (cls ? " " + cls : "");
  }
  function kopf(titel, zurueckFn, zurueckText) {
    return el("div", { class: "kz-kopf" }, [
      el("button", { class: "btn ghost kz-zurueck", type: "button", text: zurueckText || "← Startseite", onclick: zurueckFn || zurStart }),
      el("h1", { class: "kz-titel", text: titel }),
      el("button", { class: "kz-bf-mini", type: "button", "aria-label": "Barrierefreiheit und Ruhig-Modus öffnen", text: "Aa · Ansicht", onclick: oeffneBfDialog })
    ]);
  }
  function fuss() {
    return el("p", { class: "fussnote", role: "note", text: "Fiktiver Lernfall. Personen und Geschehen sind erfunden. Es gilt österreichisches Recht." });
  }
  function mischen(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var LOB = ["Volltreffer!", "Treffer!", "Stark!", "Richtig erkannt!", "Gut argumentiert!"];
  function lob() { return LOB[Math.floor(Math.random() * LOB.length)]; }

  /* ---------------- Inline-SVGs: Avatare & 7 Rechts-Gegner ---------------- */
  var AVATARE = [
    { id: "eule", name: "Schlaue Eule", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e8e3fb"/><path d="M16 22 20 10l8 7h8l8-7 4 12z" fill="#6b4fb3"/><ellipse cx="32" cy="36" rx="18" ry="19" fill="#7d5fc4"/><ellipse cx="32" cy="41" rx="11" ry="12" fill="#efe9ff"/><circle cx="25" cy="31" r="7" fill="#fff"/><circle cx="39" cy="31" r="7" fill="#fff"/><circle cx="26" cy="31" r="3.2" fill="#1f2430"/><circle cx="38" cy="31" r="3.2" fill="#1f2430"/><path d="M29 38h6l-3 4z" fill="#f0a830"/></svg>' },
    { id: "fuchs", name: "Flinker Fuchs", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#ffe9d6"/><path d="M12 14l14 10H12zM52 14 38 24h14z" fill="#e0762b"/><path d="M12 22c0-4 8-6 20-6s20 2 20 6c0 14-8 30-20 34C20 52 12 36 12 22z" fill="#ef8a3c"/><path d="M18 36c4 8 9 14 14 16 5-2 10-8 14-16-4 4-9 6-14 6s-10-2-14-6z" fill="#fff4ea"/><circle cx="24" cy="31" r="2.8" fill="#1f2430"/><circle cx="40" cy="31" r="2.8" fill="#1f2430"/><ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#1f2430"/></svg>' },
    { id: "dachs", name: "Wacher Dachs", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e6e9ee"/><circle cx="17" cy="18" r="6" fill="#4a4f5a"/><circle cx="47" cy="18" r="6" fill="#4a4f5a"/><ellipse cx="32" cy="36" rx="19" ry="18" fill="#5a606c"/><path d="M32 14c-5 0-7 8-7 20s2 20 7 22c5-2 7-10 7-22s-2-20-7-20z" fill="#f4f5f7"/><path d="M22 20c-3 4-4 10-3 16 3-1 5-6 6-12zM42 20c3 4 4 10 3 16-3-1-5-6-6-12z" fill="#2b2f38"/><circle cx="24" cy="33" r="2.6" fill="#1f2430"/><circle cx="40" cy="33" r="2.6" fill="#1f2430"/><ellipse cx="32" cy="46" rx="3.4" ry="2.6" fill="#1f2430"/></svg>' },
    { id: "specht", name: "Klarer Specht", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e1f1fb"/><path d="M22 14c2-6 18-6 20 0l-2 4H24z" fill="#d23b3b"/><ellipse cx="31" cy="36" rx="17" ry="19" fill="#2f3a4a"/><ellipse cx="31" cy="41" rx="11" ry="12" fill="#f7f3ea"/><path d="M46 34l14 3-14 4z" fill="#8a8f99"/><circle cx="34" cy="31" r="5.5" fill="#fff"/><circle cx="35" cy="31" r="2.6" fill="#1f2430"/><path d="M18 50l-6 8 10-4z" fill="#2f3a4a"/></svg>' }
  ];
  function avatarVon(id) { for (var i = 0; i < AVATARE.length; i++) if (AVATARE[i].id === id) return AVATARE[i]; return AVATARE[0]; }

  var GEGNER = [
    { id: "kobold", name: "Kleingedruckt-Kobold", bereich: "Vertrags- & Konsumentenrecht", themen: [6, 7],
      spruch: "Im Kleingedruckten schließe ich einfach alles aus. Merkst du’s?",
      svg: '<svg viewBox="0 0 64 64"><path d="M10 26 4 14l16 6zM54 26l6-12-16 6z" fill="#5a3fa0"/><circle cx="32" cy="34" r="20" fill="#7d5fc4"/><path d="M20 12l6-8 4 8zM44 12l-6-8-4 8z" fill="#5a3fa0"/><circle cx="25" cy="32" r="5" fill="#fff"/><circle cx="39" cy="32" r="5" fill="#fff"/><circle cx="26" cy="32" r="2.4" fill="#1f2430"/><circle cx="38" cy="32" r="2.4" fill="#1f2430"/><path d="M24 43c5 3 11 3 16 0" stroke="#1f2430" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="40" y="44" width="18" height="14" rx="2" fill="#fff" stroke="#c9c2b4"/><path d="M43 48h12M43 51h12M43 54h8" stroke="#8a8f99" stroke-width="1.2"/></svg>' },
    { id: "fuchs", name: "Fristen-Fuchs", bereich: "Öffentliches Recht & Verfahren", themen: [1, 2, 9, 10, 13],
      spruch: "Zu spät! Jede Frist ist bei mir schon abgelaufen – oder doch nicht?",
      svg: '<svg viewBox="0 0 64 64"><path d="M10 12l14 10H10zM54 12 40 22h14z" fill="#b8561a"/><path d="M10 20c0-4 8-6 22-6s22 2 22 6c0 14-8 30-22 34C18 50 10 34 10 20z" fill="#e0762b"/><path d="M16 34c4 8 10 14 16 16 6-2 12-8 16-16-4 4-10 6-16 6s-12-2-16-6z" fill="#fff4ea"/><circle cx="23" cy="29" r="2.8" fill="#1f2430"/><circle cx="41" cy="29" r="2.8" fill="#1f2430"/><ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#1f2430"/><circle cx="49" cy="48" r="11" fill="#fff" stroke="#3b5bb5" stroke-width="2.5"/><path d="M49 42v6l4 3" stroke="#3b5bb5" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>' },
    { id: "anwalt", name: "Ausreden-Anwalt", bereich: "Arbeits- & Sozialrecht", themen: [11, 12, 13],
      spruch: "Für unbezahlte Überstunden habe ich immer eine Ausrede parat!",
      svg: '<svg viewBox="0 0 64 64"><path d="M14 60c0-12 8-18 18-18s18 6 18 18z" fill="#2f3a4a"/><path d="M28 44h8l-4 14z" fill="#d23b3b"/><circle cx="32" cy="28" r="15" fill="#f1c9a5"/><path d="M17 26c0-12 7-16 15-16s15 4 15 16c-4-4-9-6-15-6s-11 2-15 6z" fill="#4a3a2a"/><circle cx="26" cy="28" r="2.4" fill="#1f2430"/><circle cx="38" cy="28" r="2.4" fill="#1f2430"/><path d="M27 36c3-2 7-2 10 0" stroke="#1f2430" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="20" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><rect x="34" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><path d="M30 27h4" stroke="#1f2430" stroke-width="1.6"/></svg>' },
    { id: "vampir", name: "Vertrags-Vampir", bereich: "Wohnen & Mietrecht", themen: [6, 7], stichwort: /miet|wohnung|kaution|vermieter|makler|befrist|dach|betriebskosten|grundbuch|besitz/i,
      spruch: "Kaution behalten, Schloss tauschen – ein Biss in den Mietvertrag!",
      svg: '<svg viewBox="0 0 64 64"><path d="M8 58 14 26l18 12 18-12 6 32z" fill="#2b2038"/><path d="M14 26l8 16h20l8-16-18 10z" fill="#8b2036"/><circle cx="32" cy="29" r="15" fill="#efe9f4"/><path d="M17 25c2-11 10-15 15-15s13 4 15 15l-8-4-7 6-7-6z" fill="#20192b"/><circle cx="26" cy="28" r="2.6" fill="#1f2430"/><circle cx="38" cy="28" r="2.6" fill="#1f2430"/><path d="M26 36h12" stroke="#1f2430" stroke-width="2"/><path d="M28 36l2 5 2-5M34 36l2 5 2-5" fill="#fff"/></svg>' },
    { id: "drache", name: "Paragrafen-Drache", bereich: "Straf- & Jugendrecht", themen: [8],
      spruch: "Ich speie harte Strafen – kennst du das Strafrecht wirklich genau?",
      svg: '<svg viewBox="0 0 64 64"><path d="M16 14 10 4l12 6zM48 14l6-10-12 6z" fill="#c58a12"/><circle cx="32" cy="34" r="20" fill="#2d7a57"/><ellipse cx="32" cy="40" rx="13" ry="10" fill="#a8dec0"/><circle cx="24" cy="29" r="4.5" fill="#fff3c4"/><circle cx="40" cy="29" r="4.5" fill="#fff3c4"/><ellipse cx="24" cy="29" rx="1.6" ry="3.4" fill="#1f2430"/><ellipse cx="40" cy="29" rx="1.6" ry="3.4" fill="#1f2430"/><circle cx="28" cy="38" r="1.8" fill="#1f4d37"/><circle cx="36" cy="38" r="1.8" fill="#1f4d37"/><path d="M23 44c5 3 13 3 18 0" stroke="#1f4d37" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' },
    { id: "krake", name: "Klick-Krake", bereich: "Recht im Internet", themen: [14],
      spruch: "Acht Arme, null Impressum und alle Cookies an! Stoppst du mich?",
      svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="26" r="18" fill="#3a6ea5"/><path d="M14 38c-4 8-2 16 4 18M22 41c-2 9 0 16 4 18M32 42v17M42 41c2 9 0 16-4 18M50 38c4 8 2 16-4 18" stroke="#3a6ea5" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="25" cy="26" r="5" fill="#fff"/><circle cx="39" cy="26" r="5" fill="#fff"/><circle cx="26" cy="26" r="2.4" fill="#1f2430"/><circle cx="38" cy="26" r="2.4" fill="#1f2430"/><path d="M27 34c3 2 7 2 10 0" stroke="#1f2430" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' },
    { id: "sphinx", name: "Justitia-Sphinx", bereich: "Gemischte Endverhandlung · alle Bereiche", themen: null,
      spruch: "Alle Rechtsgebiete auf einmal. Besteht deine Kanzlei die Prüfung?",
      svg: '<svg viewBox="0 0 64 64"><path d="M14 54 18 22h28l4 32z" fill="#c58a12"/><path d="M18 22h28l2 8H16zM15 36h34l1 6H14z" fill="#2f4f7f"/><circle cx="32" cy="28" r="13" fill="#f3d6a4"/><path d="M24 14h16l-8-8z" fill="#c58a12"/><circle cx="27" cy="27" r="2.2" fill="#1f2430"/><circle cx="37" cy="27" r="2.2" fill="#1f2430"/><path d="M28 34c2.5 1.5 5.5 1.5 8 0" stroke="#1f2430" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>' }
  ];
  function gegnerVon(id) { for (var i = 0; i < GEGNER.length; i++) if (GEGNER[i].id === id) return GEGNER[i]; return GEGNER[0]; }
  var DEZERNAT_GEGNER = ["fuchs", "sphinx", "kobold", "fuchs", "anwalt", "drache", "krake"];

  function herzen(n, max, cls) {
    var box = el("span", { class: "kz-herzen " + (cls || ""), role: "img", "aria-label": n + " von " + max + " Herzen" });
    for (var i = 0; i < max; i++) box.appendChild(el("span", { class: "kz-herz" + (i < n ? "" : " leer"), "aria-hidden": "true", text: i < n ? "♥" : "♡" }));
    return box;
  }

  /* ---------------- Barrierefreiheit-Dialog ---------------- */
  function oeffneBfDialog() {
    var alt = document.getElementById("kz-bf-overlay");
    if (alt) alt.remove();
    var bf = ladeBf();
    function schließen() { ov.remove(); }
    var ov = el("div", { class: "kz-overlay", id: "kz-bf-overlay", role: "dialog", "aria-modal": "true", "aria-labelledby": "kz-bf-h",
      onclick: function (e) { if (e.target === ov) schließen(); } });
    var dlg = el("div", { class: "kz-dialog" });
    dlg.appendChild(el("div", { class: "kz-dlg-kopf" }, [
      el("h2", { id: "kz-bf-h", text: "Ansicht & Barrierefreiheit" }),
      el("button", { class: "btn ghost", type: "button", text: "✕ Schließen", onclick: schließen })
    ]));

    function gruppe(titel, key, opten) {
      var g = el("div", { class: "kz-bf-gruppe" });
      g.appendChild(el("p", { class: "kz-bf-label", text: titel }));
      var row = el("div", { class: "kz-bf-row", role: "group", "aria-label": titel });
      opten.forEach(function (o) {
        var b = el("button", { type: "button", class: "kz-bf-opt" + (bf[key] === o[0] ? " aktiv" : ""), "data-bf": key + "-" + o[0], "aria-pressed": bf[key] === o[0] ? "true" : "false", text: o[1],
          onclick: function () {
            bf[key] = o[0];
            speichereBf(bf);
            Array.prototype.forEach.call(row.children, function (c) {
              var on = c === b;
              c.classList.toggle("aktiv", on);
              c.setAttribute("aria-pressed", on ? "true" : "false");
            });
          } });
        row.appendChild(b);
      });
      g.appendChild(row);
      return g;
    }

    dlg.appendChild(gruppe("Schriftgröße", "schrift", [["normal", "Normal"], ["gross", "Groß"], ["sehrgross", "Sehr groß"]]));
    dlg.appendChild(gruppe("Kontrast", "kontrast", [["normal", "Normal"], ["hoch", "Hoher Kontrast"]]));
    dlg.appendChild(gruppe("Bewegung & Effekte", "ruhig", [[false, "Standard"], [true, "Ruhig-Modus (ohne Animationen)"]]));
    dlg.appendChild(el("p", { class: "muted small", text: "Deine Einstellungen werden nur auf diesem Gerät gespeichert." }));
    ov.appendChild(dlg);
    document.body.appendChild(ov);
    var first = dlg.querySelector("button");
    if (first) first.focus();
  }

  /* ---------------- „So geht’s“-Tour ---------------- */
  var TOUR_SCHRITTE = [
    { sel: ".kz-rang", titel: "1 · Deine Kanzlei & dein Avatar", text: "Wähle deinen Avatar und steige mit XP von Praktikant:in bis Partner:in auf. Alles bleibt lokal auf deinem Gerät gespeichert." },
    { sel: '[data-kz="duell"]', titel: "2 · Gerichtsverhandlung", text: "Tritt im Duell gegen 7 Rechts-Gegner an. Du hast 4 Herzen, die Gegenseite 5 – verhandelt wird bis zur Entscheidung." },
    { sel: '[data-kz="einspruch"]', titel: "3 · „Einspruch!“ – Akten-Prüfung", text: "Prüfe 6 Alltagsdokumente (AGB, Chat, Vertrag, Mahnung, Abo, Bescheid) und tippe die rechtswidrige Stelle direkt an." },
    { sel: '[data-kz="blitz"]', titel: "4 · Blitz-Runde & Story-Musterfälle", text: "Entscheide 14 Mini-Fälle im Tempo mit Serien-Zähler oder löse 3 Story-Fälle mit Rollenwechsel und „Neuer Beweis!“." },
    { sel: ".kz-kopf-werkzeuge", titel: "5 · Barrierefreiheit & Lehrkraft-Vorschau", text: "Hier stellst du Schriftgröße, Kontrast und den Ruhig-Modus ein – und Lehrkräfte öffnen direkt die Beamer- & Lösungsansicht." },
    { sel: ".g-grid", titel: "6 · Alle 7 Kanzlei-Dezernate", text: "Alle rund 235 Recht-Quest-Fälle bleiben frei wählbar – mit 1–3 Sternen pro Dezernat und direktem Verhandlungs-Button." }
  ];
  function starteTour() {
    var i = 0;
    var alt = document.getElementById("kz-tour-overlay");
    if (alt) alt.remove();
    function markeWeg() {
      Array.prototype.forEach.call(document.querySelectorAll(".kz-tour-ziel"), function (n) { n.classList.remove("kz-tour-ziel"); });
    }
    var ov = el("div", { class: "kz-tour-wrap", id: "kz-tour-overlay", role: "dialog", "aria-modal": "false", "aria-labelledby": "kz-tour-h" });
    var box = el("div", { class: "kz-tour-box" });
    ov.appendChild(box);
    document.body.appendChild(ov);

    function zeichne() {
      markeWeg();
      var st = TOUR_SCHRITTE[i];
      var ziel = document.querySelector(st.sel);
      if (ziel) {
        ziel.classList.add("kz-tour-ziel");
        try { ziel.scrollIntoView({ behavior: ladeBf().ruhig ? "auto" : "smooth", block: "center" }); } catch (e) { }
      }
      while (box.firstChild) box.removeChild(box.firstChild);
      box.appendChild(el("div", { class: "kz-tour-top" }, [
        el("span", { class: "kz-tour-nr", text: "Schritt " + (i + 1) + " von " + TOUR_SCHRITTE.length }),
        el("button", { class: "btn ghost", type: "button", text: "✕ Beenden", onclick: beenden })
      ]));
      box.appendChild(el("h2", { id: "kz-tour-h", text: st.titel }));
      box.appendChild(el("p", { text: st.text }));
      box.appendChild(el("div", { class: "kz-tour-knoepfe" }, [
        i > 0 ? el("button", { class: "btn ghost", type: "button", text: "← Zurück", onclick: function () { i--; zeichne(); } }) : null,
        i < TOUR_SCHRITTE.length - 1
          ? el("button", { class: "btn primary", type: "button", text: "Weiter →", onclick: function () { i++; zeichne(); } })
          : el("button", { class: "btn primary", type: "button", text: "Verstanden!", onclick: beenden })
      ]));
    }
    function beenden() { markeWeg(); ov.remove(); }
    zeichne();
  }

  /* ---------------- Startseite: Kanzlei-Lernweg + 4 Modi + Dezernate ---------------- */
  var wahlOffen = false;
  function nachStart() {
    if (app.querySelector(".kz-start")) return;
    var s = laden(), av = avatarVon(s.avatar), st = stufeFuer(s.xp);

    /* Kopfzeile erweitern: So geht's, Barrierefreiheit, Lehrkraft/Beamer */
    var top = app.querySelector("header.top");
    if (top && !top.querySelector(".kz-kopf-werkzeuge")) {
      var tools = el("div", { class: "kz-kopf-werkzeuge" }, [
        el("button", { class: "kz-tour-pille", type: "button", text: "So geht’s", onclick: starteTour }),
        el("button", { class: "kz-bf-pille", type: "button", text: "Aa · Ansicht", "aria-label": "Barrierefreiheit und Ruhig-Modus öffnen", onclick: oeffneBfDialog }),
        el("a", { class: "kz-lehrer-link", href: "lehrerversion.html", text: "Lehrkraft / Beamer" })
      ]);
      top.appendChild(tools);
    }

    var box = el("section", { class: "kz-start", "aria-labelledby": "kz-start-h" });

    /* Stufenaufstieg-Banner falls gerade erreicht */
    if (aufstiegHinweis) {
      var msg = aufstiegHinweis;
      aufstiegHinweis = null;
      box.appendChild(el("div", { class: "kz-aufstieg", role: "status" }, [
        el("span", { text: "🎉 " + msg })
      ]));
    }

    /* Kanzlei-Karriere-Karte */
    var anteil = st.next ? Math.min(100, Math.round(100 * (s.xp - st.ab) / (st.next.ab - st.ab))) : 100;
    var pfad = el("div", { class: "kz-pfad", "aria-label": "Kanzlei-Karriereweg" });
    STUFEN.forEach(function (et, idx) {
      var aktiv = idx + 1 === st.nr, geschafft = idx + 1 < st.nr;
      pfad.appendChild(el("span", { class: "kz-etappe" + (aktiv ? " aktiv" : geschafft ? " geschafft" : ""), text: (geschafft ? "✓ " : "") + et.name }));
    });
    var siege = gesamtSiege(s);
    var karte = el("div", { class: "kz-rang" }, [
      el("button", { class: "kz-avatar-knopf", type: "button", "aria-expanded": wahlOffen ? "true" : "false", "aria-controls": "kz-avatarwahl",
        "aria-label": "Dein Avatar: " + av.name + ". Antippen zum Wechseln.", onclick: function () { wahlOffen = !wahlOffen; zurStart(); } },
        [svgAus(av.svg, "kz-avatar"), el("span", { class: "kz-avatar-hint", text: "wechseln" })]),
      el("div", { class: "kz-rang-text" }, [
        el("p", { class: "kz-rang-name" }, [el("b", { text: av.name }), " · ", el("span", { class: "kz-stufe-badge", text: st.name })]),
        pfad,
        el("div", { class: "kz-rang-bar", "aria-hidden": "true" }, [el("span", { style: "width:" + anteil + "%" })]),
        el("p", { class: "kz-rang-xp", text: s.xp + " Kanzlei-XP" + (st.next ? " · noch " + (st.next.ab - s.xp) + " XP bis " + st.next.name : " · höchste Kanzlei-Stufe erreicht") + (siege ? " · " + siege + (siege === 1 ? " Verhandlung gewonnen" : " Verhandlungen gewonnen") : "") })
      ])
    ]);
    box.appendChild(karte);

    if (wahlOffen) {
      var wahl = el("div", { class: "kz-avatarwahl", id: "kz-avatarwahl", role: "group", "aria-label": "Avatar wählen" });
      AVATARE.forEach(function (a) {
        wahl.appendChild(el("button", { class: "kz-avatarwahl-k" + (a.id === s.avatar ? " aktiv" : ""), type: "button", "aria-pressed": a.id === s.avatar ? "true" : "false",
          onclick: function () { var t = laden(); t.avatar = a.id; speichern(t); wahlOffen = false; zurStart(); } },
          [svgAus(a.svg, "kz-avatar klein"), el("span", { text: a.name })]));
      });
      box.appendChild(wahl);
    }

    /* 4 neue Spielmodi */
    box.appendChild(el("h2", { id: "kz-start-h", class: "kz-start-h", text: "Deine Kanzlei-Modi" }));
    var einspruchFertig = Object.keys(s.einspruch || {}).length;
    var musterFertig = Object.keys(s.muster || {}).length;
    var grid = el("div", { class: "kz-modi" });
    grid.appendChild(modusKarte("duell", "⚖️", "Gerichtsverhandlung", "7 Rechts-Gegner im Duell mit Herzen, Sieg- & Niederlage-Finale.", siege ? siege + " Siege" : "7 Gegner", function () { renderDuellWahl(); }));
    grid.appendChild(modusKarte("einspruch", "✋", "„Einspruch!“ – Akten-Prüfung", "6 Alltagsdokumente: Tippe die rechtswidrige Stelle direkt an.", einspruchFertig + " / " + DOKS.length + " gelöst", function () { renderEinspruchWahl(); }));
    grid.appendChild(modusKarte("blitz", "⚡", "Blitz-Runde", "14 Mini-Fälle mit Serien-Zähler: wirksam/unwirksam, zulässig/unzulässig.", s.blitzBest ? "Bestwert: " + s.blitzBest + "/14" : "14 Fälle", function () { blitzStart(); }));
    grid.appendChild(modusKarte("muster", "🔎", "Story-Musterfälle", "3 Fälle in 3 Schritten mit Rollenwechsel und „Neuer Beweis!“.", musterFertig + " / " + MUSTER_LISTE.length + " gelöst", function () { renderMusterWahl(); }));
    box.appendChild(grid);

    if (top && top.nextSibling) app.insertBefore(box, top.nextSibling);
    else app.insertBefore(box, app.firstChild);

    /* 7 bestehende Bereiche als Kanzlei-Dezernate aufwerten (1–3 Sterne + direkter Verhandlungs-Einstieg) */
    var introH = app.querySelector(".g-intro h2");
    if (introH) introH.textContent = "Deine 7 Kanzlei-Dezernate";
    var karten = app.querySelectorAll(".g-grid > .g-card");
    Array.prototype.forEach.call(karten, function (card, idx) {
      var gid = DEZERNAT_GEGNER[idx] || "sphinx";
      var g = gegnerVon(gid);
      var countTxt = (card.querySelector(".g-count b") || {}).textContent || "0 von 1";
      var m = /(d+)s+vons+(d+)/.exec(countTxt);
      var erledigt = m ? parseInt(m[1], 10) : 0, ges = m ? parseInt(m[2], 10) : 1;
      var q = ges ? erledigt / ges : 0;
      var hatSieg = !!(s.siege && s.siege[gid]);
      var sterne = (q >= 0.66 || (hatSieg && q >= 0.3)) ? 3 : (q >= 0.33 || hatSieg) ? 2 : erledigt > 0 ? 1 : 0;

      var meta = card.querySelector(".g-meta");
      if (meta && !card.querySelector(".kz-dez-sterne")) {
        var stBox = el("span", { class: "kz-dez-sterne", "aria-label": sterne + " von 3 Sternen in diesem Dezernat" });
        for (var k = 0; k < 3; k++) stBox.appendChild(el("span", { class: k < sterne ? "voll" : "", "aria-hidden": "true", text: "★" }));
        meta.insertBefore(stBox, meta.firstChild);
      }
      /* Valider Wrapper ohne verschachtelten Button */
      var wrap = el("div", { class: "kz-dez-wrap" + (card.classList.contains("wide") ? " wide" : "") });
      card.parentNode.insertBefore(wrap, card);
      wrap.appendChild(card);
      wrap.appendChild(el("button", { class: "kz-dez-duell", type: "button", "data-dez-gegner": gid,
        text: "⚖️ Verhandlung: " + g.name,
        onclick: function () { duellStart(gid); oben(); } }));
    });
  }

  function modusKarte(id, icon, titel, text, badge, fn) {
    return el("button", { class: "kz-modus kz-modus-" + id, type: "button", "data-kz": id, onclick: function () { fn(); oben(); } }, [
      el("span", { class: "kz-modus-icon", "aria-hidden": "true", text: icon }),
      el("span", { class: "kz-modus-text" }, [
        el("span", { class: "kz-modus-kopf" }, [el("span", { class: "kz-modus-titel", text: titel }), el("span", { class: "kz-modus-badge", text: badge })]),
        el("span", { class: "kz-modus-sub", text: text })
      ])
    ]);
  }

  /* ---------------- A. Gerichtsverhandlung (7 Gegner) ---------------- */
  function fragenPool(g) {
    var alle = Array.isArray(window.KURZFAELLE) ? window.KURZFAELLE : [];
    var pool = [];
    function sammeln(mitStichwort) {
      var res = [];
      alle.forEach(function (f) {
        if (!f || f.typ !== "kurzfall" || !Array.isArray(f.schritte)) return;
        if (g.themen && g.themen.indexOf(f.thema_nr) < 0) return;
        if (mitStichwort && g.stichwort && !g.stichwort.test((f.titel || "") + " " + (f.einleitung || ""))) return;
        f.schritte.forEach(function (st, i) {
          if (!st || !Array.isArray(st.optionen) || !st.optionen.some(function (o) { return o.richtig; })) return;
          res.push({ titel: f.titel, kennung: f.kennung, nr: i + 1, gesamt: f.schritte.length,
            lage: i === 0 ? (f.einleitung || "") : (st.zusatz || ""), frage: st.text || "", optionen: st.optionen });
        });
      });
      return res;
    }
    pool = sammeln(true);
    if (pool.length < 10 && g.stichwort) pool = sammeln(false);
    return pool;
  }

  function renderDuellWahl() {
    ansichtStarten();
    var s = laden(), av = avatarVon(s.avatar);
    app.appendChild(kopf("Gerichtsverhandlung"));
    app.appendChild(el("p", { class: "kz-lead", text: "Wähle deine Gegenseite aus 7 Rechts-Gegnern. Du hast 4 Herzen, die Gegenseite hat 5. Jede richtige Antwort kostet die Gegenseite 1 Herz, jeder Fehler kostet dich 1 Herz. Das Duell läuft bis zur Entscheidung." }));
    var grid = el("div", { class: "kz-gegner-grid" });
    GEGNER.forEach(function (g) {
      var gew = (s.siege && s.siege[g.id]) || 0;
      grid.appendChild(el("button", { class: "kz-gegner", type: "button", "data-gegner": g.id, onclick: function () { duellStart(g.id); oben(); } }, [
        svgAus(g.svg, "kz-gegner-bild"),
        el("span", { class: "kz-gegner-name", text: g.name }),
        el("span", { class: "kz-gegner-bereich", text: g.bereich }),
        el("span", { class: "kz-gegner-spruch", text: "„" + g.spruch + "“" }),
        el("span", { class: "kz-gegner-los", text: gew ? "✓ " + gew + "× besiegt · Nochmal" : "Verhandlung beginnen" })
      ]));
    });
    app.appendChild(grid);
    app.appendChild(el("p", { class: "muted small", text: "Du trittst an als " + av.name + ". Die Fragen stammen aus den echten Recht-Quest-Kurzfällen." }));
    app.appendChild(fuss());
  }

  var D = null;
  function duellStart(gid) {
    var g = gegnerVon(gid);
    D = { g: g, pool: mischen(fragenPool(g)), pos: 0, spieler: 4, gegner: 5, frageNr: 0, richtig: 0, beantwortet: false };
    if (!D.pool.length) { renderDuellWahl(); return; }
    renderDuell();
  }
  function duellFrage() {
    if (D.pos >= D.pool.length) { D.pool = mischen(D.pool); D.pos = 0; }
    return D.pool[D.pos];
  }
  function duellLeiste() {
    var s = laden(), av = avatarVon(s.avatar), g = D.g;
    return el("div", { class: "kz-duell" + (D.treffer === "gegner" ? " treffer-gegner" : "") + (D.treffer === "spieler" ? " treffer-spieler" : ""), "data-frage": D.frageNr }, [
      el("div", { class: "kz-duell-seite" }, [
        svgAus(av.svg, "kz-duell-bild"),
        el("div", {}, [el("p", { class: "kz-duell-name", text: av.name }), herzen(D.spieler, 4, "spieler")])
      ]),
      el("span", { class: "kz-vs", "aria-hidden": "true", text: "VS" }),
      el("div", { class: "kz-duell-seite rechts" }, [
        el("div", {}, [el("p", { class: "kz-duell-name", text: g.name }), herzen(D.gegner, 5, "gegner"), el("span", { class: "kz-glaub", text: "Glaubwürdigkeit" })]),
        svgAus(g.svg, "kz-duell-bild")
      ])
    ]);
  }
  function renderDuell() {
    ansichtStarten("kz-duell-view");
    D.frageNr++;
    D.beantwortet = false;
    var f = duellFrage();
    app.appendChild(kopf("Gerichtsverhandlung", renderDuellWahl, "← Gegenseite wählen"));
    app.appendChild(duellLeiste());
    var karte = el("section", { class: "kz-karte" });
    karte.appendChild(el("p", { class: "kz-fallzeile", text: "Fall " + f.kennung + " · " + f.titel + (f.gesamt > 1 ? " · Teil " + f.nr : "") + " · Frage " + D.frageNr }));
    if (f.lage) karte.appendChild(el("p", { class: "kz-lage", text: f.lage }));
    karte.appendChild(el("p", { class: "kz-frage" }, [el("b", { text: f.frage })]));
    var opts = el("div", { class: "kz-opts", role: "group", "aria-label": "Antworten" });
    mischen(f.optionen).forEach(function (o) {
      opts.appendChild(el("button", { class: "opt kz-opt", type: "button", "data-richtig": o.richtig ? "1" : "0", text: o.text, onclick: function (ev) { duellAntwort(o, ev.currentTarget, opts); } }));
    });
    karte.appendChild(opts);
    karte.appendChild(el("div", { class: "kz-feedback", id: "kz-feedback", "aria-live": "polite" }));
    app.appendChild(karte);
  }
  function duellAntwort(o, btn, opts) {
    if (D.beantwortet) return;
    D.beantwortet = true;
    var richtig = !!o.richtig;
    Array.prototype.forEach.call(opts.children, function (b) {
      b.disabled = true;
      if (b.getAttribute("data-richtig") === "1") b.classList.add("right");
    });
    if (!richtig) btn.classList.add("wrong");
    if (richtig) { D.gegner--; D.richtig++; } else { D.spieler--; }
    D.treffer = richtig ? "gegner" : "spieler";
    var leiste = app.querySelector(".kz-duell");
    if (leiste) leiste.parentNode.replaceChild(duellLeiste(), leiste);
    D.treffer = null;
    var fb = document.getElementById("kz-feedback");
    fb.className = "kz-feedback " + (richtig ? "ok" : "nok");
    fb.appendChild(el("p", { class: "kz-fb-kopf", text: richtig ? lob() + " " + D.g.name + " verliert 1 Herz." : "Leider nicht richtig. Du verlierst 1 Herz." }));
    fb.appendChild(el("p", { class: "kz-fb-text", text: o.feedback || "" }));
    var ende = D.spieler <= 0 || D.gegner <= 0;
    var weiter = el("button", { class: "btn primary kz-weiter", type: "button", text: ende ? "Zum Urteil" : "Nächste Frage", onclick: function () {
      if (ende) { renderDuellEnde(D.gegner <= 0); oben(); }
      else { D.pos++; renderDuell(); oben(); }
    } });
    fb.appendChild(weiter);
    weiter.focus({ preventScroll: true });
  }
  function renderDuellEnde(sieg) {
    ansichtStarten();
    var av = avatarVon(laden().avatar);
    var xp = sieg ? 35 : 10;
    plusXp(xp, function (s) { if (sieg) s.siege[D.g.id] = (s.siege[D.g.id] || 0) + 1; });
    app.appendChild(kopf("Gerichtsverhandlung", renderDuellWahl, "← Gegenseite wählen"));

    var sterneZahl = sieg ? (D.spieler >= 4 ? 3 : D.spieler >= 2 ? 2 : 1) : 0;
    var buehne = el("section", { class: "kz-ende " + (sieg ? "sieg" : "niederlage"), "data-ergebnis": sieg ? "sieg" : "niederlage" });

    if (sieg) {
      /* Gold-Konfetti/Funken */
      var funken = el("div", { class: "kz-funken", "aria-hidden": "true" });
      for (var f = 0; f < 10; f++) funken.appendChild(el("span", { class: "kz-funke f" + f }));
      buehne.appendChild(funken);
    }

    var figSpieler = el("div", { class: "kz-ende-figur " + (sieg ? "spieler-sieg" : "spieler-ko") }, [
      sieg ? svgAus('<svg viewBox="0 0 48 26"><path d="M4 22 8 6l10 9 6-11 6 11 10-9 4 16z" fill="#e5a91a" stroke="#9e6d08" stroke-width="2"/></svg>', "kz-krone") : null,
      !sieg ? el("div", { class: "kz-kreis-sterne", "aria-hidden": "true" }, [el("span", { text: "★" }), el("span", { text: "✦" }), el("span", { text: "★" })]) : null,
      svgAus(av.svg, "kz-ende-bild"),
      herzen(D.spieler, 4)
    ]);
    var figGegner = el("div", { class: "kz-ende-figur " + (sieg ? "gegner-ko" : "gegner-sieg") }, [
      svgAus(D.g.svg, "kz-ende-bild"),
      herzen(D.gegner, 5)
    ]);
    buehne.appendChild(el("div", { class: "kz-ende-bilder" }, [figSpieler, figGegner]));

    if (sieg) {
      var stSvg = el("div", { class: "kz-sieges-sterne", role: "img", "aria-label": sterneZahl + " von 3 Sternen" });
      for (var st = 0; st < 3; st++) {
        stSvg.appendChild(svgAus('<svg viewBox="0 0 36 36"><path d="M18 3l4.6 9.3 10.3 1.5-7.4 7.2 1.8 10.2L18 26.4l-9.3 4.8 1.8-10.2-7.4-7.2 10.3-1.5z" fill="' + (st < sterneZahl ? "#e5a91a" : "#d8d3c8") + '"/></svg>', "kz-s-stern" + (st < sterneZahl ? " voll" : "")));
      }
      buehne.appendChild(stSvg);
    } else {
      /* Zersplitterndes letztes Herz */
      buehne.appendChild(el("div", { class: "kz-herz-bruch", "aria-hidden": "true" }, [
        el("span", { class: "kz-hb-links", text: "♥" }),
        el("span", { class: "kz-hb-rechts", text: "♥" }),
        el("span", { class: "kz-hb-splitter s1" }),
        el("span", { class: "kz-hb-splitter s2" }),
        el("span", { class: "kz-hb-splitter s3" })
      ]));
    }

    buehne.appendChild(el("h2", { class: "kz-ende-titel", text: sieg ? "Verhandlung gewonnen!" : "Diesmal hat die Gegenseite gewonnen." }));
    buehne.appendChild(el("p", { text: sieg ? D.g.name + " hat keine Glaubwürdigkeit mehr. Deine Kanzlei hat stark argumentiert!" : "Dein letztes Herz ist weg. Lies die Begründungen nach und geh sofort in die nächste Runde." }));
    buehne.appendChild(el("p", { class: "kz-xp-pille", text: D.richtig + " richtige " + (D.richtig === 1 ? "Antwort" : "Antworten") + " in " + D.frageNr + " Fragen · +" + xp + " XP" }));
    buehne.appendChild(el("div", { class: "kz-ende-knoepfe" }, [
      el("button", { class: "btn primary", type: "button", text: "Nochmal gegen " + D.g.name, onclick: function () { duellStart(D.g.id); oben(); } }),
      el("button", { class: "btn ghost", type: "button", text: "Andere Gegenseite", onclick: function () { renderDuellWahl(); oben(); } }),
      el("button", { class: "btn ghost", type: "button", text: "Zur Startseite", onclick: zurStart })
    ]));
    app.appendChild(buehne);
  }

  /* ---------------- B. „Einspruch!“ – 6 Alltagsdokumente ---------------- */
  var DOKS = [
    { id: "agb", titel: "Online-Shop AGB", kurz: "Elektronik-Shop: Gewährleistung einfach ausgeschlossen?",
      auftrag: "Du hast im Onlineshop Kopfhörer bestellt. Tippe die rechtswidrige Klausel an.",
      art: "dok", kopfzeile: "TechnikWelt Online-Shop · Allgemeine Geschäftsbedingungen",
      teile: [
        { t: "1. Geltungsbereich: Diese Bedingungen gelten für alle Bestellungen in unserem Onlineshop." },
        { t: "2. Preise: Alle Preise sind in Euro angegeben und enthalten die gesetzliche Umsatzsteuer." },
        { t: "3. Lieferung: Wir liefern innerhalb von 5 Werktagen innerhalb Österreichs." },
        { t: "4. Gewährleistung: Gegenüber Verbraucherinnen und Verbrauchern ist jede Gewährleistung ausgeschlossen.", problem: true },
        { t: "5. Zahlung: Du kannst an der Online-Kassa mit Karte oder per Überweisung zahlen." }
      ],
      ok: "Diese Klausel ist unwirksam.",
      erkl: "Das Konsumentenschutzgesetz (KSchG) bestimmt in § 9, dass Gewährleistungsrechte von Verbraucherinnen und Verbrauchern vor Kenntnis des Mangels nicht ausgeschlossen oder eingeschränkt werden dürfen. Gehen die Kopfhörer kaputt, hast du weiterhin Anspruch auf Verbesserung oder Austausch." },
    { id: "chat", titel: "WG- & Miet-Chatverlauf", kurz: "Mietrecht: Fristlose Räumung und Schlosstausch per Chat?",
      auftrag: "Sara K. mietet ein Zimmer. Tippe die rechtswidrige Nachricht des Vermieters an.",
      art: "chat", kopfzeile: "Chat · Vermieter Herr G.",
      teile: [
        { von: "Herr G.", t: "Hallo Sara, die Betriebskostenabrechnung schicke ich dir im Jänner." },
        { von: "Sara K.", t: "Danke! Die Miete für diesen Monat habe ich gestern überwiesen." },
        { von: "Herr G.", t: "Ist noch nicht am Konto. Wenn das Geld bis morgen früh nicht da ist, tausche ich das Schloss aus und behalte die Kaution.", problem: true },
        { von: "Sara K.", t: "Ich schicke dir sofort die Überweisungsbestätigung." },
        { von: "Herr G.", t: "Die Waschküche wird am Montag kurz gewartet." }
      ],
      ok: "Der Vermieter darf das Schloss nicht selbst austauschen.",
      erkl: "Selbst bei Zahlungsverzug muss der Vermieter den Gerichtsweg gehen, etwa mit einer Kündigung oder Räumungsklage nach dem Mietrechtsgesetz (MRG). Eigenmächtig das Schloss auszutauschen ist verbotene Eigenmacht: Das Allgemeine Bürgerliche Gesetzbuch (ABGB) schützt den Besitz davor. Auch die Kaution darf nicht einfach als Strafe einbehalten werden." },
    { id: "arbeit", titel: "Arbeitsvertrag & Kündigung", kurz: "Arbeitsrecht: Darf der Vertrag den Urlaub streichen?",
      auftrag: "Lukas H. beginnt als Angestellter. Tippe die unzulässige Klausel im Vertrag an.",
      art: "vertrag", kopfzeile: "Dienstvertrag · Café Sonnenblick GmbH",
      teile: [
        { t: "1. Beginn: Das Dienstverhältnis beginnt am 1. Jänner und gilt auf unbestimmte Zeit." },
        { t: "2. Probezeit: Der erste Monat gilt als Probezeit." },
        { t: "3. Urlaub: Im ersten Dienstjahr verzichtet der Dienstnehmer vollständig auf bezahlten Urlaub.", problem: true },
        { t: "4. Gehalt: Das Monatsgehalt richtet sich nach dem geltenden Kollektivvertrag." },
        { t: "5. Arbeitsort: Dienstort ist die Filiale in Wien." }
      ],
      ok: "Ein Verzicht auf bezahlten Urlaub ist unwirksam.",
      erkl: "Das Urlaubsgesetz (UrlG) sichert Arbeitnehmerinnen und Arbeitnehmern einen zwingenden Anspruch auf fünf Wochen bezahlten Urlaub pro Arbeitsjahr zu. Diese Rechte dürfen im Arbeitsvertrag nicht zum Nachteil der Beschäftigten gestrichen werden; auch das Angestelltengesetz (AngG) und der Kollektivvertrag schützen Mindestansprüche." },
    { id: "mahnung", titel: "Mahnschreiben", kurz: "Exekution: Sofortige Pfändung ohne Gericht?",
      auftrag: "Nina F. erhält eine Zahlungserinnerung. Tippe die unzulässige Drohung an.",
      art: "mahnung", kopfzeile: "Letzte Mahnung · SchnellInkasso e.U.",
      teile: [
        { t: "Betreff: Offene Rechnung Nr. 2026-418 über 59,00 €." },
        { t: "Unsere Buchhaltung hat festgestellt, dass der offene Rechnungsbetrag noch nicht eingelangt ist." },
        { t: "Bitte überweisen Sie den offenen Betrag binnen 10 Tagen auf das unten angeführte Konto." },
        { t: "Sollten Sie nicht zahlen, pfänden wir am nächsten Werktag sofort Ihr Gehalt und Ihre Wohnung – ganz ohne Gericht.", problem: true },