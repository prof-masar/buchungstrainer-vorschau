/* Runde 2: Biom des aktuellen Gebiets für Übung, Ergebnis, Theorie-Duell und Kontenplan (nur Schüleransicht). */
(function () {
  "use strict";
  if (document.body.classList.contains("beamer")) return;
  var NAMEN = 7;
  function nr(n) { n = Number(n); if (!isFinite(n) || n < 1) return 1; return ((Math.floor(n) - 1) % 6) + 1; }
  function zoneVon(el) {
    var z = el && el.closest ? el.closest(".sw-zone") : null;
    if (!z) return 0;
    if (z.classList.contains("sw-z-ende")) return 7;
    var m = /(?:^|\s)sw-z-(\d+)(?:\s|$)/.exec(z.className || "");
    return m ? nr(m[1]) : 0;
  }
  function biomThema(id) {
    if (!id) return 0;
    try {
      var el = document.querySelector('.sw-zone [data-thema="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
      var z = zoneVon(el); if (z) return z;
    } catch (e) { }
    try {
      var E = (typeof btDynEtappen === "function" && btDynEtappen()) || (window.BT_BOSS && BT_BOSS.ETAPPEN) || [];
      for (var i = 0; i < E.length; i++) if ((E[i].themen || []).indexOf(id) >= 0) return nr(E[i].nr || i + 1);
    } catch (e) { }
    return 0;
  }
  var letztes = 0, tfWahl = "";
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest("[data-tf-lw], [data-tf-gegner]");
    if (t) tfWahl = t.dataset.tfLw || t.dataset.tfGegner || "";
  }, true);
  function ermitteln() {
    var ende = document.getElementById("lw-ende");
    if (ende) { var b = biomThema(ende.dataset.thema); if (b) letztes = b; return letztes || 1; }
    var tf = document.getElementById("tf-view");
    if (tf) {
      if (tfWahl === "alle") return 7;
      if (tfWahl) return nr(tfWahl);
      return letztes || 1;
    }
    var app = document.getElementById("app");
    if (!app) return 0;
    if (app.querySelector("#boss-start, #boss-sieg, #boss-niederlage, .boss-kampf")) { return letztes || 1; }
    if (typeof S === "object" && S && S.cur && app.querySelector("#aufgabe, .ul-layout, #qs0, [data-qs0-id]")) {
      var t = "";
      try { t = S.lauf ? laufThema(S.lauf, S.cur.a && S.cur.a.id) : ""; } catch (e) { }
      if (!t) { try { t = fallThemaId ? fallThemaId(S.cur.a) : ""; } catch (e) { } }
      var bt = biomThema(t);
      if (bt) { letztes = bt; return bt; }
      return letztes || 1;
    }
    if (app.querySelector("#auswertung")) return letztes || 1;
    return 0;
  }
  var geplant = false;
  function anwenden() {
    geplant = false;
    var b = 0;
    try { b = ermitteln(); } catch (e) { b = 0; }
    var jetzt = document.body.getAttribute("data-sw-biom") || "";
    if (b && String(b) !== jetzt) document.body.setAttribute("data-sw-biom", String(b));
    else if (!b && jetzt) document.body.removeAttribute("data-sw-biom");
  }
  function planen() {
    if (geplant) return;
    geplant = true;
    /* Nach dem ersten Bild anwenden, damit der Klick nicht auf das Hintergrundbild wartet. */
    requestAnimationFrame(function () { setTimeout(anwenden, 0); });
  }
  function start() {
    var app = document.getElementById("app");
    if (app) new MutationObserver(planen).observe(app, { childList: true });
    new MutationObserver(planen).observe(document.body, { childList: true });
    anwenden();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
