
/* Nur Vorschau: öffnet direkt eine Übung mit Beleg in der Lehrkraft-Sicht. Nur lokale Demo-Daten. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("lehrkraft") !== "1") return;
  if (!window.BT_KONFIG || window.BT_KONFIG.testmodus !== true) return;
  const warte = ms => new Promise(r => setTimeout(r, ms));
  async function bis(fn, ms = 15000) {
    const ende = Date.now() + ms;
    while (Date.now() < ende) {
      try { if (fn()) return true; } catch (e) { }
      await warte(150);
    }
    return false;
  }
  async function start() {
    const cover = document.createElement("div");
    cover.id = "demo-direkteinstieg";
    cover.setAttribute("role", "status");
    cover.textContent = "Die Übung wird geöffnet …";
    cover.style.cssText = "position:fixed;inset:0;z-index:20000;display:flex;align-items:center;justify-content:center;background:#fff8e8;color:#302417;font:600 18px system-ui,sans-serif;text-align:center;padding:20px";
    document.body.appendChild(cover);
    try {
      await bis(() => document.readyState === "complete" && document.getElementById("app"));
      await warte(300);
      if (window.BT_TOUR) window.BT_TOUR.ende();
      if (!LZ.lehrkraft()) {
        if (!document.getElementById("lzform")) renderStart();
        await bis(() => document.getElementById("lzform"));
        const f = document.getElementById("lzform");
        if (!f) throw new Error("Demo-Anmeldung nicht verfügbar");
        document.getElementById("lzcode").value = "BT-TEST-BUCH-UNGS-TRAN";
        f.requestSubmit();
        if (!await bis(() => LZ.lehrkraft())) throw new Error("Demo-Anmeldung fehlgeschlagen");
        await warte(500);
      }
      if (window.BT_TOUR) window.BT_TOUR.ende();
      const k = QS_KACHELN.find(x => x.titel === "Wareneinkauf");
      if (!k) throw new Error("Thema nicht gefunden");
      await qsVideosLaden();
      stufeSetzen("leicht");
      starteThema(k.id, true, "mit");
      if (!await bis(() => document.getElementById("aufgabe") && S.cur && qsHatBeleg(S.cur.a))) throw new Error("Übung nicht geöffnet");
      drawKeepScroll();
      if (window.BT_TOUR) window.BT_TOUR.ende();
      window.scrollTo(0, 0);
      cover.remove();
    } catch (e) {
      cover.remove();
      const p = document.createElement("p");
      p.setAttribute("role", "alert");
      p.textContent = "Die Übung konnte nicht direkt geöffnet werden. Bitte lade die Seite neu.";
      document.body.insertBefore(p, document.body.firstChild);
      console.error(e);
    }
  }
  if (document.readyState !== "complete") window.addEventListener("load", start, { once: true });
  else setTimeout(start, 0);
})();
