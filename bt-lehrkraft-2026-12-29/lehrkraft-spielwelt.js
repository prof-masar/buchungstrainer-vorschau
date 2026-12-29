/* Lehrkraft-Ansicht im Stil der Spielwelt (Vorschau 29.12.2026).
   Theorie-Duell am Beamer: Die Lehrkraft startet jedes Duell frei, unabhängig von Sternen. Nur lokal, kein Server. */
(function () {
  "use strict";
  const MON = {
    "1": { name: "Feilsch-Harpyie", svg: "harpyie" },
    "2": { name: "Paket-Mantikor", svg: "mantikor" },
    "3": { name: "Karten-Basilisk", svg: "basilisk" },
    "4": { name: "Mahn-Skorpion", svg: "skorpion" },
    "5": { name: "Steuer-Zyklop", svg: "zyklop" },
    "6": { name: "Lager-Troll", svg: "troll" },
    alle: { name: "Theorie-Leviathan", svg: "leviathan" }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bild = (svg, sz) => '<img class="lk-mon-img" src="monster/tf-' + svg + '.webp" alt="" width="' + sz + '" height="' + sz + '" decoding="async">';
  function etappeVon(key) {
    if (key === "alle") return "alle";
    const n = Number(key) || 1;
    return String(((n - 1) % 6) + 1);
  }
  function fragenFuer(key) {
    const alle = (window.BT_THEORIEFRAGEN || []).filter(q => q && q.aktiv !== false && q.einheit !== "E18");
    if (key === "alle") return alle.slice();
    return alle.filter(q => String(Number(q.etappe) || 1) === String(key));
  }
  function mischen(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  let D = null;
  function start(key) {
    key = String(key || "1");
    const ek = etappeVon(key);
    const pool = fragenFuer(ek);
    if (!pool.length) return;
    D = { key: ek, m: MON[ek], liste: mischen(pool), i: 0, hp: 5, herzen: 3, geloest: false, richtig: false, fertig: "", wahl: null, paare: {}, luecken: [] };
    zeigen();
  }
  function frageHtml(q) {
    if (q.typ === "rf") {
      return '<div class="lkd-opts">' + [["true", "Richtig"], ["false", "Falsch"]].map(o => '<button type="button" class="lkd-opt" data-rf="' + o[0] + '">' + o[1] + "</button>").join("") + "</div>";
    }
    if (q.typ === "sc") {
      return '<div class="lkd-opts">' + (q.optionen || []).map((o, i) => '<button type="button" class="lkd-opt" data-sc="' + i + '">' + esc(o) + "</button>").join("") + "</div>";
    }
    if (q.typ === "luecke") {
      const teile = String(q.frage).split("___");
      let txt = "";
      teile.forEach((t, i) => {
        txt += esc(t);
        if (i < teile.length - 1) txt += '<span class="lkd-luecke" data-l="' + i + '">' + esc(D.luecken[i] || "…") + "</span>";
      });
      return '<p class="lkd-frage">' + txt + '</p><div class="lkd-opts">' + (q.chips || []).map(c => '<button type="button" class="lkd-opt" data-chip="' + esc(c) + '">' + esc(c) + "</button>").join("") + '</div><button type="button" class="lkd-pruef" id="lkd-pruef">Prüfen</button>';
    }
    return '<div class="lkd-zu">' + (q.paare || []).map((p, i) => '<label class="lkd-zu-z"><span>' + esc(p.begriff) + '</span><select data-zu="' + i + '" aria-label="Zuordnung für ' + esc(p.begriff) + '"><option value="">Bitte wählen</option>' + (q.kategorien || []).map((k, ki) => '<option value="' + ki + '"' + (String(D.paare[i]) === String(ki) ? " selected" : "") + ">" + esc(k) + "</option>").join("") + "</select></label>").join("") + '</div><button type="button" class="lkd-pruef" id="lkd-pruef">Prüfen</button>';
  }
  function loesungText(q) {
    if (q.typ === "rf") return q.loesung ? "Richtig" : "Falsch";
    if (q.typ === "sc") return (q.optionen || [])[q.loesung] || "";
    if (q.typ === "luecke") return (q.luecken || q.loesung || []).join(", ");
    return (q.paare || []).map(p => p.begriff + ": " + ((q.kategorien || [])[p.loesung] || "")).join(" · ");
  }
  function pruefen(q) {
    if (q.typ === "rf") return String(D.wahl) === String(!!q.loesung);
    if (q.typ === "sc") return Number(D.wahl) === Number(q.loesung);
    if (q.typ === "luecke") {
      const soll = q.luecken || q.loesung || [];
      return soll.length > 0 && soll.every((w, i) => String(D.luecken[i] || "").trim() === String(w).trim());
    }
    return (q.paare || []).every((p, i) => Number(D.paare[i]) === Number(p.loesung));
  }
  function zeigen() {
    let ov = document.getElementById("lkd-ov");
    if (!ov) { ov = document.createElement("div"); ov.id = "lkd-ov"; ov.className = "lkd-ov"; document.body.appendChild(ov); }
    const q = D.liste[D.i % D.liste.length];
    const herz = n => "♥".repeat(Math.max(0, n)) + "♡".repeat(Math.max(0, 3 - n));
    let inhalt;
    if (D.fertig) {
      inhalt = '<div class="lkd-ende"><p class="lkd-kicker">Theorie-Duell</p><h2 id="lkd-h">' + (D.fertig === "sieg" ? "Geschafft! " + esc(D.m.name) + " ist besiegt." : "Das Monster hat noch Energie.") + "</h2><p>" + (D.fertig === "sieg" ? "Die Klasse hat 5 richtige Antworten geschafft." : "Kein Problem: einfach noch einmal spielen.") + '</p><div class="lkd-akt"><button type="button" class="lkd-pruef" id="lkd-nochmal">Noch einmal</button><button type="button" class="lkd-zu-btn" id="lkd-ende">Zurück</button></div></div>';
    } else {
      const frage = q.typ === "luecke" ? "" : '<p class="lkd-frage">' + esc(q.frage) + "</p>";
      inhalt = '<div class="lkd-kopf"><span class="lkd-mon">' + bild(D.m.svg, 72) + '</span><div><p class="lkd-kicker">Theorie-Duell am Beamer</p><h2 id="lkd-h">' + esc(D.m.name) + '</h2><p class="lkd-stand">Energie des Monsters: ' + D.hp + ' von 5 · Herzen der Klasse: <span aria-label="' + D.herzen + ' von 3">' + herz(D.herzen) + '</span></p></div><button type="button" class="lkd-x" id="lkd-x" aria-label="Duell schließen">×</button></div>'
        + '<p class="lkd-regel">5 richtige Antworten besiegen das Monster. Jede falsche Antwort kostet 1 Herz. Du startest das Duell frei, die Sterne der Klasse spielen hier keine Rolle.</p>'
        + frage + frageHtml(q)
        + (D.geloest ? '<div class="lkd-fb ' + (D.richtig ? "ok" : "bad") + '" role="status"><b>' + (D.richtig ? "Richtig!" : "Leider falsch.") + "</b> " + esc(q.erklaerung || "") + (D.richtig ? "" : " Lösung: " + esc(loesungText(q))) + '</div><button type="button" class="lkd-pruef" id="lkd-weiter">Weiter</button>' : "");
    }
    ov.innerHTML = '<div class="lkd-karte" role="dialog" aria-modal="true" aria-labelledby="lkd-h">' + inhalt + "</div>";
    binden(ov, q);
    const f = ov.querySelector("#lkd-weiter, #lkd-nochmal, .lkd-opt, #lkd-x");
    if (f) f.focus();
  }
  function auswerten(q) {
    D.richtig = pruefen(q);
    D.geloest = true;
    if (D.richtig) D.hp--; else D.herzen--;
    zeigen();
    if (D.hp <= 0) { D.fertig = "sieg"; zeigen(); }
    else if (D.herzen <= 0) { D.fertig = "nieder"; zeigen(); }
  }
  function binden(ov, q) {
    const zu = () => { ov.remove(); D = null; };
    const x = ov.querySelector("#lkd-x"); if (x) x.onclick = zu;
    const ende = ov.querySelector("#lkd-ende"); if (ende) ende.onclick = zu;
    const noch = ov.querySelector("#lkd-nochmal"); if (noch) noch.onclick = () => start(D.key);
    ov.onclick = e => { if (e.target === ov) zu(); };
    if (D.fertig) return;
    ov.querySelectorAll("[data-rf]").forEach(b => b.onclick = () => { if (D.geloest) return; D.wahl = b.dataset.rf; auswerten(q); });
    ov.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => { if (D.geloest) return; D.wahl = b.dataset.sc; auswerten(q); });
    ov.querySelectorAll("[data-chip]").forEach(b => b.onclick = () => {
      if (D.geloest) return;
      const soll = (q.luecken || []).length;
      let idx = -1;
      for (let i = 0; i < soll; i++) if (!D.luecken[i]) { idx = i; break; }
      if (idx < 0) idx = soll - 1;
      D.luecken[idx] = b.dataset.chip;
      zeigen();
    });
    ov.querySelectorAll("[data-zu]").forEach(s => s.onchange = () => { D.paare[s.dataset.zu] = s.value; });
    const pr = ov.querySelector("#lkd-pruef"); if (pr) pr.onclick = () => auswerten(q);
    const w = ov.querySelector("#lkd-weiter");
    if (w) w.onclick = () => { D.i++; D.geloest = false; D.richtig = false; D.wahl = null; D.paare = {}; D.luecken = []; zeigen(); };
  }
  function auswahlOeffnen() {
    let ov = document.getElementById("lkd-wahl");
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "lkd-wahl"; ov.className = "lkd-ov";
    const keys = ["1", "2", "3", "4", "5", "6", "alle"];
    ov.innerHTML = '<div class="lkd-karte" role="dialog" aria-modal="true" aria-labelledby="lkd-wh"><div class="lkd-kopf"><div><p class="lkd-kicker">Theorie-Duell am Beamer</p><h2 id="lkd-wh">Welches Monster?</h2></div><button type="button" class="lkd-x" id="lkd-wx" aria-label="Auswahl schließen">×</button></div>'
      + '<p class="lkd-regel">Du startest jedes Duell frei. Bei den Schülerinnen und Schülern öffnet sich ein Theorie-Monster erst, wenn alle freigegebenen Themen davor mindestens 1 Stern haben. Der Leviathan braucht alle Themen. Die Theorie sperrt nie den Boss.</p>'
      + '<div class="lkd-liste">' + keys.map(k => { const m = MON[k]; return '<button type="button" class="lkd-station" data-tf-start="' + k + '">' + bild(m.svg, 52) + "<span><small>" + (k === "alle" ? "Alle Themen" : "Etappe " + k) + "</small><b>" + esc(m.name) + "</b></span></button>"; }).join("") + "</div></div>";
    document.body.appendChild(ov);
    ov.querySelector("#lkd-wx").onclick = () => ov.remove();
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    ov.querySelectorAll("[data-tf-start]").forEach(b => b.onclick = () => { const k = b.dataset.tfStart; ov.remove(); start(k); });
    ov.querySelector(".lkd-station").focus();
  }
  function karteHtml(id) {
    return '<button type="button" class="ls-karte ls-modus ls-ka-k lk-tf-karte" id="' + id + '"><span class="ls-ka-ico">' + bild("harpyie", 56) + '</span><span class="ls-ka-txt"><h2>Theorie-Duell am Beamer</h2><p class="ls-erkl">Gemeinsam gegen ein Theorie-Monster. Du startest frei.</p></span></button>';
  }

  /* Avatare für diese Klasse: gut sichtbar auf der Klassenkarte. Opt-in, Standard aus. Nutzt denselben Schalter wie „Fortschritt“. */
  const AV = { id: null, aktiv: false, geladen: false, laeuft: false, fehler: "" };
  async function avLaden(id) {
    if (!window.LS_KW || !LS_KW.avatarAbrufen) { AV.geladen = true; return; }
    const r = await LS_KW.avatarAbrufen(+id);
    if (String(AV.id) !== String(id)) return;
    AV.geladen = true;
    if (r && r.ok) { AV.aktiv = !!r.aktiv; AV.fehler = ""; }
    else AV.fehler = "Der Stand der Avatare konnte gerade nicht geladen werden.";
    avMalen();
  }
  function avHtml() {
    const an = AV.geladen && AV.aktiv;
    const zustand = !AV.geladen ? "…" : (an ? "an" : "aus");
    return '<section class="lk-av-schalter" id="lk-av-schalter" aria-labelledby="lk-av-titel">'
      + '<div class="lk-av-tx"><h2 id="lk-av-titel">Avatare für diese Klasse</h2>'
      + '<p>Wenn du sie einschaltest, bekommt jede Schülerin und jeder Schüler einen zufälligen Tier-Avatar, ohne Namen. Standard ist aus.</p>'
      + (AV.geladen && !AV.aktiv ? '<button type="button" class="lk-av-hinweis" id="lk-av-einschalten">Avatare sind aus – einschalten?</button>' : '')
      + (AV.fehler ? '<p class="lk-av-fehler" role="alert">' + esc(AV.fehler) + '</p>' : '')
      + '</div>'
      + '<button type="button" class="lk-av-sw" id="lk-av-sw" role="switch" aria-checked="' + (an ? 'true' : 'false') + '" aria-labelledby="lk-av-titel"' + (AV.laeuft || !AV.geladen ? ' disabled' : '') + '>'
      + '<span class="lk-av-spur" aria-hidden="true"><span class="lk-av-knopf"></span></span><span class="lk-av-wort">' + zustand + '</span></button>'
      + '</section>';
  }
  function avMalen() {
    const host = document.getElementById("lk-av-schalter");
    if (!host) return;
    const neu = document.createElement("div");
    neu.innerHTML = avHtml();
    host.replaceWith(neu.firstElementChild);
    avBinden();
  }
  async function avSetzen(an) {
    if (AV.laeuft || !AV.id) return;
    AV.laeuft = true; AV.fehler = ""; avMalen();
    const r = window.LS_KW && LS_KW.avatarToggle ? await LS_KW.avatarToggle(+AV.id, !!an) : { ok: false };
    AV.laeuft = false;
    if (r && r.ok) AV.aktiv = !!r.aktiv;
    else AV.fehler = "Umschalten hat nicht geklappt. Bitte versuche es gleich noch einmal.";
    AV.geladen = true;
    avMalen();
  }
  function avBinden() {
    const sw = document.getElementById("lk-av-sw");
    if (sw) sw.onclick = () => avSetzen(!(AV.geladen && AV.aktiv));
    const h = document.getElementById("lk-av-einschalten");
    if (h) h.onclick = () => avSetzen(true);
  }
  function avKarte() {
    const karte = document.getElementById("ls-ka");
    if (!karte) return;
    const id = karte.dataset.klasse;
    if (!document.getElementById("lk-av-schalter")) {
      const code = document.getElementById("ls-ka-code");
      if (code) code.insertAdjacentHTML("afterend", avHtml());
      avBinden();
    }
    if (id && String(AV.id) !== String(id)) {
      AV.id = id; AV.geladen = false; AV.aktiv = false; AV.fehler = "";
      avLaden(id);
    }
  }

  function karten() {
    const gruppe = document.querySelector(".ls-gr-unterricht .ls-ka-gr-kacheln");
    if (gruppe && !document.getElementById("lk-tf-hub")) gruppe.insertAdjacentHTML("beforeend", karteHtml("lk-tf-hub"));
    const ohne = document.querySelector("#ls-modi.ls-modi-solo-start");
    if (ohne && !document.getElementById("lk-tf-solo")) ohne.insertAdjacentHTML("beforeend", karteHtml("lk-tf-solo"));
    ["lk-tf-hub", "lk-tf-solo"].forEach(id => {
      const b = document.getElementById(id);
      if (b && !b.dataset.gebunden) { b.dataset.gebunden = "1"; b.onclick = auswahlOeffnen; }
    });
    document.querySelectorAll("[data-tf-duell]").forEach(b => {
      if (b.dataset.gebunden) return;
      b.dataset.gebunden = "1";
      b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); start(b.dataset.tfDuell); };
    });
  }
  const link = document.createElement("link");
  link.rel = "stylesheet"; link.href = "lkd.css?v=lehrkraft-20261229";
  document.head.appendChild(link);
  const touch = document.createElement("style");
  touch.textContent = "#lehrerstart .ls-kopf button.kb-knopf, #lehrerstart .ls-kopf button.bf-knopf, #lehrerstart .ls-kopf button.bt-neu-hier, #lehrerstart .ls-kopf button.hf-knopf, #lehrerstart.ls-start-hub > .ls-kopf #bt-neu-hier.im-kopf:not([hidden]), #lehrerstart.ls-start-hub > .ls-kopf .hf-knopf:not([hidden]), #lehrerstart.ls-start-hub > .ls-kopf .bf-ls:not([hidden]), #lehrerstart.ls-start-hub > .ls-kopf .kb-knopf:not([hidden]), button.kb-beenden, button.ls-code-neu-klein, button.vt-alle, button.ik-fuss{min-height:44px!important;height:auto!important}";
  document.head.appendChild(touch);
  new MutationObserver(() => { if (touch.parentElement !== document.head || document.head.lastElementChild !== touch) document.head.appendChild(touch); }).observe(document.documentElement, { childList: true, subtree: true });
  function los() {
    karten();
    avKarte();
    new MutationObserver(() => { karten(); avKarte(); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      const a = document.getElementById("lkd-ov") || document.getElementById("lkd-wahl");
      if (a) { a.remove(); D = null; }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else los();
})();
