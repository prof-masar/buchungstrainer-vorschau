/* Nur Vorschau: zweiter Symbolstil über ?symbole=b */
(function () {
  if (new URLSearchParams(location.search).get("symbole") === "b") {
    window.BT_VORSCHAU_SYMBOLE = {"solo": "<svg class=\"ls-ka-sym bt-ka-illu\" viewBox=\"0 0 48 48\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"#5d391e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 31 L24 8 L46 8 L46 30 Z\" fill=\"#f6e7cd\" stroke=\"none\"/><path d=\"M16 33 L25 9 M16 36 L44 30\" fill=\"none\" stroke=\"#a64e26\" stroke-dasharray=\"1.5 3\"/><path d=\"M23 4 H45 Q47 4 47 6 Q47 8 45 8 H23 Q21 8 21 6 Q21 4 23 4 Z\" fill=\"none\" /><path d=\"M24 8 H45 V28 H24 Z\" fill=\"none\" /><path d=\"M28 14 H40 M28 19 H37 M28 24 H33\" fill=\"none\" stroke=\"#a64e26\"/><rect x=\"3\" y=\"29\" width=\"20\" height=\"12\" rx=\"3\" fill=\"none\"/><circle cx=\"17\" cy=\"35\" r=\"3.5\" fill=\"none\"/><path d=\"M7 34 H10 M8 41 V44 M19 41 V44 M34 28 V43 M28 44 H40\" fill=\"none\" /></svg>", "lzk": "<svg class=\"ls-ka-sym bt-ka-illu\" viewBox=\"0 0 48 48\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"#5d391e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"4\" width=\"23\" height=\"36\" rx=\"4\" fill=\"none\"/><rect x=\"15\" y=\"9\" width=\"17\" height=\"25\" rx=\"1.5\" fill=\"none\" stroke-width=\"1.2\"/><path d=\"M21 6.5 H26\" fill=\"none\" stroke-width=\"1.4\"/><path d=\"M12 23 C12 20 8 20 7 23 L7 32 C7 35 9 37 11 39 L16 45 H32 L37 37 C39 34 37 31 34 32 L29 36 H23 C20 36 19 33 22 32 L29 29 C32 27 30 24 27 25 L19 28 L16 30 C14 30 12 28 12 26 Z\" fill=\"none\" /><path d=\"M32 18 H37 Q39 18 39 20 Q39 22 36 22 H35 M32 23 H36\" fill=\"none\" /><circle cx=\"36\" cy=\"12\" r=\"8\" fill=\"#fff8e8\" stroke=\"#26713d\"/><path d=\"M32 12 L35 15 L40 9\" fill=\"none\" stroke=\"#26713d\" stroke-width=\"2.6\"/></svg>", "sa": "<svg class=\"ls-ka-sym bt-ka-illu\" viewBox=\"0 0 48 48\" aria-hidden=\"true\" focusable=\"false\" fill=\"none\" stroke=\"#5d391e\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 8 H29 L34 13 V37 H10 Z\" fill=\"none\" /><path d=\"M6 4 H25 L30 9 V34 H6 Z\" fill=\"none\" /><path d=\"M25 4 V9 H30\" fill=\"none\" /><path d=\"M11 12 H22 M11 17 H20 M11 22 H18\" fill=\"none\" /><path d=\"M34 5 L39 2 L43 7 L29 25 L23 27 L25 20 Z\" fill=\"none\" stroke=\"#a64e26\"/><path d=\"M25 20 L29 25\" fill=\"none\" stroke=\"#a64e26\"/><path d=\"M25 28 H42 V34 H25 Z\" fill=\"none\" /><rect x=\"21\" y=\"33\" width=\"25\" height=\"10\" rx=\"2.5\" fill=\"none\"/><path d=\"M26 39 H41 V46 H26 Z\" fill=\"none\" /><path d=\"M29 42 H38\" fill=\"none\" stroke-width=\"1.3\"/><circle cx=\"42\" cy=\"36.5\" r=\".8\" fill=\"#5d391e\" stroke=\"none\"/></svg>"};
    if (typeof lsKaSym === "function") {
      document.querySelectorAll("#ls-quick, #ls-lzk, #ls-sa").forEach(function (el) {
        var name = el.id === "ls-quick" ? "solo" : (el.id === "ls-lzk" ? "lzk" : "sa");
        var ico = el.querySelector(".ls-ka-ico");
        if (ico) ico.innerHTML = window.BT_VORSCHAU_SYMBOLE[name];
      });
    }
  }
})();
/* Nur für die Vorschau (bt-auswahl-einheitlich-2026-12-31): öffnet die geänderten Ansichten direkt mit Beispielklasse 2AHW. */
(function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const demo = (params.get("demo") || "").toLowerCase();
  if (!demo) return;

  function demoKlasseSetzen() {
    if (typeof LS_HUB !== "object" || !LS_HUB) return;
    LS_HUB.status = "ok";
    LS_HUB.klassen = [
      { id: 1, name: "2AHW (Beispiel)", code: "2AHW-1234", hinweis: "2AHW1234", themen: ["qs-01","qs-02","qs-03","qs-06","qs-09","qs-12","qs-17","qs-19"] },
      { id: 2, name: "3BHW (Beispiel)", code: "3BHW-5678", hinweis: "3BHW5678", themen: ["qs-01","qs-03","qs-17"] }
    ];
    LS_HUB.wahl = 1;
    try {
      localStorage.setItem("bt_dp_letzte_idx", JSON.stringify({ k_1: "2AHW1234", last: "2AHW1234" }));
      localStorage.setItem("bt_dp_letzte_2AHW1234", JSON.stringify({
        code: "2AHW1234", klasseId: 1, klasseName: "2AHW (Beispiel)", beendet: true,
        payload: { items: [] },
        aufbewahrungBis: new Date(Date.now() + 86400000).toISOString()
      }));
    } catch (e) {}
  }

  function starteDemo() {
    if (typeof lsDigitalePruefungOeffnen !== "function" || typeof lsSchularbeitOeffnen !== "function" || !window.BT_AUSWAHL) {
      return setTimeout(starteDemo, 80);
    }
    demoKlasseSetzen();
    if (demo === "hub") {
      S.lehrerScreen = "hub";
      renderLehrerHub();
      return;
    }
    if (demo === "lzk-zusammenstellen") {
      S.lsDP = null;
      lsDigitalePruefungOeffnen();
      return;
    }
    if (demo === "schularbeit-zusammenstellen") {
      S.lsSA = null;
      lsSchularbeitOeffnen();
      return;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(starteDemo, 120));
  else setTimeout(starteDemo, 120);
})();
