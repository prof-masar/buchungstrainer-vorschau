/* Nur Vorschau bt-lehrkraft-2026-12-29: Demo-Zugang für Lehrkräfte, ohne echtes Konto.
   Nutzt die vorhandene lokale Testumgebung (konfig.js testmodus). Alle Aufrufe an echte Server werden hier abgefangen. */
(function () {
  "use strict";
  const echt = /api\.profmasar\.at/i;
  const antwort = () => new Response(JSON.stringify({ ok: false, fehler: "nicht_verfuegbar", demo: true }), { status: 200, headers: { "Content-Type": "application/json" } });
  const live = { code: "DEM24A", token: "demo-token", modus: "tempo", phase: "lobby", faelle: [], aktuell: "", dabei: 6, offen: true };
  function liveAntwort(url, init) {
    let body = {};
    try { body = init && init.body ? JSON.parse(init.body) : {}; } catch (e) { body = {}; }
    const aktion = body.aktion || "";
    if (url.indexOf("sitzung.php") >= 0) {
      if (aktion === "neu") {
        live.modus = body.modus || "live";
        live.faelle = Array.isArray(body.faelle) ? body.faelle.slice() : [];
        live.phase = "lobby";
        live.aktuell = "";
        live.offen = true;
        return { ok: true, code: live.code, token: live.token };
      }
      if (aktion === "reihe") {
        if (Array.isArray(body.faelle)) live.faelle = body.faelle.slice();
        return { ok: true };
      }
      if (aktion === "fall") {
        live.phase = "fall";
        live.aktuell = body.fall || live.aktuell;
        return { ok: true, faelle: live.faelle.slice() };
      }
      if (aktion === "abschliessen") { live.phase = "abschluss"; return { ok: true }; }
      if (aktion === "ende" || aktion === "loeschen") { live.offen = false; return { ok: true }; }
      return { ok: true };
    }
    if (url.indexOf("pruefung.php") >= 0) {
      if (aktion === "starten") {
        window.__demoPruefung = body.aufgaben_json;
        return { ok: true, pruefung_id: body.code, token: "demo-pruefung-token" };
      }
      if (aktion === "beenden") {
        window.__demoPruefung = null;
        return { ok: true };
      }
      return { ok: true, stats: { abgaben: 0, schnittPunkte: 0, schnittProzent: 0, aufgaben: [] } };
    }
    if (url.indexOf("klasse.php") >= 0) {
      return {
        ok: true, offen: live.offen, phase: live.phase, modus: live.modus,
        dabei: live.dabei, code: live.code, aktuell: live.aktuell,
        faelle: live.faelle.slice(), reihe: live.faelle.slice(),
        fertig: 4, richtig: 3, zu_wenige: false
      };
    }
    return null;
  }
  const of = window.fetch;
  if (of) window.fetch = function (input, init) {
    const url = typeof input === "string" ? input : (input && input.url) || String(input || "");
    if (echt.test(url)) {
      const lokal = liveAntwort(url, init || (input && typeof input === "object" ? input : null));
      if (lokal) return Promise.resolve(new Response(JSON.stringify(lokal), { status: 200, headers: { "Content-Type": "application/json" } }));
      return Promise.resolve(antwort());
    }
    return of.apply(this, arguments);
  };
  const xo = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, url) {
    if (echt.test(String(url))) arguments[1] = "demo-gesperrt.json";
    return xo.apply(this, arguments);
  };
  if (navigator.sendBeacon) {
    const sb = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = function (url, d) { if (echt.test(String(url))) return true; return sb(url, d); };
  }

  function banner() {
    if (document.getElementById("lk-demo-band")) return;
    const b = document.createElement("div");
    b.id = "lk-demo-band";
    b.setAttribute("role", "note");
    b.innerHTML = '<b>Demo</b> · Beispielklasse „Testklasse 2AK“, nur Beispieldaten. Nichts wird gespeichert oder an einen Server geschickt.';
    document.body.insertBefore(b, document.body.firstChild);
  }
  const st = document.createElement("style");
  st.textContent = "#lk-demo-band{position:sticky;top:0;z-index:9000;background:#fff4d6;color:#5a3d00;border-bottom:2px solid #b7791f;padding:6px 12px;font:600 14px/1.35 system-ui,sans-serif;text-align:center}"
    + "#lk-demo-band b{display:inline-block;background:#7a4b00;color:#fff;border-radius:6px;padding:1px 7px;margin-right:4px;letter-spacing:.04em}"
    + "#lk-demo-start{display:block;width:100%;min-height:48px;margin:14px 0 4px;font:inherit;font-weight:800;font-size:1.05rem;border-radius:12px;border:2px solid #1f5f5a;background:#1f5f5a;color:#fff;cursor:pointer}"
    + "#lk-demo-hinweis{margin:6px 0 0;font-size:.92rem;color:#3d4757}";
  document.head.appendChild(st);

  function loginKnopf() {
    const f = document.getElementById("anmform");
    if (!f || document.getElementById("lk-demo-start")) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "lk-demo-start"; b.textContent = "Demo starten";
    const h = document.createElement("p");
    h.id = "lk-demo-hinweis"; h.textContent = "Ohne Konto: öffnet die Lehreransicht mit der Beispielklasse.";
    f.parentElement.insertBefore(b, f);
    f.parentElement.insertBefore(h, f);
    b.onclick = () => {
      const i = document.getElementById("schluessel");
      if (i) i.value = "BT-TEST-BUCH-UNGS-TRAN";
      if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event("submit", { cancelable: true }));
    };
  }
  function los() {
    banner();
    loginKnopf();
    new MutationObserver(() => { banner(); loginKnopf(); }).observe(document.body, { childList: true, subtree: true });
    if (/[?&]demo=1/.test(location.search) && /beamer\.html$/.test(location.pathname) && !document.getElementById("ls-ka-code") && !document.querySelector(".ls-kl-chip")) {
      location.replace("lehrkraft.html?demo=1");
      return;
    }
    if (/[?&]demo=1/.test(location.search) && /lehrkraft\.html$/.test(location.pathname)) {
      let n = 0;
      const t = setInterval(() => {
        const b = document.getElementById("lk-demo-start");
        if (b) { clearInterval(t); b.click(); }
        else if (++n > 40) clearInterval(t);
      }, 150);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else los();
})();


/* Demo: Avatare sind immer aktiv. Nur lokale Beispieldaten, kein Server. */
(function () {
  const beispiel = [
    { avatar: "flinker-fuchs", stufe: "mittel", geloest: 8, fehler: 1, hilfe: 0, hilfebedarf: false },
    { avatar: "schlaue-eule", stufe: "leicht", geloest: 5, fehler: 3, hilfe: 2, hilfebedarf: true },
    { avatar: "mutiger-otter", stufe: "schwer", geloest: 6, fehler: 0, hilfe: 0, hilfebedarf: false },
    { avatar: "ruhiger-baer", stufe: "mittel", geloest: 4, fehler: 2, hilfe: 1, hilfebedarf: false }
  ];
  function lehrerMock() {
    if (!window.LS_KW || LS_KW.__demoAvatar) return;
    LS_KW.__demoAvatar = true;
    const antwort = () => ({ ok: true, aktiv: true, tempo: beispiel.slice(), hausuebung: beispiel.slice(0, 3) });
    LS_KW.avatarAbrufen = async () => antwort();
    LS_KW.avatarToggle = async () => antwort();
    LS_KW.avatarLeeren = async () => antwort();
  }
  function schuelerMock() {
    const T = window.BT_TESTSERVER;
    if (!T || T.__demoAvatar) return;
    T.__demoAvatar = true;
    const orig = T.post.bind(T);
    T.post = async function (pfad, daten) {
      if (String(pfad).indexOf("/api/avatar.php") >= 0) {
        const a = (daten && daten.aktion) || "";
        if (a === "zuweisen") return { ok: true, aktiv: true, avatar: "flinker-fuchs" };
        if (a === "status") return { ok: true, aktiv: true };
        return { ok: true, aktiv: true };
      }
      return orig(pfad, daten);
    };
  }
  lehrerMock(); schuelerMock();
  document.addEventListener("DOMContentLoaded", () => { lehrerMock(); schuelerMock(); });
  setTimeout(() => { lehrerMock(); schuelerMock(); }, 0);
})();
