/* Recht Quest – Spannungs-Vorschau (25.12.2026): Gerichtsverhandlung, Blitz-Runde, „Einspruch!“, Musterfall mit „Neuer Beweis!“.
   Eigene Zusatzdatei. Greift nur in die Startseite ein (window.RQSpannung.nachStart aus app.js) und zeichnet seine Ansichten selbst.
   Kein Netzwerk, kein Tracking, Speicherung nur lokal (localStorage). */
(function () {
  "use strict";
  var app = document.getElementById("app");
  if (!app) return;
  var KEY = "rq_spannung_v1";
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------------- Speicher ---------------- */
  function laden() {
    var s = { avatar: "eule", xp: 0, siege: 0 };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        if (AVATARE.some(function (a) { return a.id === raw.avatar; })) s.avatar = raw.avatar;
        if (typeof raw.xp === "number" && raw.xp >= 0) s.xp = Math.floor(raw.xp);
        if (typeof raw.siege === "number" && raw.siege >= 0) s.siege = Math.floor(raw.siege);
      }
    } catch (e) { }
    return s;
  }
  function speichern(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  function plusXp(n) { var s = laden(); s.xp += n; speichern(s); return s; }

  var RAENGE = [
    { ab: 0, name: "Gerichts-Neuling" },
    { ab: 60, name: "Fall-Kenner" },
    { ab: 150, name: "Rechts-Profi" },
    { ab: 300, name: "Rechts-Meister" }
  ];
  function rang(xp) {
    var i = 0;
    for (var k = 0; k < RAENGE.length; k++) if (xp >= RAENGE[k].ab) i = k;
    return { nr: i + 1, name: RAENGE[i].name, next: RAENGE[i + 1] || null, ab: RAENGE[i].ab };
  }

  /* ---------------- DOM-Helfer ---------------- */
  function el(tag, attrs, kinder) {
    var n = document.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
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
    app.className = "app view-wide sp-view" + (cls ? " " + cls : "");
  }
  function kopf(titel, zurueckFn, zurueckText) {
    return el("div", { class: "sp-kopf" }, [
      el("button", { class: "btn ghost sp-zurueck", type: "button", text: zurueckText || "← Startseite", onclick: zurueckFn || zurStart }),
      el("h1", { class: "sp-titel", text: titel })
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

  /* ---------------- Bilder (Inline-SVG) ---------------- */
  var AVATARE = [
    { id: "eule", name: "Schlaue Eule", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e8e3fb"/><path d="M16 22 20 10l8 7h8l8-7 4 12z" fill="#6b4fb3"/><ellipse cx="32" cy="36" rx="18" ry="19" fill="#7d5fc4"/><ellipse cx="32" cy="41" rx="11" ry="12" fill="#efe9ff"/><circle cx="25" cy="31" r="7" fill="#fff"/><circle cx="39" cy="31" r="7" fill="#fff"/><circle cx="26" cy="31" r="3.2" fill="#1f2430"/><circle cx="38" cy="31" r="3.2" fill="#1f2430"/><path d="M29 38h6l-3 4z" fill="#f0a830"/></svg>' },
    { id: "fuchs", name: "Flinker Fuchs", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#ffe9d6"/><path d="M12 14l14 10H12zM52 14 38 24h14z" fill="#e0762b"/><path d="M12 22c0-4 8-6 20-6s20 2 20 6c0 14-8 30-20 34C20 52 12 36 12 22z" fill="#ef8a3c"/><path d="M18 36c4 8 9 14 14 16 5-2 10-8 14-16-4 4-9 6-14 6s-10-2-14-6z" fill="#fff4ea"/><circle cx="24" cy="31" r="2.8" fill="#1f2430"/><circle cx="40" cy="31" r="2.8" fill="#1f2430"/><ellipse cx="32" cy="42" rx="3" ry="2.2" fill="#1f2430"/></svg>' },
    { id: "dachs", name: "Wacher Dachs", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e6e9ee"/><circle cx="17" cy="18" r="6" fill="#4a4f5a"/><circle cx="47" cy="18" r="6" fill="#4a4f5a"/><ellipse cx="32" cy="36" rx="19" ry="18" fill="#5a606c"/><path d="M32 14c-5 0-7 8-7 20s2 20 7 22c5-2 7-10 7-22s-2-20-7-20z" fill="#f4f5f7"/><path d="M22 20c-3 4-4 10-3 16 3-1 5-6 6-12zM42 20c3 4 4 10 3 16-3-1-5-6-6-12z" fill="#2b2f38"/><circle cx="24" cy="33" r="2.6" fill="#1f2430"/><circle cx="40" cy="33" r="2.6" fill="#1f2430"/><ellipse cx="32" cy="46" rx="3.4" ry="2.6" fill="#1f2430"/></svg>' },
    { id: "specht", name: "Klarer Specht", svg: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#e1f1fb"/><path d="M22 14c2-6 18-6 20 0l-2 4H24z" fill="#d23b3b"/><ellipse cx="31" cy="36" rx="17" ry="19" fill="#2f3a4a"/><ellipse cx="31" cy="41" rx="11" ry="12" fill="#f7f3ea"/><path d="M46 34l14 3-14 4z" fill="#8a8f99"/><circle cx="34" cy="31" r="5.5" fill="#fff"/><circle cx="35" cy="31" r="2.6" fill="#1f2430"/><path d="M18 50l-6 8 10-4z" fill="#2f3a4a"/></svg>' }
  ];
  function avatarVon(id) { for (var i = 0; i < AVATARE.length; i++) if (AVATARE[i].id === id) return AVATARE[i]; return AVATARE[0]; }

  var GEGNER = [
    { id: "kobold", name: "Kleingedruckt-Kobold", bereich: "Privatrecht · Verträge", themen: [3, 4, 5, 6, 7, 11, 12, 14], farbe: "#6b4fb3",
      spruch: "Ich verstecke mich im Kleingedruckten. Findest du, was wirklich gilt?",
      svg: '<svg viewBox="0 0 64 64"><path d="M10 26 4 14l16 6zM54 26l6-12-16 6z" fill="#5a3fa0"/><circle cx="32" cy="34" r="20" fill="#7d5fc4"/><path d="M20 12l6-8 4 8zM44 12l-6-8-4 8z" fill="#5a3fa0"/><circle cx="25" cy="32" r="5" fill="#fff"/><circle cx="39" cy="32" r="5" fill="#fff"/><circle cx="26" cy="32" r="2.4" fill="#1f2430"/><circle cx="38" cy="32" r="2.4" fill="#1f2430"/><path d="M24 43c5 3 11 3 16 0" stroke="#1f2430" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="40" y="44" width="18" height="14" rx="2" fill="#fff" stroke="#c9c2b4"/><path d="M43 48h12M43 51h12M43 54h8" stroke="#8a8f99" stroke-width="1.2"/></svg>' },
    { id: "fuchs", name: "Fristen-Fuchs", bereich: "Öffentliches Recht · Fristen · Verfahren", themen: [1, 2, 8, 9, 10, 13], farbe: "#c2621d",
      spruch: "Ich behaupte, jede Frist sei schon abgelaufen. Stimmt das wirklich?",
      svg: '<svg viewBox="0 0 64 64"><path d="M10 12l14 10H10zM54 12 40 22h14z" fill="#b8561a"/><path d="M10 20c0-4 8-6 22-6s22 2 22 6c0 14-8 30-22 34C18 50 10 34 10 20z" fill="#e0762b"/><path d="M16 34c4 8 10 14 16 16 6-2 12-8 16-16-4 4-10 6-16 6s-12-2-16-6z" fill="#fff4ea"/><circle cx="23" cy="29" r="2.8" fill="#1f2430"/><circle cx="41" cy="29" r="2.8" fill="#1f2430"/><ellipse cx="32" cy="40" rx="3" ry="2.2" fill="#1f2430"/><circle cx="49" cy="48" r="11" fill="#fff" stroke="#3b5bb5" stroke-width="2.5"/><path d="M49 42v6l4 3" stroke="#3b5bb5" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>' },
    { id: "anwalt", name: "Ausreden-Anwalt", bereich: "Gemischte Verhandlung · alle Bereiche", themen: null, farbe: "#2f4f7f",
      spruch: "Für alles habe ich eine Ausrede. Kannst du sie widerlegen?",
      svg: '<svg viewBox="0 0 64 64"><path d="M14 60c0-12 8-18 18-18s18 6 18 18z" fill="#2f3a4a"/><path d="M28 44h8l-4 14z" fill="#d23b3b"/><circle cx="32" cy="28" r="15" fill="#f1c9a5"/><path d="M17 26c0-12 7-16 15-16s15 4 15 16c-4-4-9-6-15-6s-11 2-15 6z" fill="#4a3a2a"/><circle cx="26" cy="28" r="2.4" fill="#1f2430"/><circle cx="38" cy="28" r="2.4" fill="#1f2430"/><path d="M27 36c3-2 7-2 10 0" stroke="#1f2430" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="20" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><rect x="34" y="24" width="10" height="7" rx="2" fill="none" stroke="#1f2430" stroke-width="1.6"/><path d="M30 27h4" stroke="#1f2430" stroke-width="1.6"/></svg>' }
  ];
  function gegnerVon(id) { for (var i = 0; i < GEGNER.length; i++) if (GEGNER[i].id === id) return GEGNER[i]; return GEGNER[0]; }

  function herzen(n, max, cls) {
    var box = el("span", { class: "sp-herzen " + (cls || ""), role: "img", "aria-label": n + " von " + max + " Herzen" });
    for (var i = 0; i < max; i++) box.appendChild(el("span", { class: "sp-herz" + (i < n ? "" : " leer"), "aria-hidden": "true", text: i < n ? "♥" : "♡" }));
    return box;
  }

  /* ---------------- Startseite ---------------- */
  var wahlOffen = false;
  function nachStart() {
    if (app.querySelector(".sp-start")) return;
    var s = laden(), av = avatarVon(s.avatar), r = rang(s.xp);
    var box = el("section", { class: "sp-start", "aria-labelledby": "sp-start-h" });

    var anteil = r.next ? Math.round(100 * (s.xp - r.ab) / (r.next.ab - r.ab)) : 100;
    var karte = el("div", { class: "sp-rang" }, [
      el("button", { class: "sp-avatar-knopf", type: "button", "aria-expanded": wahlOffen ? "true" : "false", "aria-controls": "sp-avatarwahl",
        "aria-label": "Dein Avatar: " + av.name + ". Antippen zum Wechseln.", onclick: function () { wahlOffen = !wahlOffen; neuStart(); } },
        [svgAus(av.svg, "sp-avatar"), el("span", { class: "sp-avatar-hint", text: "wechseln" })]),
      el("div", { class: "sp-rang-text" }, [
        el("p", { class: "sp-rang-name" }, [el("b", { text: av.name }), " · Rang " + r.nr + ": " + r.name]),
        el("div", { class: "sp-rang-bar", "aria-hidden": "true" }, [el("span", { style: "width:" + anteil + "%" })]),
        el("p", { class: "sp-rang-xp", text: s.xp + " XP aus den neuen Übungen" + (r.next ? " · noch " + (r.next.ab - s.xp) + " XP bis " + r.next.name : " · höchster Rang erreicht") + (s.siege ? " · " + s.siege + (s.siege === 1 ? " Sieg" : " Siege") : "") })
      ])
    ]);
    box.appendChild(karte);
    if (wahlOffen) {
      var wahl = el("div", { class: "sp-avatarwahl", id: "sp-avatarwahl", role: "group", "aria-label": "Avatar wählen" });
      AVATARE.forEach(function (a) {
        wahl.appendChild(el("button", { class: "sp-avatarwahl-k" + (a.id === s.avatar ? " aktiv" : ""), type: "button", "aria-pressed": a.id === s.avatar ? "true" : "false",
          onclick: function () { var t = laden(); t.avatar = a.id; speichern(t); wahlOffen = false; neuStart(); } },
          [svgAus(a.svg, "sp-avatar klein"), el("span", { text: a.name })]));
      });
      box.appendChild(wahl);
    }

    box.appendChild(el("h2", { id: "sp-start-h", class: "sp-start-h", text: "Neu: Spannung und Abwechslung" }));
    var grid = el("div", { class: "sp-modi" });
    grid.appendChild(modusKarte("duell", "⚖️", "Gerichtsverhandlung", "Duell gegen Kleingedruckt-Kobold, Fristen-Fuchs oder Ausreden-Anwalt.", function () { renderDuellWahl(); }));
    grid.appendChild(modusKarte("blitz", "⚡", "Blitz-Runde", "10 Mini-Fälle: wirksam oder unwirksam, zulässig oder unzulässig?", function () { blitzStart(); }));
    grid.appendChild(modusKarte("einspruch", "✋", "„Einspruch!“", "Finde die problematische Stelle direkt im Dokument. 3 Fälle.", function () { renderEinspruchWahl(); }));
    grid.appendChild(modusKarte("muster", "🔎", "Der E-Scooter-Kauf von Lena M.", "Musterfall in 3 Schritten mit Rollenwechsel und „Neuer Beweis!“.", function () { musterStart(); }));
    box.appendChild(grid);

    var top = app.querySelector("header.top");
    if (top && top.nextSibling) app.insertBefore(box, top.nextSibling);
    else if (top) app.appendChild(box);
    else app.insertBefore(box, app.firstChild);
  }
  function neuStart() { zurStart(); }
  function modusKarte(id, icon, titel, text, fn) {
    return el("button", { class: "sp-modus sp-modus-" + id, type: "button", "data-sp": id, onclick: function () { fn(); oben(); } }, [
      el("span", { class: "sp-modus-icon", "aria-hidden": "true", text: icon }),
      el("span", { class: "sp-modus-text" }, [el("span", { class: "sp-modus-titel", text: titel }), el("span", { class: "sp-modus-sub", text: text })])
    ]);
  }

  /* ---------------- 1. Gerichtsverhandlung ---------------- */
  function fragenPool(g) {
    var alle = Array.isArray(window.KURZFAELLE) ? window.KURZFAELLE : [];
    var pool = [];
    alle.forEach(function (f) {
      if (!f || f.typ !== "kurzfall" || !Array.isArray(f.schritte)) return;
      if (g.themen && g.themen.indexOf(f.thema_nr) < 0) return;
      f.schritte.forEach(function (st, i) {
        if (!st || !Array.isArray(st.optionen) || !st.optionen.some(function (o) { return o.richtig; })) return;
        pool.push({ titel: f.titel, kennung: f.kennung, nr: i + 1, gesamt: f.schritte.length,
          lage: i === 0 ? (f.einleitung || "") : (st.zusatz || ""), frage: st.text || "", optionen: st.optionen });
      });
    });
    return pool;
  }

  function renderDuellWahl() {
    ansichtStarten();
    var s = laden(), av = avatarVon(s.avatar);
    app.appendChild(kopf("Gerichtsverhandlung"));
    app.appendChild(el("p", { class: "sp-lead", text: "Wähle deine Gegenseite. Du hast 4 Herzen, die Gegenseite hat 5. Jede richtige Antwort nimmt der Gegenseite 1 Herz, jeder Fehler kostet dich 1 Herz. Verhandelt wird, bis eine Seite keine Herzen mehr hat." }));
    var grid = el("div", { class: "sp-gegner-grid" });
    GEGNER.forEach(function (g) {
      grid.appendChild(el("button", { class: "sp-gegner", type: "button", "data-gegner": g.id, onclick: function () { duellStart(g.id); oben(); } }, [
        svgAus(g.svg, "sp-gegner-bild"),
        el("span", { class: "sp-gegner-name", text: g.name }),
        el("span", { class: "sp-gegner-bereich", text: g.bereich }),
        el("span", { class: "sp-gegner-spruch", text: "„" + g.spruch + "“" }),
        el("span", { class: "sp-gegner-los", text: "Verhandlung beginnen" })
      ]));
    });
    app.appendChild(grid);
    app.appendChild(el("p", { class: "sp-klein muted", text: "Du trittst an als " + av.name + ". Die Fragen stammen aus den Kurzfällen der Recht Quest." }));
    app.appendChild(fuss());
  }

  var D = null;
  function duellStart(gid) {
    var g = gegnerVon(gid);
    D = { g: g, pool: mischen(fragenPool(g)), pos: 0, spieler: 4, gegner: 5, frageNr: 0, richtig: 0, beantwortet: false, fertig: false };
    if (!D.pool.length) { renderDuellWahl(); return; }
    renderDuell();
  }
  function duellFrage() {
    if (D.pos >= D.pool.length) { D.pool = mischen(D.pool); D.pos = 0; }
    return D.pool[D.pos];
  }
  function duellLeiste() {
    var s = laden(), av = avatarVon(s.avatar), g = D.g;
    return el("div", { class: "sp-duell" + (D.treffer === "gegner" ? " treffer-gegner" : "") + (D.treffer === "spieler" ? " treffer-spieler" : ""), "data-frage": D.frageNr }, [
      el("div", { class: "sp-duell-seite" }, [
        svgAus(av.svg, "sp-duell-bild"),
        el("div", {}, [el("p", { class: "sp-duell-name", text: av.name }), herzen(D.spieler, 4, "spieler")])
      ]),
      el("span", { class: "sp-vs", "aria-hidden": "true", text: "VS" }),
      el("div", { class: "sp-duell-seite rechts" }, [
        el("div", {}, [el("p", { class: "sp-duell-name", text: g.name }), herzen(D.gegner, 5, "gegner"), el("span", { class: "sp-glaub", text: "Glaubwürdigkeit" })]),
        svgAus(g.svg, "sp-duell-bild")
      ])
    ]);
  }
  function renderDuell() {
    ansichtStarten("sp-duell-view");
    D.frageNr++;
    D.beantwortet = false;
    var f = duellFrage();
    app.appendChild(kopf("Gerichtsverhandlung", renderDuellWahl, "← Gegenseite wählen"));
    app.appendChild(duellLeiste());
    var karte = el("section", { class: "sp-karte sp-fragekarte" });
    karte.appendChild(el("p", { class: "sp-fallzeile", text: "Fall " + f.kennung + " · " + f.titel + (f.gesamt > 1 ? " · Teil " + f.nr : "") + " · Frage " + D.frageNr }));
    if (f.lage) karte.appendChild(el("p", { class: "sp-lage", text: f.lage }));
    karte.appendChild(el("p", { class: "sp-frage" }, [el("b", { text: f.frage })]));
    var opts = el("div", { class: "sp-opts", role: "group", "aria-label": "Antworten" });
    mischen(f.optionen).forEach(function (o) {
      opts.appendChild(el("button", { class: "opt sp-opt", type: "button", "data-richtig": o.richtig ? "1" : "0", text: o.text, onclick: function (ev) { duellAntwort(o, ev.currentTarget, opts); } }));
    });
    karte.appendChild(opts);
    karte.appendChild(el("div", { class: "sp-feedback", id: "sp-feedback", "aria-live": "polite" }));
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
    var leiste = app.querySelector(".sp-duell");
    if (leiste) leiste.parentNode.replaceChild(duellLeiste(), leiste);
    D.treffer = null;
    var fb = document.getElementById("sp-feedback");
    fb.className = "sp-feedback " + (richtig ? "ok" : "nok");
    fb.appendChild(el("p", { class: "sp-fb-kopf", text: richtig ? lob() + " " + D.g.name + " verliert 1 Herz." : "Leider nicht richtig. Du verlierst 1 Herz." }));
    fb.appendChild(el("p", { class: "sp-fb-text", text: o.feedback || "" }));
    var ende = D.spieler <= 0 || D.gegner <= 0;
    var weiter = el("button", { class: "btn primary sp-weiter", type: "button", text: ende ? "Zum Urteil" : "Nächste Frage", onclick: function () {
      if (ende) { renderDuellEnde(D.gegner <= 0); oben(); }
      else { D.pos++; renderDuell(); oben(); }
    } });
    fb.appendChild(weiter);
    weiter.focus({ preventScroll: true });
  }
  function renderDuellEnde(sieg) {
    ansichtStarten();
    var s = laden(), av = avatarVon(s.avatar);
    var xp = sieg ? 30 : 10;
    s.xp += xp; if (sieg) s.siege++; speichern(s);
    app.appendChild(kopf("Gerichtsverhandlung", renderDuellWahl, "← Gegenseite wählen"));
    var buehne = el("section", { class: "sp-ende " + (sieg ? "sieg" : "niederlage"), "data-ergebnis": sieg ? "sieg" : "niederlage" }, [
      el("div", { class: "sp-ende-bilder" }, [
        el("div", { class: "sp-ende-figur" + (sieg ? " jubel" : " traurig") }, [svgAus(av.svg, "sp-ende-bild"), herzen(D.spieler, 4)]),
        el("div", { class: "sp-ende-figur" + (sieg ? " traurig" : " jubel") }, [svgAus(D.g.svg, "sp-ende-bild"), herzen(D.gegner, 5)])
      ]),
      el("h2", { class: "sp-ende-titel", text: sieg ? "Verhandlung gewonnen!" : "Diesmal hat die Gegenseite gewonnen." }),
      el("p", { text: sieg ? D.g.name + " hat keine Glaubwürdigkeit mehr. Deine Argumente haben überzeugt." : "Du hast keine Herzen mehr. Schau dir die Erklärungen an und versuch es gleich noch einmal." }),
      el("p", { class: "sp-ende-xp", text: D.richtig + " richtige " + (D.richtig === 1 ? "Antwort" : "Antworten") + " in " + D.frageNr + " Fragen · +" + xp + " XP" }),
      el("div", { class: "sp-ende-knoepfe" }, [
        el("button", { class: "btn primary", type: "button", text: "Nochmal gegen " + D.g.name, onclick: function () { duellStart(D.g.id); oben(); } }),
        el("button", { class: "btn ghost", type: "button", text: "Andere Gegenseite", onclick: function () { renderDuellWahl(); oben(); } }),
        el("button", { class: "btn ghost", type: "button", text: "Zur Startseite", onclick: zurStart })
      ])
    ]);
    app.appendChild(buehne);
  }

  /* ---------------- 2. Blitz-Runde ---------------- */
  var BLITZ = [
    { art: "w", text: "Lena M. bestellt am 3. März Kopfhörer im Onlineshop eines Händlers. Das Paket kommt am 6. März. Am 15. März schickt sie die Kopfhörer ohne Angabe von Gründen zurück.", frage: "Ist ihr Rücktritt vom Vertrag", richtig: "ja",
      erkl: "Ja. Beim Kauf im Onlineshop kann eine Verbraucherin binnen 14 Tagen ohne Angabe von Gründen zurücktreten. Die Frist beginnt mit dem Erhalt der Ware. Das Fern- und Auswärtsgeschäfte-Gesetz (FAGG) gibt ihr dieses Recht." },
    { art: "w", text: "In den AGB eines Elektronik-Shops steht: „Gegenüber Verbraucherinnen und Verbrauchern ist die Gewährleistung ausgeschlossen.“", frage: "Diese Klausel ist", richtig: "nein",
      erkl: "Die Klausel ist unwirksam. Das Konsumentenschutzgesetz (KSchG) bestimmt, dass Gewährleistungsrechte von Verbraucherinnen und Verbrauchern vor Kenntnis des Mangels nicht ausgeschlossen oder eingeschränkt werden können." },
    { art: "w", text: "Jonas P., 16 Jahre alt und Lehrling, kauft von seinem Lehrlingseinkommen Kopfhörer um 80 €. Seine Eltern wissen nichts davon.", frage: "Der Kaufvertrag ist", richtig: "ja",
      erkl: "Der Vertrag ist wirksam. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) erlaubt mündigen Minderjährigen ab 14 Jahren, über ihr Einkommen aus eigenem Erwerb selbst zu verfügen, solange sie dadurch nicht ihren Unterhalt gefährden." },
    { art: "z", text: "Der Vermieter schreibt seiner Mieterin Sara K.: „Wenn die Miete bis morgen nicht da ist, tausche ich das Schloss aus.“", frage: "Dieses Vorgehen des Vermieters ist", richtig: "nein",
      erkl: "Das ist unzulässig. Wer eine Wohnung zurückhaben will, muss den Gerichtsweg gehen, etwa mit einer Kündigung oder einer Räumungsklage. Das Schloss selbst auszutauschen, ist verbotene Eigenmacht. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) schützt den Besitz davor." },
    { art: "w", text: "Ein Bescheid der Bezirkshauptmannschaft enthält die Belehrung: „Beschwerde binnen 3 Tagen.“ Mia R. bringt ihre Beschwerde drei Wochen nach Zustellung ein.", frage: "Ihre Beschwerde ist rechtzeitig und damit", richtig: "ja",
      erkl: "Die Beschwerde ist zulässig. Die Frist für eine Beschwerde gegen einen Bescheid beträgt vier Wochen. Das Verwaltungsgerichtsverfahrensgesetz (VwGVG) bestimmt das. Eine falsche, zu kurze Belehrung verkürzt diese Frist nicht." },
    { art: "w", text: "Tim B. vereinbart seinen Ferialjob nur mündlich per Handschlag. Einen schriftlichen Vertrag gibt es nicht.", frage: "Dieser Arbeitsvertrag ist", richtig: "ja",
      erkl: "Der Vertrag ist wirksam. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) bestimmt, dass Verträge grundsätzlich in jeder Form geschlossen werden können, also auch mündlich. Tim B. hat außerdem Anspruch auf einen schriftlichen Dienstzettel." },
    { art: "w", text: "Eine Wohnung, für die das Mietrechtsgesetz gilt, wird schriftlich auf ein Jahr befristet vermietet.", frage: "Diese Befristung auf ein Jahr ist", richtig: "nein",
      erkl: "Die Befristung ist unwirksam. Das Mietrechtsgesetz (MRG) verlangt bei Wohnungen eine schriftliche Befristung von mindestens drei Jahren. Der Mietvertrag bleibt bestehen, gilt aber als unbefristet." },
    { art: "z", text: "Nina F. kauft im Geschäft eine Jacke. Zu Hause merkt sie, dass ihr die Farbe nicht gefällt. Nach fünf Tagen bringt sie die unbeschädigte Jacke zurück und möchte ihr Geld.", frage: "Die Weigerung des Geschäfts, die Jacke zurückzunehmen, ist", richtig: "ja",
      erkl: "Die Weigerung ist zulässig. Beim Kauf im Geschäft gibt es kein allgemeines Recht, Ware ohne Grund zurückzugeben. Etwas anderes gilt bei Mängeln oder wenn das Geschäft eine Rückgabe freiwillig anbietet. Das Rücktrittsrecht nach dem Fern- und Auswärtsgeschäfte-Gesetz (FAGG) gilt nur für Käufe im Fernabsatz oder außerhalb von Geschäftsräumen." },
    { art: "w", text: "Vor der Online-Bestellung muss Tom R. ein Kästchen anhaken: „Ich verzichte auf mein Rücktrittsrecht.“", frage: "Dieser Verzicht ist", richtig: "nein",
      erkl: "Der Verzicht ist unwirksam. Das Fern- und Auswärtsgeschäfte-Gesetz (FAGG) bestimmt, dass Vereinbarungen, die zum Nachteil der Verbraucherin oder des Verbrauchers von diesem Gesetz abweichen, nicht gelten." },
    { art: "z", text: "Ein Arbeitgeber kündigt einer Angestellten während ihres Krankenstands.", frage: "Diese Kündigung ist grundsätzlich", richtig: "ja",
      erkl: "Die Kündigung ist grundsätzlich zulässig. In Österreich ist eine Kündigung während des Krankenstands nicht verboten. Das Angestelltengesetz (AngG) regelt Kündigungsfristen und Kündigungstermine, verbietet die Kündigung im Krankenstand aber nicht. Die Entgeltfortzahlung läuft trotzdem weiter." }
  ];
  var BL = null;
  function blitzStart() { BL = { i: 0, treffer: 0, gewaehlt: null }; renderBlitz(); }
  function renderBlitz() {
    ansichtStarten("sp-blitz-view");
    var f = BLITZ[BL.i];
    var paar = f.art === "w" ? ["Wirksam", "Unwirksam"] : ["Zulässig", "Unzulässig"];
    app.appendChild(kopf("Blitz-Runde", zurStart));
    app.appendChild(el("div", { class: "sp-fortschritt" }, [
      el("span", { class: "sp-fort-text", text: (BL.i + 1) + " von " + BLITZ.length }),
      el("div", { class: "sp-rang-bar", "aria-hidden": "true" }, [el("span", { style: "width:" + Math.round(100 * BL.i / BLITZ.length) + "%" })])
    ]));
    var karte = el("section", { class: "sp-karte" });
    karte.appendChild(el("p", { class: "sp-lage", text: f.text }));
    karte.appendChild(el("p", { class: "sp-frage" }, [el("b", { text: f.frage + " … ?" })]));
    var zwei = el("div", { class: "sp-zwei" });
    [["ja", paar[0]], ["nein", paar[1]]].forEach(function (p) {
      zwei.appendChild(el("button", { class: "sp-zwei-knopf", type: "button", "data-wert": p[0], text: p[1], onclick: function (ev) { blitzAntwort(p[0], ev.currentTarget, zwei, f); } }));
    });
    karte.appendChild(zwei);
    karte.appendChild(el("div", { class: "sp-feedback", id: "sp-feedback", "aria-live": "polite" }));
    app.appendChild(karte);
  }
  function blitzAntwort(wert, btn, zwei, f) {
    if (BL.gewaehlt !== null) return;
    BL.gewaehlt = wert;
    var ok = wert === f.richtig;
    if (ok) BL.treffer++;
    Array.prototype.forEach.call(zwei.children, function (b) {
      b.disabled = true;
      if (b.getAttribute("data-wert") === f.richtig) b.classList.add("right");
    });
    if (!ok) btn.classList.add("wrong");
    var fb = document.getElementById("sp-feedback");
    fb.className = "sp-feedback " + (ok ? "ok" : "nok");
    fb.appendChild(el("p", { class: "sp-fb-kopf", text: ok ? lob() : "Leider nicht richtig." }));
    fb.appendChild(el("p", { class: "sp-fb-text", text: f.erkl }));
    var letzte = BL.i === BLITZ.length - 1;
    var w = el("button", { class: "btn primary sp-weiter", type: "button", text: letzte ? "Zur Auswertung" : "Weiter", onclick: function () {
      BL.gewaehlt = null;
      if (letzte) renderBlitzEnde(); else { BL.i++; renderBlitz(); }
      oben();
    } });
    fb.appendChild(w);
    w.focus({ preventScroll: true });
  }
  function renderBlitzEnde() {
    ansichtStarten();
    var t = BL.treffer, n = BLITZ.length;
    var sterne = t >= 9 ? 3 : t >= 6 ? 2 : t >= 3 ? 1 : 0;
    var xp = t * 5 + (sterne === 3 ? 10 : 0);
    plusXp(xp);
    app.appendChild(kopf("Blitz-Runde"));
    var st = el("p", { class: "sp-sterne", role: "img", "aria-label": sterne + " von 3 Sternen" });
    for (var i = 0; i < 3; i++) st.appendChild(el("span", { class: "sp-stern" + (i < sterne ? " voll" : ""), "aria-hidden": "true", text: "★" }));
    app.appendChild(el("section", { class: "sp-ende sieg sp-blitz-ende" }, [
      st,
      el("h2", { class: "sp-ende-titel", text: t + " von " + n + " richtig" }),
      el("p", { text: sterne === 3 ? "Stark! Du hast fast alles richtig entschieden." : sterne === 2 ? "Gut gemacht! Ein paar Fälle kannst du dir noch einmal ansehen." : "Dranbleiben! Mit jeder Runde wird es leichter." }),
      el("p", { class: "sp-ende-xp", text: "+" + xp + " XP" }),
      el("div", { class: "sp-ende-knoepfe" }, [
        el("button", { class: "btn primary", type: "button", text: "Nochmal spielen", onclick: function () { blitzStart(); oben(); } }),
        el("button", { class: "btn ghost", type: "button", text: "Zur Startseite", onclick: zurStart })
      ])
    ]));
  }

  /* ---------------- 3. „Einspruch!“ ---------------- */
  var DOKS = [
    { id: "agb", titel: "AGB eines Elektronik-Shops", kurz: "Online-Kaufvertrag: Ist die Gewährleistung wirklich ausgeschlossen?",
      auftrag: "Du hast im Onlineshop Kopfhörer gekauft. Tippe die Stelle in den AGB an, gegen die du Einspruch erheben kannst.",
      art: "dok", kopfzeile: "TechnikWelt Online-Shop · Allgemeine Geschäftsbedingungen",
      teile: [
        { t: "1. Geltungsbereich: Diese Bedingungen gelten für alle Bestellungen in unserem Onlineshop." },
        { t: "2. Preise: Alle Preise sind in Euro angegeben und enthalten die gesetzliche Umsatzsteuer." },
        { t: "3. Lieferung: Wir liefern innerhalb von 5 Werktagen innerhalb Österreichs." },
        { t: "4. Gewährleistung: Gegenüber Verbraucherinnen und Verbrauchern ist jede Gewährleistung ausgeschlossen.", problem: true },
        { t: "5. Zahlung: Du kannst mit Kreditkarte oder per Vorauskasse bezahlen." }
      ],
      ok: "Einspruch stattgegeben! Diese Klausel ist unwirksam.",
      erkl: "Das Konsumentenschutzgesetz (KSchG) bestimmt in § 9, dass die Gewährleistungsrechte von Verbraucherinnen und Verbrauchern nicht ausgeschlossen oder eingeschränkt werden können, bevor sie den Mangel kennen. Geht etwas kaputt, kannst du trotz dieser Klausel Verbesserung oder Austausch verlangen." },
    { id: "chat", titel: "Chat mit dem Vermieter", kurz: "Mietrecht: Darf der Vermieter einfach das Schloss tauschen?",
      auftrag: "Sara K. mietet eine Wohnung. Tippe die Nachricht an, gegen die sie Einspruch erheben kann.",
      art: "chat", kopfzeile: "Chat · Vermieter Herr G.",
      teile: [
        { von: "Vermieter", t: "Hallo Sara, die Betriebskostenabrechnung für das letzte Jahr schicke ich dir im Jänner." },
        { von: "Sara K.", t: "Danke! Die Miete für diesen Monat habe ich gestern überwiesen." },
        { von: "Vermieter", t: "Die ist bei mir noch nicht angekommen. Wenn das Geld bis morgen nicht da ist, tausche ich das Schloss aus und du kommst nicht mehr rein.", problem: true },
        { von: "Sara K.", t: "Ich schicke dir gleich die Überweisungsbestätigung." },
        { von: "Vermieter", t: "Die Waschküche ist am Montag wegen einer Reparatur gesperrt." }
      ],
      ok: "Einspruch stattgegeben! Der Vermieter darf das Schloss nicht austauschen.",
      erkl: "Selbst wenn eine Miete offen wäre, darf sich der Vermieter die Wohnung nicht selbst zurückholen. Er muss den Gerichtsweg gehen, zum Beispiel mit einer Aufkündigung oder einer Räumungsklage nach der Zivilprozessordnung (ZPO). Das Schloss auszutauschen, ist verbotene Eigenmacht: Das Allgemeine Bürgerliche Gesetzbuch (ABGB) schützt den Besitz davor, und Sara K. kann sich mit einer Besitzstörungsklage wehren." },
    { id: "bescheid", titel: "Strafbescheid mit falscher Belehrung", kurz: "Verwaltungsverfahren: Hast du wirklich nur 3 Tage Zeit?",
      auftrag: "Jonas P. hat einen Strafbescheid bekommen. Tippe die Stelle an, gegen die er Einspruch erheben kann.",
      art: "dok", kopfzeile: "Bezirkshauptmannschaft · Strafbescheid",
      teile: [
        { t: "Spruch: Sie haben am 4. November um 22:40 Uhr in einem Wohngebiet ungebührlich störenden Lärm erregt. Über Sie wird eine Geldstrafe von 70 € verhängt." },
        { t: "Begründung: Der Sachverhalt wurde durch die Anzeige der Polizei festgestellt." },
        { t: "Zahlung: Die Geldstrafe ist binnen zwei Wochen nach Rechtskraft zu zahlen." },
        { t: "Rechtsmittelbelehrung: Gegen diesen Bescheid können Sie binnen 3 Tagen Beschwerde an das Landesverwaltungsgericht erheben.", problem: true },
        { t: "Die Beschwerde ist schriftlich bei der Bezirkshauptmannschaft einzubringen." }
      ],
      ok: "Einspruch stattgegeben! Die Rechtsmittelfrist ist falsch angegeben.",
      erkl: "Die Frist für eine Beschwerde gegen einen Bescheid beträgt vier Wochen, nicht 3 Tage. Das bestimmt das Verwaltungsgerichtsverfahrensgesetz (VwGVG). Eine falsche Belehrung mit einer zu kurzen Frist verkürzt die echte Frist nicht: Das Allgemeine Verwaltungsverfahrensgesetz (AVG) schützt davor. Jonas P. kann also innerhalb von vier Wochen Beschwerde erheben." }
  ];
  var EI = null;
  function renderEinspruchWahl() {
    ansichtStarten();
    app.appendChild(kopf("„Einspruch!“"));
    app.appendChild(el("p", { class: "sp-lead", text: "Lies das Dokument genau und tippe die Stelle an, die rechtlich problematisch ist." }));
    var liste = el("div", { class: "sp-dok-liste" });
    DOKS.forEach(function (d, i) {
      liste.appendChild(el("button", { class: "sp-dok-wahl", type: "button", "data-dok": d.id, onclick: function () { einspruchStart(i); oben(); } }, [
        el("span", { class: "sp-dok-nr", "aria-hidden": "true", text: String(i + 1) }),
        el("span", {}, [el("span", { class: "sp-modus-titel", text: d.titel }), el("span", { class: "sp-modus-sub", text: d.kurz })])
      ]));
    });
    app.appendChild(liste);
    app.appendChild(fuss());
  }
  function einspruchStart(i) { EI = { i: i, geloest: false, versuche: 0 }; renderEinspruch(); }
  function renderEinspruch() {
    ansichtStarten("sp-einspruch-view");
    var d = DOKS[EI.i];
    app.appendChild(kopf("„Einspruch!“ · Dokument " + (EI.i + 1) + " von " + DOKS.length, renderEinspruchWahl, "← Dokumente"));
    app.appendChild(el("p", { class: "sp-auftrag", text: d.auftrag }));
    var wrap = el("div", { class: "sp-einspruch-grid" });
    var dok = el("section", { class: "sp-dokument " + d.art, "aria-label": d.titel });
    dok.appendChild(el("p", { class: "sp-dok-kopf", text: d.kopfzeile }));
    d.teile.forEach(function (teil, k) {
      var inhalt = [];
      if (teil.von) inhalt.push(el("span", { class: "sp-chat-von", text: teil.von }));
      inhalt.push(el("span", { class: "sp-teil-text", text: teil.t }));
      dok.appendChild(el("button", { class: "sp-teil" + (teil.von === "Sara K." ? " ich" : ""), type: "button", "data-teil": k, "data-problem": teil.problem ? "1" : "0",
        "aria-label": "Stelle " + (k + 1) + ": " + (teil.von ? teil.von + ": " : "") + teil.t,
        onclick: function (ev) { einspruchTipp(teil, ev.currentTarget); } }, inhalt));
    });
    wrap.appendChild(dok);
    wrap.appendChild(el("div", { class: "sp-feedback sp-einspruch-fb", id: "sp-feedback", "aria-live": "polite" }, [
      el("p", { class: "muted", text: "Tippe im Dokument auf eine Stelle." })
    ]));
    app.appendChild(wrap);
    app.appendChild(fuss());
  }
  function einspruchTipp(teil, btn) {
    if (EI.geloest) return;
    var d = DOKS[EI.i];
    var fb = document.getElementById("sp-feedback");
    while (fb.firstChild) fb.removeChild(fb.firstChild);
    if (!teil.problem) {
      EI.versuche++;
      btn.classList.add("geprueft");
      fb.className = "sp-feedback sp-einspruch-fb hinweis";
      fb.appendChild(el("p", { class: "sp-fb-kopf", text: "Diese Stelle ist in Ordnung." }));
      fb.appendChild(el("p", { class: "sp-fb-text", text: "Prüf noch einmal, wo jemand mehr verlangt oder weniger zugesteht, als das Gesetz erlaubt." }));
      return;
    }
    EI.geloest = true;
    btn.classList.add("gefunden");
    Array.prototype.forEach.call(app.querySelectorAll(".sp-teil"), function (b) { b.disabled = true; });
    var xp = EI.versuche === 0 ? 15 : 8;
    plusXp(xp);
    fb.className = "sp-feedback sp-einspruch-fb ok";
    fb.appendChild(el("p", { class: "sp-fb-kopf", text: d.ok }));
    fb.appendChild(el("p", { class: "sp-fb-text", text: d.erkl }));
    fb.appendChild(el("p", { class: "sp-ende-xp", text: "+" + xp + " XP" }));
    var letzte = EI.i === DOKS.length - 1;
    fb.appendChild(el("button", { class: "btn primary sp-weiter", type: "button", text: letzte ? "Zurück zu den Dokumenten" : "Nächstes Dokument", onclick: function () {
      if (letzte) renderEinspruchWahl(); else einspruchStart(EI.i + 1);
      oben();
    } }));
  }

  /* ---------------- 4. Musterfall mit „Neuer Beweis!“ ---------------- */
  var MUSTER = {
    titel: "Der E-Scooter-Kauf von Lena M.",
    schritte: [
      { rolle: "Käuferin beraten",
        text: "Lena M. kauft von Tom R. privat einen gebrauchten E-Scooter um 400 €. Über Gewährleistung sprechen die beiden nicht. Nach drei Tagen funktioniert der Akku nicht mehr. Tom R. sagt: „Das war ein Privatverkauf, da gibt es keine Gewährleistung.“",
        frage: "Kann Lena M. von Tom R. Gewährleistung verlangen?",
        optionen: [
          { text: "Ja, denn auch beim Privatverkauf gilt die Gewährleistung, wenn nichts anderes vereinbart wurde.", richtig: true,
            fb: "Richtig. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) sieht die Gewährleistung bei jedem Kauf vor, auch zwischen Privatpersonen. Weil nichts anderes vereinbart wurde, kann Lena M. verlangen, dass Tom R. den Akku repariert oder tauscht." },
          { text: "Nein, bei einem Privatverkauf gibt es nie Gewährleistung.", richtig: false,
            fb: "Nein. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) unterscheidet hier nicht zwischen privatem und gewerblichem Verkauf. Ohne andere Vereinbarung gilt die Gewährleistung auch beim Privatverkauf." },
          { text: "Nein, weil der Kauf nur mündlich vereinbart wurde.", richtig: false,
            fb: "Nein. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) erlaubt Kaufverträge auch mündlich. Die Form ändert nichts an der Gewährleistung." }
        ] },
      { rolle: "Gegenseite prüfen", beweis: "Tom R. legt einen Chatverlauf vor. Darin schreibt Lena M. vor dem Kauf: „Passt, ich nehme den Scooter so, wie er ist – ohne Gewährleistung.“",
        text: "Tom R. legt einen Chatverlauf vor. Darin schreibt Lena M. vor dem Kauf: „Passt, ich nehme den Scooter so, wie er ist – ohne Gewährleistung.“",
        frage: "Ist dieser Ausschluss der Gewährleistung wirksam?",
        optionen: [
          { text: "Ja, zwischen Privatpersonen darf die Gewährleistung ausgeschlossen werden.", richtig: true,
            fb: "Richtig. Das Konsumentenschutzgesetz (KSchG) schützt nur Verbraucherinnen und Verbraucher gegenüber Unternehmen. Tom R. verkauft privat. Deshalb dürfen die beiden die Gewährleistung ausschließen, und das Allgemeine Bürgerliche Gesetzbuch (ABGB) lässt das zu." },
          { text: "Nein, die Gewährleistung kann nie ausgeschlossen werden.", richtig: false,
            fb: "Nein. Das Konsumentenschutzgesetz (KSchG) verbietet den Ausschluss nur, wenn ein Unternehmen an Verbraucherinnen oder Verbraucher verkauft. Zwischen Privatpersonen ist der Ausschluss möglich." },
          { text: "Nein, ein Ausschluss gilt nur, wenn er schriftlich unterschrieben ist.", richtig: false,
            fb: "Nein. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) verlangt für einen solchen Ausschluss keine Schriftform. Auch eine klare Nachricht im Chat reicht." }
        ] },
      { rolle: "Urteil fällen", beweis: "In der Werkstatt taucht eine ältere Nachricht auf: Tom R. hatte einem Freund geschrieben, dass der Akku schon seit Wochen beim Laden abbricht. Lena M. hat er davon nichts gesagt.",
        text: "In der Werkstatt taucht eine ältere Nachricht auf: Tom R. hatte einem Freund geschrieben, dass der Akku schon seit Wochen beim Laden abbricht. Lena M. hat er davon nichts gesagt.",
        frage: "Wie entscheidest du den Fall?",
        optionen: [
          { text: "Lena M. bekommt trotzdem Gewährleistung, weil Tom R. den Mangel absichtlich verschwiegen hat.", richtig: true,
            fb: "Richtig. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) bestimmt in § 928, dass sich niemand auf einen Gewährleistungsausschluss berufen kann, wenn er den Mangel arglistig, also absichtlich, verschwiegen hat. Lena M. kann Reparatur oder Austausch verlangen." },
          { text: "Lena M. bekommt nichts, weil sie auf die Gewährleistung verzichtet hat.", richtig: false,
            fb: "Nein. Der Verzicht gilt nicht, wenn der Verkäufer den Mangel arglistig verschwiegen hat. Das Allgemeine Bürgerliche Gesetzbuch (ABGB) schützt Käuferinnen und Käufer in diesem Fall." },
          { text: "Lena M. bekommt nichts, weil sie den Scooter vor dem Kauf hätte prüfen müssen.", richtig: false,
            fb: "Nein. Ein versteckter Akkufehler ist beim kurzen Ansehen nicht erkennbar. Wer einen Mangel absichtlich verschweigt, haftet nach dem Allgemeinen Bürgerlichen Gesetzbuch (ABGB) trotz Ausschluss." }
        ] }
    ]
  };
  var MU = null;
  function musterStart() { MU = { i: 0, richtig: 0, beantwortet: false }; renderMuster(); }
  function renderMuster() {
    ansichtStarten("sp-muster-view");
    var s = MUSTER.schritte[MU.i];
    MU.beantwortet = false;
    app.appendChild(kopf(MUSTER.titel));
    app.appendChild(el("div", { class: "sp-rollen" }, [
      el("span", { class: "sp-schritt", text: "Schritt " + (MU.i + 1) + " von 3" }),
      el("span", { class: "sp-rolle", "data-rolle": s.rolle, text: "Deine Rolle: " + s.rolle })
    ]));
    var karte = el("section", { class: "sp-karte" });
    if (s.beweis) {
      karte.appendChild(el("div", { class: "sp-beweis", role: "note" }, [
        el("span", { class: "sp-beweis-marke", text: "Neuer Beweis!" }),
        el("span", { class: "sp-beweis-text", text: s.beweis })
      ]));
      karte.appendChild(el("p", { class: "sp-frage" }, [el("b", { text: s.frage })]));
    } else {
      karte.appendChild(el("p", { class: "sp-lage", text: s.text }));
      karte.appendChild(el("p", { class: "sp-frage" }, [el("b", { text: s.frage })]));
    }
    var opts = el("div", { class: "sp-opts" });
    s.optionen.forEach(function (o) {
      opts.appendChild(el("button", { class: "opt sp-opt", type: "button", "data-richtig": o.richtig ? "1" : "0", text: o.text, onclick: function (ev) { musterAntwort(o, ev.currentTarget, opts); } }));
    });
    karte.appendChild(opts);
    karte.appendChild(el("div", { class: "sp-feedback", id: "sp-feedback", "aria-live": "polite" }));
    app.appendChild(karte);
    app.appendChild(fuss());
  }
  function musterAntwort(o, btn, opts) {
    if (MU.beantwortet) return;
    MU.beantwortet = true;
    if (o.richtig) MU.richtig++;
    Array.prototype.forEach.call(opts.children, function (b) {
      b.disabled = true;
      if (b.getAttribute("data-richtig") === "1") b.classList.add("right");
    });
    if (!o.richtig) btn.classList.add("wrong");
    var fb = document.getElementById("sp-feedback");
    fb.className = "sp-feedback " + (o.richtig ? "ok" : "nok");
    fb.appendChild(el("p", { class: "sp-fb-kopf", text: o.richtig ? lob() : "Leider nicht richtig." }));
    fb.appendChild(el("p", { class: "sp-fb-text", text: o.fb }));
    var letzte = MU.i === 2;
    var w = el("button", { class: "btn primary sp-weiter", type: "button", text: letzte ? "Zum Ergebnis" : "Weiter", onclick: function () {
      if (letzte) renderMusterEnde(); else { MU.i++; renderMuster(); }
      oben();
    } });
    fb.appendChild(w);
    w.focus({ preventScroll: true });
  }
  function renderMusterEnde() {
    ansichtStarten();
    var xp = MU.richtig * 10;
    plusXp(xp);
    app.appendChild(kopf(MUSTER.titel));
    app.appendChild(el("section", { class: "sp-ende sieg" }, [
      el("h2", { class: "sp-ende-titel", text: "Fall abgeschlossen: " + MU.richtig + " von 3 richtig" }),
      el("p", { text: "Du hast Lena M. beraten, die Gegenseite geprüft und das Urteil gefällt. Trotz Gewährleistungsverzicht haftet Tom R., weil er den Akkuschaden absichtlich verschwiegen hat." }),
      el("p", { class: "sp-ende-xp", text: "+" + xp + " XP" }),
      el("div", { class: "sp-ende-knoepfe" }, [
        el("button", { class: "btn primary", type: "button", text: "Nochmal spielen", onclick: function () { musterStart(); oben(); } }),
        el("button", { class: "btn ghost", type: "button", text: "Zur Startseite", onclick: zurStart })
      ])
    ]));
  }

  window.RQSpannung = { nachStart: nachStart, zurStart: zurStart };
  /* Falls die Startseite schon gezeichnet ist (app.js läuft vor dieser Datei), jetzt einsetzen. */
  if (app.querySelector("header.top.g-top") && app.querySelector(".g-grid") && !app.querySelector(".playhead")) nachStart();
})();

