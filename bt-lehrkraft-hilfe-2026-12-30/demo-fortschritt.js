/* Nur Vorschau: öffnet die Fortschrittsseite der Lehrkraft mit Beispieldaten. */
(function () {
  "use strict";
  const q = new URLSearchParams(location.search);
  if (q.get("fortschritt") !== "demo") return;
  if (!window.BT_KONFIG || window.BT_KONFIG.testmodus !== true) return;
  const warte = ms => new Promise(r => setTimeout(r, ms));
  async function start() {
    const cover = document.createElement("div");
    cover.textContent = "Der Fortschritt wird geöffnet …";
    cover.setAttribute("role", "status");
    cover.style.cssText = "position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;background:#fff8e8;color:#302417;font:600 18px system-ui,sans-serif";
    document.body.appendChild(cover);
    try {
      for (let n = 0; n < 100; n++) {
        if (typeof S !== "undefined" && S && window.LS_KW && typeof lsFortschrittOeffnen === "function" && document.readyState === "complete" && n >= 8) break;
        await warte(150);
      }
      if (window.BT_TOUR) window.BT_TOUR.ende();
      LS_KW.fortschritt = async () => ({
        ok: true, geraete: 8, min: 5, bis: "2027-08-31",
        summe: { uebend: 8, prozent_uebend: 100, sterne_schnitt: 6.5, belege_schnitt: 5.8, prozent_richtig: 86, zu_wenige: false }
      });
      const tempo = [
        { avatar: "flinker-fuchs", stufe: "mittel", geloest: 8, fehler: 1, hilfe: 0, hilfebedarf: false },
        { avatar: "schlaue-eule", stufe: "leicht", geloest: 5, fehler: 3, hilfe: 2, hilfebedarf: true },
        { avatar: "mutiger-otter", stufe: "schwer", geloest: 6, fehler: 0, hilfe: 0, hilfebedarf: false }
      ];
      LS_KW.avatarAbrufen = async () => ({ ok: true, aktiv: true, tempo: tempo.slice(), hausuebung: [] });
      LS_KW.avatarToggle = async () => ({ ok: true, aktiv: true, tempo: tempo.slice(), hausuebung: [] });
      LS_KW.avatarLeeren = async () => ({ ok: true, aktiv: true, tempo: [], hausuebung: [] });
      const klasse = (LS_HUB.klassen || [])[0] || { id: 1, name: "Testklasse 2AK", code: "DEM24A" };
      const originalCode = LS_KW.klassencode;
      LS_KW.klassencode = k => originalCode.call(LS_KW, k) || "DEMO2AK";
      if (typeof lsHubWahlSetzen === "function") lsHubWahlSetzen(klasse.id);
      lsFortschrittOeffnen({ id: klasse.id, name: klasse.name, hinweis: klasse.hinweis || "" }, "hausuebung");
      for (let n = 0; n < 40 && !(S.lsFort && S.lsFort.av.geladen && S.lsFort.daten); n++) await warte(100);
      if (!S.lsFort) throw new Error("Fortschritt nicht geöffnet");
      S.lsFort.av.einzelOffen = true;
      lsAvZeichnen(S.lsFort);
      if (window.BT_TOUR) window.BT_TOUR.ende();
      await warte(200);
      window.scrollTo(0, 0);
      cover.remove();
    } catch (e) {
      cover.remove();
      const p = document.createElement("p");
      p.setAttribute("role", "alert");
      p.textContent = "Der Fortschritt konnte nicht direkt geöffnet werden. Bitte lade die Seite neu.";
      document.body.insertBefore(p, document.body.firstChild);
      console.error(e);
    }
  }
  if (document.readyState !== "complete") window.addEventListener("load", start, { once: true });
  else setTimeout(start, 0);
})();
