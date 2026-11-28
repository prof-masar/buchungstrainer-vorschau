/* Lizenzseite für Lehrkräfte (OeAD-Kernversion). Anmelden mit dem Lehrkraft-Schlüssel, Klassen anlegen, Klassencode zeigen und neu erzeugen,
   belegte Plätze sehen und freigeben, optional Themen freigeben. Server-Adresse nur in konfig.js; im Testmodus antwortet lizenz-test.js.
   Im Browser gespeichert (nur auf diesem Gerät): Geräte-Kennung und Token dieser Seite, die Klassencodes (der Server kennt sie nur als Hash). */
(function () {
  "use strict";
  const K = window.BT_KONFIG || {}, T = K.testmodus ? window.BT_TESTSERVER : null;
  const P_ = "buchungstrainer:lehrkraft:", K_GER = P_ + "geraet", K_TOK = P_ + "token", K_CODES = P_ + "codes";
  const app = document.getElementById("app");
  const THEMEN = Array.isArray(window.BT_THEMEN) ? window.BT_THEMEN : [];
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const datumAT = ymd => { const [y, m, d] = String(ymd).split("-"); return `${d}.${m}.${y}`; };
  const ZEICHEN = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  let daten = null, meldung = null, offenThemen = {}, laeuft = false;

  function geraet() {
    let g = ls.get(K_GER);
    if (!g || !/^[A-Za-z0-9-]{16,64}$/.test(g)) { g = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); ls.set(K_GER, g); }
    return g;
  }
  const codes = () => { try { const c = JSON.parse(ls.get(K_CODES) || "{}"); return c && typeof c === "object" ? c : {}; } catch (e) { return {}; } };
  function codeMerken(lizenz, id, code) { const c = codes(); c[lizenz] = c[lizenz] || {}; if (code) c[lizenz][id] = code; else delete c[lizenz][id]; ls.set(K_CODES, JSON.stringify(c)); }
  function codeVon(lizenz, k) {
    const c = (codes()[lizenz] || {})[k.id];
    if (c && c.slice(-4) === k.hinweis) return c;
    if (T) { const f = T.FEST.find(f => f.klasse.name === k.name && f.klasse.code.slice(-4) === k.hinweis); if (f) return f.klasse.code.slice(0, 4) + "-" + f.klasse.code.slice(4); }
    return "";
  }
  async function post(pfad, daten) {
    if (T) { try { return await T.post(pfad, daten); } catch (e) { return { ok: false, fehler: "nicht_verfuegbar" }; } }
    if (!K.lizenzServer) return { ok: false, fehler: "nicht_verfuegbar" };
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 10000);
    try {
      const r = await fetch(K.lizenzServer.replace(/\/$/, "") + pfad, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(daten), mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", signal: ac.signal });
      let j = null; try { j = await r.json(); } catch (e) { }
      return j && typeof j === "object" ? j : { ok: false, fehler: "nicht_verfuegbar" };
    } catch (e) { return { ok: false, fehler: "nicht_verfuegbar" }; } finally { clearTimeout(to); }
  }
  const TEXTE = {
    ungueltig: "Diesen Schlüssel gibt es nicht. Bitte prüfe die Schreibweise.",
    format: "Der Schlüssel sieht so aus: BT-XXXX-XXXX-XXXX-XXXX.",
    keine_lehrkraft: "Das ist kein Schlüssel für Lehrkräfte. Schülerinnen und Schüler brauchen nur den Klassencode.",
    abgelaufen: "Diese Lizenz ist abgelaufen. Lizenzen gelten bis 31. August.",
    noch_nicht_gueltig: "Diese Lizenz gilt noch nicht.",
    inaktiv: "Diese Lizenz ist gesperrt.",
    voll: "Mit diesem Schlüssel sind schon zu viele Lehrkraft-Geräte angemeldet. Melde ein anderes Gerät ab.",
    testbetrieb: "Im Testmodus gelten nur Testschlüssel (BT-TEST-…).",
    zu_viele_versuche: "Zu viele Versuche. Bitte warte 15 Minuten.",
    zu_viele_klassen: "Du hast schon die höchste Zahl an Klassen. Lösche zuerst eine Klasse.",
    name: "Bitte einen Namen für die Klasse eingeben (höchstens 40 Zeichen).",
    themen: "Die Themen konnten nicht gespeichert werden.",
    klasse_unbekannt: "Diese Klasse gibt es nicht mehr.",
    nicht_verfuegbar: "Keine Verbindung zum Lizenzserver. Bitte versuche es gleich noch einmal.",
    fehler: "Das hat nicht geklappt. Bitte versuche es noch einmal."
  };
  const text = f => TEXTE[f] || TEXTE.fehler;
  function norm(e) {
    let s = String(e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (s.length === 18 && s.startsWith("BT")) s = s.slice(2);
    if (s.length !== 16 || [...s].some(c => !ZEICHEN.includes(c))) return null;
    return "BT-" + s.match(/.{4}/g).join("-");
  }
  // Abgelaufene Anmeldung, Gerät abgemeldet oder Lizenz weg: zurück zur Anmeldung
  function abmeldenLokal(f) { ls.del(K_TOK); daten = null; meldung = f ? { art: "err", text: f === "freigegeben" || f === "token_ungueltig" ? "Bitte melde dich neu an." : text(f) } : null; }
  // Geteilte Schulrechner: Gerätekennung, Anmeldung und Klassencodes dieser Seite aus dem Browser entfernen. Der Server wird nicht angesprochen.
  function lokalLoeschen() {
    if (!confirm("Lokale Daten dieser Seite löschen?\n\nGelöscht werden Gerätekennung, Anmeldung und gespeicherte Klassencodes in diesem Browser. Danach musst du dich neu anmelden; einen Klassencode siehst du dann nur nach „Code neu erzeugen“. Am Server ändert sich nichts.")) return;
    ls.del(K_GER); ls.del(K_TOK); ls.del(K_CODES);
    daten = null; offenThemen = {};
    meldung = { art: "ok", text: "Lokale Daten gelöscht: Gerätekennung, Anmeldung und Klassencodes sind aus diesem Browser entfernt." };
    zeichnen();
    const h = document.getElementById("anm"); if (h) { h.tabIndex = -1; h.focus(); }
  }
  function lokalBinden() { const b = document.getElementById("lokalweg"); if (b) b.onclick = lokalLoeschen; }
  const LOKAL_HINWEIS = `<p class="small muted lokalhinweis" id="lokalhinweis">Geteilter Rechner? „Lokale Daten löschen“ entfernt Gerätekennung, Anmeldung und Klassencodes aus diesem Browser. Mit „Abmelden“ vorher wird auch der Platz am Server frei.</p>`;
  async function lehrer(aktion, x) {
    const j = await post("/api/lehrer.php", Object.assign({ token: ls.get(K_TOK), geraet: geraet(), aktion }, x || {}));
    if (j.ok) { daten = j; return j; }
    if (["freigegeben", "token_ungueltig", "abgelaufen", "inaktiv", "keine_lehrkraft", "anfrage"].includes(j.fehler)) abmeldenLokal(j.fehler);
    else meldung = { art: "err", text: j.fehler === "voll" ? `Alle ${j.plaetze || ""} Plätze sind belegt.` : text(j.fehler) };
    return null;
  }
  async function laden() {
    if (!ls.get(K_TOK)) { zeichnen(); return; }
    const r = await post("/api/refresh.php", { token: ls.get(K_TOK), geraet: geraet() });   // frisches Token (gilt 1 Woche offline)
    if (r.ok) ls.set(K_TOK, r.token);
    else if (r.fehler !== "nicht_verfuegbar") { abmeldenLokal(r.fehler); zeichnen(); return; }
    await lehrer("uebersicht");
    zeichnen();
  }
  async function anmelden(eingabe) {
    const s = norm(eingabe);
    if (!s) { meldung = { art: "err", text: TEXTE.format }; zeichnen(eingabe); return; }
    const j = await post("/api/activate.php", { schluessel: s, geraet: geraet() });
    if (!j.ok) { meldung = { art: "err", text: text(j.fehler) }; zeichnen(eingabe); return; }
    if (j.rolle !== "lehrer") { await post("/api/release.php", { token: j.token, geraet: geraet() }); meldung = { art: "err", text: TEXTE.keine_lehrkraft }; zeichnen(eingabe); return; }
    ls.set(K_TOK, j.token); meldung = null;
    await lehrer("uebersicht"); zeichnen();
  }
  const themenText = k => k.themen === null ? "alle Themen" : k.themen.length === 0 ? "noch keine Themen freigegeben" : `${k.themen.length} von ${THEMEN.length} Themen freigegeben`;
  function klasseHtml(k) {
    const code = codeVon(daten.lizenz.hinweis, k);
    const alle = k.themen === null, gew = new Set(k.themen || []);
    return `<section class="card klasse" id="klasse-${k.id}" data-id="${k.id}" aria-labelledby="kn-${k.id}">
      <h2><span id="kn-${k.id}">${esc(k.name)}</span><small>${k.belegt} ${k.belegt === 1 ? "Gerät" : "Geräte"} · ${esc(themenText(k))}</small></h2>
      <div class="muted small">Klassencode für die Schülerinnen und Schüler</div>
      ${code ? `<div class="code" id="code-${k.id}">${esc(code)}</div>`
             : `<div class="code versteckt" id="code-${k.id}">…-${esc(k.hinweis)} · Der Code ist nur auf dem Gerät sichtbar, auf dem er erzeugt wurde. „Code neu erzeugen“ zeigt einen neuen.</div>`}
      <div class="knoepfe">
        ${code ? `<button type="button" class="linkbtn" data-a="kopieren">Code kopieren</button><button type="button" class="linkbtn" data-a="link">Link für die Klasse kopieren</button>` : ""}
        <button type="button" class="linkbtn" data-a="code_neu">Code neu erzeugen</button>
        ${k.belegt ? `<button type="button" class="linkbtn" data-a="plaetze_frei">Plätze freigeben (${k.belegt})</button>` : ""}
        ${T ? `<button type="button" class="linkbtn" data-a="testgeraet">+1 Testgerät</button>` : ""}
        <button type="button" class="linkbtn" data-a="klasse_loeschen">Klasse löschen</button>
      </div>
      <details class="themen"${offenThemen[k.id] ? " open" : ""} data-id="${k.id}"><summary>Themen freigeben (optional)</summary>
        <form class="themenform" data-id="${k.id}"><fieldset><legend class="sr">Welche Themen sieht die Klasse?</legend>
          <div class="wahl"><label><input type="radio" name="w-${k.id}" value="alle"${alle ? " checked" : ""}> Alle Themen</label><label><input type="radio" name="w-${k.id}" value="auswahl"${alle ? "" : " checked"}> Nur ausgewählte</label></div>
          <div class="liste" aria-disabled="${alle}">${THEMEN.map(t => `<label><input type="checkbox" value="${esc(t.id)}"${alle || gew.has(t.id) ? " checked" : ""}${alle ? " tabindex=\"-1\"" : ""}> ${esc(t.titel)}</label>`).join("")}</div>
          <button type="submit" class="btn">Themen speichern</button></fieldset></form></details>
    </section>`;
  }
  function zeichnen(eingabe) {
    const banner = T ? T.bannerHtml(false) : "";
    const m = meldung ? `<p class="msg ${meldung.art}" id="msg" role="status">${esc(meldung.text)}</p>` : `<p class="msg" id="msg" role="status"></p>`;
    if (!daten) {
      app.innerHTML = banner + `<section class="card" aria-labelledby="anm"><h2 id="anm">Anmelden</h2>
        <p>Melde dich mit deinem Lizenzschlüssel für Lehrkräfte an. Als Lehrkraft bist du kostenlos dabei: Du legst hier deine Klassen an und siehst im Buchungstrainer bei jeder Aufgabe die Lösung.</p>
        <form id="anmform" novalidate><div class="zeile"><label class="feld">Lizenzschlüssel<input id="schluessel" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="BT-XXXX-XXXX-XXXX-XXXX" value="${esc(eingabe || "")}"></label>
        <button class="btn primary" id="anmok" type="submit">Anmelden</button></div>${m}</form>
        <div class="knoepfe"><button type="button" class="linkbtn" id="lokalweg" aria-describedby="lokalhinweis">Lokale Daten löschen</button></div>${LOKAL_HINWEIS}</section>
        <footer class="foot"><a href="index.html">Zum Buchungstrainer</a> · Keine Namen, kein Tracking.</footer>`;
      if (T) T.bannerBinden();
      lokalBinden();
      document.getElementById("anmform").onsubmit = async ev => { ev.preventDefault(); if (laeuft) return; laeuft = true; const b = document.getElementById("anmok"); b.textContent = "Prüfe …"; b.setAttribute("aria-busy", "true"); try { await anmelden(document.getElementById("schluessel").value); } finally { laeuft = false; } };
      return;
    }
    const L = daten.lizenz, voll = L.belegt >= L.plaetze, pz = Math.min(100, Math.round(L.belegt / Math.max(1, L.plaetze) * 100));
    app.innerHTML = banner + `<section class="card" aria-labelledby="lzt"><h2 id="lzt">Deine Lizenz${L.test ? " (Test)" : ""}</h2>
      <div class="plaetze"><span class="zahl" id="belegt">${L.belegt} von ${L.plaetze}</span><span>Plätzen belegt</span></div>
      <div class="balken${voll ? " voll" : ""}" role="img" aria-label="${L.belegt} von ${L.plaetze} Plätzen belegt"><i style="width:${pz}%"></i></div>
      <p class="small muted">${voll ? "Alle Plätze sind belegt. Gib Plätze einer Klasse frei, wenn Geräte gewechselt haben. " : ""}Gültig bis ${esc(datumAT(L.gueltig_bis))} · Schlüssel …-${esc(L.hinweis)}${L.schule ? " · " + esc(L.schule) : ""}</p>
      <div class="knoepfe"><a class="linkbtn" href="index.html">Zum Buchungstrainer</a><button type="button" class="linkbtn" id="abmelden">Abmelden</button><button type="button" class="linkbtn" id="lokalweg" aria-describedby="lokalhinweis">Lokale Daten löschen</button></div>${m}${LOKAL_HINWEIS}</section>
      ${daten.klassen.map(klasseHtml).join("")}
      <section class="card" aria-labelledby="nk"><h2 id="nk">Neue Klasse</h2>
        ${daten.klassen.length >= L.max_klassen ? `<p>Du hast ${L.max_klassen} Klassen. Lösche zuerst eine Klasse.</p>` : `<form id="neuform" novalidate><div class="zeile"><label class="feld">Name der Klasse<input id="kname" maxlength="40" placeholder="z. B. 2AK" autocomplete="off"></label>
        <button class="btn primary" type="submit" id="neuok">Klasse anlegen</button></div></form>
        <p class="small muted">Nur den Klassennamen, keine Namen von Schülerinnen und Schülern.</p>`}</section>
      <footer class="foot">Ein Gerät belegt einen Platz, sobald es den Klassencode eingibt. Lizenzen gelten bis 31. August. Keine Namen, kein Tracking.</footer>`;
    if (T) T.bannerBinden();
    binden();
  }
  async function kopieren(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    try { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; } catch (e) { return false; }
  }
  function binden() {
    lokalBinden();
    const ab = document.getElementById("abmelden");
    if (ab) ab.onclick = async () => {
      if (!confirm("Auf diesem Gerät abmelden?")) return;
      const j = await post("/api/release.php", { token: ls.get(K_TOK), geraet: geraet() });
      // Nur abmelden, wenn der Server den Platz freigegeben hat (oder das Token dort schon ungültig ist); sonst bliebe der Geräte-Hash am Server stehen.
      if (!(j.ok || ["freigegeben", "token_ungueltig", "ungueltig"].includes(j.fehler))) { meldung = { art: "err", text: `Abmelden hat nicht geklappt, du bist weiter angemeldet. ${text(j.fehler)}` }; zeichnen(); const b = document.getElementById("abmelden"); if (b) b.focus(); return; }
      abmeldenLokal(); meldung = { art: "ok", text: "Du bist abgemeldet. Der Platz ist frei." }; zeichnen();
    };
    const nf = document.getElementById("neuform");
    if (nf) nf.onsubmit = async ev => {
      ev.preventDefault(); if (laeuft) return;
      const name = document.getElementById("kname").value.trim();
      if (!name) { meldung = { art: "err", text: TEXTE.name }; zeichnen(); return; }
      laeuft = true;
      try {
        const j = await lehrer("klasse_neu", { name });
        if (j && j.neu) { codeMerken(j.lizenz.hinweis, j.neu.id, j.neu.code); meldung = { art: "ok", text: `Klasse „${name}“ angelegt. Klassencode: ${j.neu.code}` }; }
      } finally { laeuft = false; }
      zeichnen();
      const neu = daten && document.querySelector(`#klasse-${(daten.klassen.find(k => k.name === name) || {}).id}`); if (neu) neu.scrollIntoView({ block: "nearest" });
    };
    app.querySelectorAll(".klasse").forEach(sec => {
      const id = +sec.dataset.id, k = daten.klassen.find(x => x.id === id);
      sec.querySelectorAll("[data-a]").forEach(b => b.onclick = async () => {
        if (laeuft) return;
        const a = b.dataset.a, code = codeVon(daten.lizenz.hinweis, k);
        if (a === "kopieren" || a === "link") {
          const t = a === "kopieren" ? code : new URL("index.html?klasse=" + code.replace("-", ""), location.href).href;
          const ok = await kopieren(t);
          meldung = ok ? { art: "ok", text: a === "kopieren" ? `Klassencode ${code} kopiert.` : "Link kopiert. Wer ihn öffnet, tritt der Klasse bei." } : { art: "err", text: `Bitte von Hand kopieren: ${t}` };
          zeichnen(); return;
        }
        const frage = { code_neu: `Neuen Klassencode für „${k.name}“ erzeugen? Der alte Code gilt dann nicht mehr. Geräte, die schon in der Klasse sind, bleiben drin.`,
          plaetze_frei: `Alle ${k.belegt} Plätze von „${k.name}“ freigeben? Die Geräte müssen den Klassencode danach neu eingeben.`,
          klasse_loeschen: `Klasse „${k.name}“ löschen? Ihre ${k.belegt} Plätze werden frei, der Code gilt nicht mehr.` }[a];
        if (frage && !confirm(frage)) return;
        laeuft = true;
        try {
          const j = await lehrer(a, { id });
          if (j && a === "code_neu" && j.neu) { codeMerken(j.lizenz.hinweis, id, j.neu.code); meldung = { art: "ok", text: `Neuer Klassencode für „${k.name}“: ${j.neu.code}. Der alte gilt nicht mehr.` }; }
          if (j && a === "plaetze_frei") meldung = { art: "ok", text: `${j.frei} ${j.frei === 1 ? "Platz" : "Plätze"} freigegeben.` };
          if (j && a === "klasse_loeschen") { codeMerken(j.lizenz.hinweis, id, null); meldung = { art: "ok", text: `Klasse „${k.name}“ gelöscht.` }; }
          if (j && a === "testgeraet") meldung = { art: "ok", text: `Testgerät in „${k.name}“ angemeldet: ${j.lizenz.belegt} von ${j.lizenz.plaetze} Plätzen belegt.` };
        } finally { laeuft = false; }
        zeichnen();
      });
      const d = sec.querySelector("details.themen");
      d.addEventListener("toggle", () => { offenThemen[id] = d.open; });
      const f = sec.querySelector(".themenform"), liste = f.querySelector(".liste");
      f.querySelectorAll("input[type=radio]").forEach(r => r.onchange = () => {
        const alle = f.querySelector("input[type=radio]:checked").value === "alle";
        liste.setAttribute("aria-disabled", String(alle));
        liste.querySelectorAll("input").forEach(c => { if (alle) { c.checked = true; c.tabIndex = -1; } else c.removeAttribute("tabindex"); });
      });
      liste.querySelectorAll("input").forEach(c => c.onchange = () => {   // Häkchen ändern = „Nur ausgewählte“
        const w = f.querySelector('input[value="auswahl"]'); if (!w.checked) { w.checked = true; liste.setAttribute("aria-disabled", "false"); liste.querySelectorAll("input").forEach(x => x.removeAttribute("tabindex")); }
      });
      f.onsubmit = async ev => {
        ev.preventDefault(); if (laeuft) return;
        const alle = f.querySelector("input[type=radio]:checked").value === "alle";
        const themen = alle ? null : [...liste.querySelectorAll("input:checked")].map(c => c.value);
        laeuft = true;
        try { const j = await lehrer("themen", { id, themen }); if (j) meldung = { art: "ok", text: `Themen für „${k.name}“ gespeichert: ${alle ? "alle Themen" : themen.length + " Themen"}. Die Geräte sehen sie beim nächsten Öffnen der Startseite.` }; }
        finally { laeuft = false; }
        zeichnen();
      };
    });
  }
  laden();
})();
