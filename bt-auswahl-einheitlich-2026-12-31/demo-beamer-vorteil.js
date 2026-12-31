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
