/* BW-App Bereich 2 – Kaufvertrag · Klick-Prototyp (Vorschau) */
(function () {
  "use strict";
  const KEY = "bwapp_b2_progress_v1";
  const D = window.BW_DATEN;
  const SZ = window.GraetzlSzene;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  function laden() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return { erledigt: Array.isArray(p.erledigt) ? p.erledigt.filter(n => n >= 1 && n <= 6) : [], beamer: !!p.beamer };
      }
    } catch (e) { /* lokaler Speicher nicht verfügbar */ }
    return { erledigt: [], beamer: false };
  }
  function speichern() {
    try { localStorage.setItem(KEY, JSON.stringify(fortschritt)); } catch (e) { /* ignorieren */ }
  }
  let fortschritt = laden();
  let aktuell = 0; // 0 = Übersicht
  let sitzung = {}; // Antworten der laufenden Aufträge

  const stufeVon = () => fortschritt.erledigt.length;
  const istErledigt = (id) => fortschritt.erledigt.includes(id);

  function ansage(text) {
    const l = $("#live");
    l.textContent = "";
    setTimeout(() => { l.textContent = text; }, 30);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Begriffe im Text verlinken ---------- */
  const BEGRIFF_MUSTER = [
    ["Freizeichnungsklausel", /Freizeichnungsklausel/],
    ["Anpreisung", /Anpreisung/],
    ["Mindestbestandteile", /Mindestbestandteile/],
    ["Bindungsfrist", /Bindungsfrist/],
    ["Bezugspreis", /Bezugspreis/],
    ["Auftragsbestätigung", /Auftragsbestätigung/],
    ["Lieferschein", /Lieferschein/],
    ["Skonto", /Skonto(?!frist)/],
    ["Rabatt", /Rabatt/],
    ["frei Haus", /frei Haus/],
    ["Fixgeschäft", /Fixgeschäft/],
    ["Nachfrist", /Nachfrist/],
    ["Gewährleistung", /Gewährleistung/],
    ["Garantie", /Garantie/],
    ["Mängelrüge", /Mängelrüge/],
    ["Rücktrittsrecht", /Rücktrittsrecht/],
    ["Button-Lösung", /Button-Lösung/]
  ];
  function begriffeVerlinken(html) {
    // Nur Text außerhalb von Tags und außerhalb bestehender Buttons ersetzen; je Begriff einmal.
    const benutzt = new Set();
    const teile = html.split(/(<[^>]+>)/);
    let inButton = 0;
    return teile.map(t => {
      if (t.startsWith("<")) {
        if (/^<button/i.test(t)) inButton++;
        if (/^<\/button/i.test(t)) inButton = Math.max(0, inButton - 1);
        return t;
      }
      if (inButton) return t;
      let out = t;
      for (const [name, re] of BEGRIFF_MUSTER) {
        if (benutzt.has(name)) continue;
        const m = re.exec(out);
        if (m) {
          benutzt.add(name);
          out = out.slice(0, m.index) + "\u0001" + name + "\u0002" + m[0] + "\u0003" + out.slice(m.index + m[0].length);
        }
      }
      return out;
    }).join("").replace(/\u0001([^\u0002]+)\u0002([^\u0003]+)\u0003/g, (all, name, txt) =>
      '<button type="button" class="begriff" data-begriff="' + esc(name) + '" aria-haspopup="dialog">' + txt + "</button>");
  }

  /* ---------- Szene ---------- */
  let neuZugang = 0;
  let neuTimer = 0;
  const AUSBAU = {
    1: "Messingschild und Wiener Markise",
    2: "Espressomaschine und Kaffeesäcke",
    3: "Kassa und Tresen",
    4: "Brioches-Vitrine und Schanigarten",
    5: "Profi-Kaffeemühle und Qualitätssiegel",
    6: "Online-Abholung, Blumenkästen und Lichterkette"
  };

  function szeneZeichnen(neuId) {
    const echt = stufeVon();
    const neu = Number(neuId) || 0;
    SZ.setzen(fortschritt.erledigt.slice(), neu);
    const da = fortschritt.erledigt.slice().sort((a, b) => a - b).map(id => AUSBAU[id]).filter(Boolean);
    $("#szene-beschreibung").textContent = da.length
      ? "Im Lindenhof zu sehen: " + da.join(", ") + "."
      : SZ.STUFEN[0].text;
    const balken = $("#stufen-balken");
    if (balken) {
      balken.setAttribute("aria-valuenow", String(echt));
      balken.setAttribute("aria-valuetext", "Stufe " + echt + " von 6");
      balken.setAttribute("aria-label", "Ausbau des Grätzl-Cafés, Stufe " + echt + " von 6");
      $$(".stufen-seg", balken).forEach(seg => {
        seg.classList.toggle("erreicht", Number(seg.dataset.seg) <= echt);
      });
    }
  }

  function neuzugangZeigen(id) {
    const info = SZ.NEU && SZ.NEU[id];
    if (!info) return;
    szeneKlappen(true);
    szeneZeichnen(id);
    const badge = $("#szene-neu");
    if (badge) {
      badge.hidden = false;
      badge.textContent = info.badge;
      badge.classList.remove("sichtbar");
      void badge.offsetWidth;
      badge.classList.add("sichtbar");
    }
    clearTimeout(neuTimer);
    neuTimer = setTimeout(() => {
      if (badge) { badge.classList.remove("sichtbar"); badge.hidden = true; }
      $$(".sz-neu").forEach(el => el.classList.remove("sz-neu"));
    }, 3200);
  }


  /* ---------- Schritt-für-Schritt-Navigation (Normal & Beamer) ---------- */
  let beamerPos = {}; // je Auftrag die aktuelle Seite (0 = Einstieg, 1..n = Schritte, letzte = Geschafft)
  function beamerNavHtml() {
    return '<nav class="beamer-nav" aria-label="Schritt-Navigation">' +
      '<div class="bn-balken" aria-hidden="true"><span class="bn-fuellung"></span></div>' +
      '<div class="bn-zeile">' +
      '<button type="button" class="knopf knopf-klein" data-bn="zurueck">← Zurück</button>' +
      '<span class="bn-stand" aria-live="polite"></span>' +
      '<button type="button" class="knopf knopf-klein knopf-primaer" data-bn="weiter">Weiter →</button>' +
      '</div>' +
      '<span class="bn-punkte"></span></nav>';
  }
  function beamerSeiten(art) {
    const seiten = [{ name: "Einstieg", el: null }];
    $$("#werkzeug .schritt", art).forEach((sec, i) => seiten.push({ name: "Schritt " + (i + 1), el: sec }));
    const ab = $("#abschluss", art);
    if (ab && ab.children.length) seiten.push({ name: "Geschafft", el: ab });
    return seiten;
  }
  function beamerAnwenden() {
    const art = $("article.karte");
    if (!art || !aktuell) return;
    let nav = $(".beamer-nav", art);
    if (!nav) {
      art.insertAdjacentHTML("afterbegin", beamerNavHtml());
      nav = $(".beamer-nav", art);
      $("[data-bn=zurueck]", nav).addEventListener("click", () => beamerGehen(-1));
      $("[data-bn=weiter]", nav).addEventListener("click", () => beamerGehen(1));
    }
    const seiten = beamerSeiten(art);
    let pos = beamerPos[aktuell] || 0;
    if (pos >= seiten.length) pos = seiten.length - 1;
    beamerPos[aktuell] = pos;

    const werkzeug = $("#werkzeug", art);
    const einstiegsTeile = [".fakten-reihe", ".lernziel", ".situation", ".einstieg-aktion"].map(q => $(q, art)).filter(Boolean);
    const werkzeugKopf = Array.from(werkzeug.children).filter(c => !c.classList.contains("schritt"));
    const schritte = $$("#werkzeug .schritt", art);
    const ab = $("#abschluss", art);

    const zeige = (el, an) => { if (el) el.classList.toggle("beamer-versteckt", !an); };
    const istEinstieg = pos === 0;
    const aktuellEl = seiten[pos].el;
    einstiegsTeile.forEach(e => zeige(e, istEinstieg));
    zeige(werkzeug, !istEinstieg);
    werkzeugKopf.forEach(e => zeige(e, !istEinstieg && aktuellEl !== ab));
    schritte.forEach(sec => zeige(sec, sec === aktuellEl));
    if (ab) zeige(ab, aktuellEl === ab);
    art.classList.toggle("beamer-einstieg", istEinstieg);
    const sid = aktuellEl && aktuellEl.id ? aktuellEl.id : (aktuellEl === ab ? "abschluss" : "");
    werkzeug.dataset.bschritt = sid;

    // Kontextbezogene Dokument-Anzeige je Schritt (damit jeder Screen aufgeräumt bleibt)
    if (aktuell === 1) {
      const dokHide = sid === "a1-s3" || sid === "a1-s4" || sid === "abschluss";
      [".dok-tabs", "#dok-panel", "#dok-hinweis"].forEach(q => zeige($(q, werkzeug), !dokHide));
      if (sid === "a1-s2" && !$("#dok-panel .zeile-klick", werkzeug)) {
        const tc = $("#tab-C", werkzeug);
        if (tc) tc.click();
      }
    }
    if (aktuell === 2) {
      const ang = $(".angebote", werkzeug);
      if (ang) zeige(ang, sid === "a2-s1" || sid === "a2-s2");
    }
    if (aktuell === 3) {
      const belege = $(".belege", werkzeug);
      if (belege) zeige(belege, sid === "a3-s1" || sid === "a3-s3");
    }
    if (aktuell === 4) {
      const dok = $(":scope > .dokument", werkzeug);
      if (dok) zeige(dok, sid === "a4-s3" || sid === "a4-s4");
    }
    if (aktuell === 5) {
      const hide5 = sid === "abschluss";
      [".dok-tabs", "#fall-panel"].forEach(q => zeige($(q, werkzeug), !hide5));
      if (sid === "a5-s1" || sid === "a5-s2") { const tb = $("#fall-b2b", werkzeug); if (tb && tb.getAttribute("aria-selected") !== "true") tb.click(); }
      if (sid === "a5-s3" || sid === "a5-s4") { const tc = $("#fall-b2c", werkzeug); if (tc && tc.getAttribute("aria-selected") !== "true") tc.click(); }
    }
    if (aktuell === 6) {
      const shop = $(".shop", werkzeug);
      const faelle = $(".angebote", werkzeug);
      if (shop) zeige(shop, sid === "a6-s1");
      if (faelle) zeige(faelle, sid === "a6-s2" || sid === "a6-s3");
    }

    const pct = Math.round(((pos + 1) / seiten.length) * 100);
    const fuell = $(".bn-fuellung", nav);
    if (fuell) fuell.style.width = pct + "%";
    $(".bn-stand", nav).textContent = seiten[pos].name + " · Seite " + (pos + 1) + " von " + seiten.length;
    const bz = $("[data-bn=zurueck]", nav), bw = $("[data-bn=weiter]", nav);
    bz.disabled = pos === 0 && aktuell === 1;
    bw.disabled = pos === seiten.length - 1 && !D.auftraege.find(x => x.id > aktuell);
    const pk = $(".bn-punkte", nav);
    pk.innerHTML = "";
    seiten.forEach((st, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = i === 0 ? "E" : (st.el === ab ? "★" : String(i));
      b.setAttribute("aria-label", st.name + " anzeigen");
      if (i === pos) b.setAttribute("aria-current", "step");
      if (st.el && st.el.classList.contains("geloest")) { b.classList.add("geloest"); }
      b.addEventListener("click", () => { beamerPos[aktuell] = i; beamerAnwenden(); });
      pk.appendChild(b);
    });
  }
  function beamerGehen(richtung) {
    const art = $("article.karte");
    if (!art) return;
    const seiten = beamerSeiten(art);
    let pos = (beamerPos[aktuell] || 0) + richtung;
    if (pos < 0) {
      if (aktuell > 1) { const v = aktuell - 1; auftragOeffnen(v, false); beamerPos[v] = beamerSeiten($("article.karte")).length - 1; beamerAnwenden(); window.scrollTo(0, 0); }
      return;
    }
    if (pos >= seiten.length) {
      if (aktuell < 6) { const n = aktuell + 1; beamerPos[n] = 0; auftragOeffnen(n, false); }
      return;
    }
    beamerPos[aktuell] = pos;
    beamerAnwenden();
    window.scrollTo(0, 0);
    const st = $(".bn-stand");
    if (st) ansage(st.textContent);
  }

  /* ---------- Übersicht ---------- */
  function uebersicht() {
    aktuell = 0;
    if (neuZugang) {
      const id = neuZugang;
      neuZugang = 0;
      neuzugangZeigen(id);
    } else if (!fortschritt.beamer) szeneKlappen(true);
    const n = stufeVon();
    let h = '<section class="karte uebersicht-karte" aria-labelledby="start-titel">';
    h += '<div class="uebersicht-kopf"><div><p class="brotkrume">BW-Praxis · Bereich 2 · Kaufvertrag</p>';
    h += '<h1 id="start-titel">Dein Kaufvertrag-Weg</h1></div>';
    h += '<span class="fortschritt-pill">' + n + ' / 6 erledigt</span></div>';
    h += '<p class="uebersicht-unter">Begleite Miriam &amp; Tobias durch 6 Praxis-Fälle für ihr Grätzl-Café in 1070 Wien.</p>';
    h += '<h2 class="abschnitt-titel">Wähle eine Station</h2>';
    h += '<ul class="auftragsliste">';
    D.auftraege.forEach(a => {
      const ok = istErledigt(a.id);
      h += '<li><button type="button" class="auftrag-karte' + (ok ? " erledigt" : "") + '" data-auftrag="' + a.id + '">' +
        '<span class="station-icon" aria-hidden="true">' + (SZ.ICONS[a.id] || a.id) + '</span>' +
        '<span class="station-text">' +
        '<span class="station-meta"><span class="station-nr">Auftrag ' + a.id + '</span>' +
        '<span class="status ' + (ok ? "ok" : "offen") + '">' + (ok ? "✓ Erledigt" : "Offen") + '</span></span>' +
        '<span class="titel">' + esc(a.kurztitel || a.titel) + '</span>' +
        '<span class="werkzeug">' + esc(a.unterzeile || a.werkzeug) + '</span>' +
        '</span>' +
        '</button></li>';
    });
    h += "</ul></section>";
    $("#ansicht").innerHTML = h;
    $$("[data-auftrag]").forEach(b => b.addEventListener("click", () => { beamerPos[Number(b.dataset.auftrag)] = 0; auftragOeffnen(Number(b.dataset.auftrag)); }));
    document.title = "BW-Praxis · Kaufvertrag – Grätzl-Café Lindenhof";
  }

  /* ---------- Auftrag ---------- */
  function auftragOeffnen(id, fokus) {
    aktuell = id;
    szeneKlappen(false);
    if (!sitzung[id]) sitzung[id] = {};
    const a = D.auftraege[id - 1];
    let h = '<article class="karte auftrag-ansicht" aria-labelledby="auftrag-titel">';
    if (fortschritt.beamer) {
      h += '<div class="beamer-leiste"><p>Beamer-Modus aktiv · Lösungen bleiben bis zum Klick verdeckt.</p></div>';
    }
    h += '<div class="auftrag-kopf"><p class="brotkrume">Auftrag ' + id + ' von 6 · ' + esc(a.werkzeug) + '</p>' +
      '<button type="button" class="knopf knopf-klein" data-zur-uebersicht>← Zur Übersicht</button></div>';
    h += '<h1 id="auftrag-titel">' + id + '. ' + esc(a.titel) + '</h1>';
    if (a.fakten && a.fakten.length) {
      h += '<div class="fakten-reihe">' + a.fakten.map(f => '<span class="fakt-chip">' + esc(f) + '</span>').join('') + '</div>';
    }
    h += '<div class="situation"><h2>Ausgangssituation</h2>' + a.situation.map(p => "<p>" + p + "</p>").join("") + "</div>";
    h += '<p class="lernziel"><strong>Ziel:</strong> ' + a.lernziel + "</p>";
    h += '<div class="einstieg-aktion"><button type="button" class="knopf knopf-primaer knopf-gross" id="btn-los-gehts">Mit Schritt 1 starten →</button></div>';
    h += '<div id="werkzeug"></div>';
    h += '<div id="abschluss"></div>';
    h += "</article>";
    $("#ansicht").innerHTML = begriffeVerlinken(h);
    $("[data-zur-uebersicht]").addEventListener("click", () => { uebersicht(); fokusSetzen("#start-titel"); });
    const los = $("#btn-los-gehts");
    if (los) los.addEventListener("click", () => beamerGehen(1));
    werkzeuge[id]($("#werkzeug"), sitzung[id]);
    kurzErklaeren($("#werkzeug"));
    abschlussZeigen(id);
    beamerAnwenden();
    document.title = "Auftrag " + id + ": " + a.titel + " · BW-Praxis Kaufvertrag";
    if (fokus !== false) fokusSetzen("#auftrag-titel");
  }
  function fokusSetzen(sel) {
    const el = $(sel);
    if (!el) return;
    el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* ---------- Kurze Erklärungen direkt beim jeweiligen Schritt ---------- */
  const KURZ_ERKLAERT = {
  "a1-s1": "<strong>Anpreisung:</strong> unverbindliche Werbung an alle. <strong>Verbindliches Angebot:</strong> vollständiges Angebot an eine bestimmte Person, an das sich der Verkäufer halten will. <strong>Freizeichnungsklausel:</strong> Zusatz wie „freibleibend“, der diese Bindung aufhebt.",
  "a1-s2": "<strong>Bindungsfrist:</strong> So lange muss sich der Verkäufer an sein Angebot halten.",
  "a1-s3": "Die <strong>Bindungsfrist</strong> kann ausdrücklich genannt werden. Regeln für mündliche und schriftliche Angebote: <button type='button' class='begriff rb-glossar' data-begriff='Bindungsfrist' aria-haspopup='dialog'>Bindungsfrist im Glossar</button>",
  "a1-s4": "Zu den <strong>Mindestbestandteilen</strong> eines Kaufvertrags gehören Käufer, Verkäufer, Ware, Menge und Preis. Beide Seiten müssen sich darüber einig sein.",
  "a2-s1": "Der <strong>Bezugspreis</strong> zeigt, was die Ware das Café wirklich kostet. <strong>Rabatt</strong> ist ein Preisnachlass, zum Beispiel bei einer großen Menge. <strong>Skonto</strong> gibt es bei rascher Zahlung. Bei <strong>frei Haus</strong> fallen keine Versandkosten an.<ol><li><strong>Listenpreis</strong> (Menge × Einzelpreis)</li><li>− Rabatt = <strong>Zielpreis</strong></li><li>− Skonto (vom Zielpreis) = <strong>Barpreis</strong></li><li>+ Versandkosten = <strong>Bezugspreis</strong></li></ol>",
  "a2-s2": "Beim <strong>Angebotsvergleich</strong> zählen nicht nur Zahlen, sondern auch zum Beispiel Qualität, Lieferzeit und Zahlungsziel.",
  "a2-s3": "Mit deiner <strong>Bestellung</strong> erklärst du verbindlich, dass du kaufen willst. Stimmt sie genau mit einem verbindlichen Angebot überein, ist der Vertrag abgeschlossen. Bei einem unverbindlichen Angebot oder einer abweichenden Bestellung braucht es eine <strong>Auftragsbestätigung</strong> des Verkäufers.",
  "a3-s1": "Der <strong>Lieferschein</strong> zeigt, welche Ware wirklich geliefert wurde. Mit der <strong>Rechnung</strong> fordert der Verkäufer die Zahlung.",
  "a3-s2": "<strong>Umsatzsteuer</strong> kommt zum Nettopreis dazu und ergibt den Bruttopreis. In Österreich beträgt sie meist 20 %, für die meisten Lebensmittel wie Kaffeebohnen 10 %.",
  "a3-s3": "Mit einer <strong>SEPA-Überweisung</strong> zahlst du von Konto zu Konto. Du brauchst den Namen des Empfängers, die <strong>IBAN</strong> (internationale Kontonummer), den Betrag und eine Zahlungsreferenz, meist die Rechnungsnummer.",
  "a4-s1": "<strong>Lieferverzug:</strong> Der Verkäufer liefert nicht rechtzeitig. Beim <strong>Fixgeschäft</strong> ist der Termin ausdrücklich als „fix“ vereinbart oder ergibt sich klar aus dem Anlass.",
  "a4-s2": "Ein <strong>gewöhnliches Geschäft</strong> hat keinen fixen Termin. Eine <strong>Nachfrist</strong> ist eine zusätzliche, angemessene Frist, die du der anderen Seite gibst.",
  "a4-s3": "<strong>Zahlungsverzug:</strong> Eine fällige Rechnung wird nicht rechtzeitig bezahlt. <strong>B2B</strong> bedeutet: zwei Unternehmen machen miteinander Geschäfte. Beim Mahnen beginnt man freundlich und wird danach deutlicher.",
  "a4-s4": "Ist ein Unternehmen bei einem anderen Unternehmen im Zahlungsverzug, darf der Gläubiger zusätzlich <strong>€ 40,00 Betreibungskostenpauschale</strong> verlangen (§ 458 UGB). Weitere Gebühren, die nicht vereinbart sind, darf er nicht einfach verrechnen.",
  "a5-s1": "Bei einem <strong>Mangel</strong> ist die Ware nicht so, wie vereinbart oder üblich. Einen <strong>offenen Mangel</strong> sieht man sofort, ein <strong>versteckter Mangel</strong> zeigt sich erst später. Zwischen Unternehmen (<strong>B2B</strong>) müssen Mängel rasch schriftlich gemeldet werden (<strong>Rügepflicht</strong>, § 377 UGB).",
  "a5-s2": "Mit einer <strong>Mängelrüge</strong> teilst du dem Verkäufer den Mangel mit. Zuerst kannst du eine Reparatur oder einen Austausch verlangen (<strong>primäre Behelfe</strong>).",
  "a5-s3": "<strong>B2C</strong> bedeutet: Ein Unternehmen verkauft an eine Privatperson. Aufgrund der <strong>Gewährleistung</strong> steht der Verkäufer bei beweglichen Sachen 2 Jahre lang für Mängel ein, die bei der Übergabe schon angelegt waren. Bei der <strong>Beweislastumkehr</strong> muss der Verkäufer beweisen, dass die Ware bei der Übergabe in Ordnung war.",
  "a5-s4": "Eine <strong>Garantie</strong> ist ein freiwilliges Extra, meist vom Hersteller. Die gesetzliche Gewährleistung gegenüber dem Verkäufer bleibt davon unberührt.",
  "a6-s1": "Das <strong>FAGG</strong> schützt Privatpersonen beim Einkauf auf Distanz, zum Beispiel im Online-Shop. Kauft eine Privatperson bei einem Unternehmen, nennt man das <strong>B2C</strong>. Die <strong>Button-Lösung</strong> verlangt, dass der Bestell-Button klar auf die Zahlungspflicht hinweist (§ 8 Abs. 2 FAGG).",
  "a6-s2": "Mit dem <strong>Rücktrittsrecht</strong> können Privatpersonen einen Online-Kauf ohne Angabe von Gründen beenden. Dafür haben sie 14 Kalendertage ab Erhalt der Ware; am letzten Tag genügt es, den Rücktritt abzuschicken.",
  "a6-s3": "Das FAGG gilt nur für Privatpersonen (<strong>B2C</strong>), nicht für Einkäufe zwischen Unternehmen (<strong>B2B</strong>). Kein Rücktrittsrecht gibt es außerdem etwa bei Sonderanfertigungen.",
  "a6-s4": "Das Rücktrittsrecht hat <strong>Ausnahmen</strong> (§ 18 FAGG), zum Beispiel bei schnell verderblichen Waren, Sonderanfertigungen und entsiegelten Waren, die aus Gründen des Gesundheitsschutzes oder der Hygiene nicht zurückgegeben werden können."
};

  function kurzErklaeren(w) {
    $$(".schritt", w).forEach(sec => {
      const text = KURZ_ERKLAERT[sec.id];
      if (!text) return;
      const d = document.createElement("div");
      d.className = "kurz-erklaert";
      d.innerHTML = text;
      const titel = $(".schritt-titel", sec);
      if (titel) titel.after(d); else sec.prepend(d);
    });
  }

  /* ---------- Freiwilliger Rückblick nach jedem Auftrag ---------- */
  const RUECKBLICK = {
  "1": [
    [
      "Anpreisung",
      "Im Flugblatt der Donauperle steht: Bio-Espresso für alle Kaffeeliebhaber um € 21,90.",
      "Ein Flugblatt richtet sich an alle. Deshalb ist diese Werbung unverbindlich.",
      "Eine Anpreisung ist unverbindliche Werbung an alle."
    ],
    [
      "Verbindliches Angebot",
      "Die Alpenbohne schickt dem Café Lindenhof ein persönliches Angebot über 40 kg Kaffee mit Preis, Menge und Frist – ohne einschränkenden Zusatz.",
      "Die Alpenbohne will sich gegenüber dem Café an dieses vollständige Angebot halten.",
      "Ein verbindliches Angebot richtet sich an eine bestimmte Person und enthält alle wichtigen Angaben."
    ],
    [
      "Freizeichnungsklausel",
      "Die Wiener Espressotechnik GmbH schreibt in ihrem persönlichen Angebot zur Barista 200: „Dieses Angebot ist freibleibend.“",
      "Mit dem Zusatz „freibleibend“ hebt der Verkäufer die Bindung an sein Angebot auf.",
      "Eine Freizeichnungsklausel ist ein Zusatz, mit dem der Verkäufer die Bindung an sein Angebot aufhebt."
    ],
    [
      "Bindungsfrist",
      "Am Ende des Angebots der Alpenbohne steht: „Dieses Angebot ist gültig bis 19.03.2027.“",
      "Das Datum gibt an, bis wann die Alpenbohne an ihr Angebot gebunden ist.",
      "Die Bindungsfrist sagt, wie lange der Verkäufer an sein Angebot gebunden ist."
    ]
  ],
  "2": [
    [
      "Rabatt",
      "Südhang gibt Miriam wegen der größeren Kaffeemenge einen Nachlass von 8 %.",
      "Dieser Nachlass wird direkt vom Listenpreis abgezogen.",
      "Ein Rabatt ist ein Preisnachlass, zum Beispiel bei einer großen Menge."
    ],
    [
      "Skonto",
      "Miriam zahlt Südhang innerhalb von 7 Tagen und darf deshalb 3 % vom Zielpreis abziehen.",
      "Diesen Nachlass bekommt Miriam, weil sie rasch zahlt.",
      "Skonto ist ein Nachlass für rasche Zahlung."
    ],
    [
      "frei Haus",
      "Südhang liefert die 38 kg Kaffee ins Café. Für Miriam fallen keine Versandkosten an.",
      "Bei „frei Haus“ ist die Lieferung im Preis enthalten.",
      "„frei Haus“ bedeutet, dass keine Versandkosten dazukommen."
    ],
    [
      "Bezugspreis",
      "Bei Alpenbohne zieht Miriam vom Listenpreis Rabatt und Skonto ab und zählt € 28,00 Versand dazu. Jetzt weiß sie, was die Kaffeebohnen das Café wirklich kosten.",
      "Der Bezugspreis umfasst den Preis nach allen Nachlässen und die Kosten für die Lieferung.",
      "Der Bezugspreis ist der Preis nach Rabatt und Skonto plus Versand- und andere Bezugskosten."
    ]
  ],
  "3": [
    [
      "Lieferschein",
      "Mit den Kaffeebohnen kommt ein Papier an: 38 kg Bio-Espressobohnen. Es zeigt die gelieferte Menge und fordert kein Geld.",
      "Dieses Papier begleitet die Ware und zeigt, was wirklich angekommen ist.",
      "Der Lieferschein zeigt, welche Ware in welcher Menge geliefert wurde."
    ],
    [
      "Rechnung",
      "Südhang schickt Miriam am 22.03.2027 per E-Mail die Aufforderung, € 961,40 für die korrigierte Lieferung zu bezahlen.",
      "Mit diesem Dokument fordert der Verkäufer die Zahlung.",
      "Mit der Rechnung fordert der Verkäufer die Zahlung."
    ],
    [
      "Umsatzsteuer",
      "Südhang rechnet auf € 874,00 netto für die Kaffeebohnen weitere 10 %, also € 87,40, dazu.",
      "Für Kaffeebohnen gilt in Österreich der ermäßigte Steuersatz von 10 %.",
      "Die Umsatzsteuer ist eine Steuer auf Lieferungen."
    ],
    [
      "SEPA-Überweisung",
      "Miriam zahlt am 26.03.2027 vom Konto des Cafés auf das Konto von Südhang und gibt die IBAN und die Nummer RE-2027-0889-K an.",
      "So kommt das Geld ohne Bargeld zum richtigen Empfänger, und Südhang kann die Zahlung zuordnen.",
      "Mit einer SEPA-Überweisung zahlst du bargeldlos von Konto zu Konto."
    ]
  ],
  "4": [
    [
      "Fixgeschäft",
      "Die 120 Brioches sollten fix am 10.04.2027 bis 07:30 Uhr für das Eröffnungsfrühstück da sein. Als sie fehlen, endet der Vertrag ohne zusätzliche Frist.",
      "Der Zeitpunkt war hier entscheidend. Deshalb braucht es keine Nachfrist (§ 919 ABGB).",
      "Bei einem Fixgeschäft ist der Termin so wichtig, dass der Vertrag bei Verspätung ohne Nachfrist endet."
    ],
    [
      "Nachfrist",
      "Die 500 Papierservietten sollten etwa am 14.04.2027 kommen. Bevor Miriam vom Vertrag zurücktritt, gibt sie dem Lieferanten noch einige Tage Zeit.",
      "Beim gewöhnlichen Geschäft bekommt der Lieferant zuerst noch eine angemessene zusätzliche Frist (§ 918 ABGB).",
      "Eine Nachfrist ist eine zusätzliche, angemessene Frist."
    ],
    [
      "Zahlungsverzug",
      "Die Agentur Stadtpark OG hat die € 480,00 für das Café noch immer nicht bezahlt, obwohl der Betrag am 16.04.2027 fällig war.",
      "Hier ist die Kundenseite mit einer fälligen Zahlung in Verzug.",
      "Beim Zahlungsverzug wird eine fällige Zahlung nicht rechtzeitig geleistet."
    ],
    [
      "Betreibungskostenpauschale",
      "In der letzten Mahnung an die Agentur Stadtpark OG verlangt Miriam zusätzlich die gesetzlichen € 40,00 nach § 458 UGB.",
      "Diese € 40,00 darf das Café verlangen, weil die Agentur ebenfalls ein Unternehmen ist.",
      "Die Betreibungskostenpauschale von € 40,00 gilt bei Zahlungsverzug zwischen Unternehmen."
    ]
  ],
  "5": [
    [
      "Versteckter Mangel",
      "Die neue Kaffeemühle sieht bei der Übergabe gut aus. Erst nach drei Tagen blockiert das Motorlager.",
      "Diesen Mangel konnte Miriam bei der Übergabe nicht sehen.",
      "Ein versteckter Mangel zeigt sich erst später."
    ],
    [
      "Mängelrüge",
      "Noch am 22.04.2027 schreibt Miriam der Wiener Espressotechnik GmbH schriftlich, dass die Kaffeemühle defekt ist.",
      "Mit dieser schriftlichen Mitteilung erfüllt Miriam als Unternehmerin ihre Pflicht nach § 377 UGB.",
      "Mit einer Mängelrüge meldet man dem Verkäufer einen Mangel."
    ],
    [
      "Gewährleistung",
      "Miriams privater Stabmixer geht nach fünf Monaten kaputt. Der Verkäufer muss nach dem Gesetz dafür einstehen und ihn reparieren oder austauschen.",
      "Die gesetzliche Gewährleistung richtet sich gegen den Verkäufer und gilt bei beweglichen Sachen 2 Jahre.",
      "Bei der Gewährleistung steht der Verkäufer nach dem Gesetz für Mängel ein."
    ],
    [
      "Garantie",
      "Ein Hersteller verspricht freiwillig drei Jahre für den Motor. Dafür legt er eigene Bedingungen fest, zum Beispiel den Originalkarton.",
      "Eine Garantie ist ein freiwilliges Extra und schränkt die gesetzliche Gewährleistung nicht ein.",
      "Eine Garantie ist ein freiwilliges Extra, meist vom Hersteller."
    ]
  ],
  "6": [
    [
      "Button-Lösung",
      "Bevor Miriam den Rucksack online bestellt, klickt sie auf den letzten Button. Dieser muss eindeutig zeigen, dass sie bezahlen muss.",
      "Ein klarer Button wie „zahlungspflichtig bestellen“ schützt Privatpersonen vor ungewollten Käufen (§ 8 Abs. 2 FAGG).",
      "Die Button-Lösung verlangt einen Bestell-Button, der klar auf die Zahlungspflicht hinweist."
    ],
    [
      "Rücktrittsrecht",
      "Der private Rucksack passt leider nicht. Miriam kann den Online-Kauf bis 26.05.2027 ohne Angabe von Gründen beenden.",
      "Miriam hat als Privatperson 14 Kalendertage ab Erhalt der Ware Zeit.",
      "Das Rücktrittsrecht erlaubt es, einen Vertrag ohne Angabe von Gründen zu beenden."
    ],
    [
      "B2C",
      "Miriam kauft den Freizeit-Rucksack für sich privat im Online-Shop.",
      "Hier kauft eine Privatperson bei einem Unternehmen und ist durch das FAGG geschützt.",
      "B2C ist ein Geschäft zwischen einem Unternehmen und einer Privatperson."
    ],
    [
      "B2B",
      "Das Café Lindenhof bestellt bei der PackWien Handels GmbH 200 bedruckte Papiertüten für den Betrieb.",
      "Hier kauft ein Unternehmen bei einem anderen Unternehmen. Das FAGG gilt dafür nicht.",
      "B2B ist ein Geschäft zwischen zwei Unternehmen."
    ]
  ]
};

  function rueckblickHtml(id) {
    return '<section class="rueckblick" id="rueckblick" aria-labelledby="rueckblick-titel-' + id + '">' +
      '<h4 id="rueckblick-titel-' + id + '" tabindex="-1">Was du heute im Café gelernt hast</h4>' +
      '<p class="rb-intro">Schau in Ruhe auf diesen Auftrag zurück. Du kannst auch jederzeit weitergehen.</p>' +
      '<div class="rb-inhalt"></div></section>';
  }

  function rueckblickBinden(box, id) {
    const root = $("#rueckblick", box);
    const items = RUECKBLICK[id];
    if (!root || !items) return;
    const inhalt = $(".rb-inhalt", root);
    if (!sitzung[id]) sitzung[id] = {};
    if (!sitzung[id].rueckblick) sitzung[id].rueckblick = { index: 0, richtig: false, hinweis: "", zu: false };
    const z = sitzung[id].rueckblick;

    function zeichnen(fokus) {
      if (z.zu) {
        inhalt.innerHTML = '<p>Du kannst den Rückblick jederzeit wieder öffnen.</p>' +
          '<button type="button" class="knopf rb-oeffnen" aria-expanded="false">Rückblick öffnen</button>';
        $(".rb-oeffnen", inhalt).addEventListener("click", () => { z.zu = false; zeichnen(true); });
      } else if (z.index >= items.length) {
        inhalt.innerHTML = '<p class="rb-ende">Schön, dass du zurückgeblickt hast! Das nimmst du mit:</p>' +
          '<ul class="rb-liste">' + items.map(it => '<li><strong>' + esc(it[0]) + ':</strong> ' + esc(it[2]) + '</li>').join("") + '</ul>';
      } else {
        const it = items[z.index];
        // Der passende Begriff steht nicht immer an derselben Stelle.
        const positionen = [2, 0, 3, 1];
        const folge = items.map((_, i) => i).filter(i => i !== z.index);
        folge.splice(positionen[z.index % positionen.length], 0, z.index);
        const letzte = z.index === items.length - 1;
        inhalt.innerHTML =
          '<p class="rb-beispiel" id="rb-beispiel" tabindex="-1">' + esc(it[1]) + '</p>' +
          '<p class="rb-frage" id="rb-frage">Welcher Begriff passt dazu?</p>' +
          '<div class="rb-wahl" role="group" aria-labelledby="rb-beispiel rb-frage">' +
          folge.map(i => '<button type="button" class="rb-term' + (z.richtig && i === z.index ? ' passt' : '') +
            '" data-rb="' + i + '">' + esc(items[i][0]) + (z.richtig && i === z.index ? ' ✓' : '') + '</button>').join("") +
          '</div>' +
          '<p class="rb-feedback' + (z.hinweis ? (z.richtig ? ' gut' : ' hilfe') : '') + '" role="status" aria-live="polite">' + esc(z.hinweis) + '</p>' +
          '<div class="rb-aktionen">' +
          (z.richtig ? '<button type="button" class="knopf rb-weiter">' + (letzte ? "Rückblick abschließen" : "Nächstes Beispiel →") + '</button>' : '') +
          '<button type="button" class="knopf rb-auslassen" aria-expanded="true">Rückblick auslassen</button>' +
          '</div>';
        $$(".rb-term", inhalt).forEach(b => b.addEventListener("click", () => {
          if (z.richtig) return;
          const i = Number(b.dataset.rb);
          const fb = $(".rb-feedback", inhalt);
          if (i === z.index) {
            z.richtig = true;
            z.hinweis = "Genau! " + it[2];
            b.classList.add("passt");
            b.textContent = it[0] + " ✓";
            fb.className = "rb-feedback gut";
            fb.textContent = z.hinweis;
            const n = document.createElement("button");
            n.type = "button";
            n.className = "knopf rb-weiter";
            n.textContent = letzte ? "Rückblick abschließen" : "Nächstes Beispiel →";
            $(".rb-aktionen", inhalt).prepend(n);
            naechstes(n);
          } else {
            z.hinweis = items[i][3] + " Überleg noch einmal in Ruhe und probier es gern noch einmal.";
            fb.className = "rb-feedback hilfe";
            fb.textContent = z.hinweis;
          }
        }));
        function naechstes(n) {
          n.addEventListener("click", () => {
            z.index++;
            z.richtig = false;
            z.hinweis = "";
            zeichnen(true);
          });
        }
        const n = $(".rb-weiter", inhalt);
        if (n) naechstes(n);
        $(".rb-auslassen", inhalt).addEventListener("click", () => { z.zu = true; zeichnen(true); });
      }
      $(".rb-intro", root).hidden = z.zu || z.index >= items.length;
      if (fokus) {
        const f = $(".rb-beispiel", inhalt) || $(".rb-oeffnen", inhalt) || $("#rueckblick-titel-" + id, box);
        if (f) f.focus();
      }
    }
    zeichnen(false);
  }

  function abschlussZeigen(id) {
    const box = $("#abschluss");
    if (!box) return;
    if (!istErledigt(id)) { box.innerHTML = ""; return; }
    const a = D.auftraege[id - 1];
    const stufe = stufeVon();
    let h = '<section class="abschluss" aria-labelledby="abschluss-titel-' + id + '">';
    h += '<h3 id="abschluss-titel-' + id + '">✓ Auftrag ' + id + " geschafft!</h3>";
    h += '<p class="merksatz"><strong>Merksatz:</strong> ' + a.merksatz + "</p>";
    h += '<p class="ausbau-meldung">' + esc((SZ.NEU[id] && SZ.NEU[id].text) || "") + "</p>";
    if (stufe === 6) h += '<p><span class="abzeichen">★ Abzeichen: Kaufvertrag-Profi</span></p>';
    h += rueckblickHtml(id);
    h += '<div class="weiter-reihe">';
    const naechster = D.auftraege.find(x => !istErledigt(x.id));
    if (naechster) h += '<button type="button" class="knopf knopf-primaer" data-weiter="' + naechster.id + '">Weiter zu Auftrag ' + naechster.id + "</button>";
    h += '<button type="button" class="knopf" data-zur-uebersicht2>Zur Übersicht</button></div></section>';
    box.innerHTML = h;
    rueckblickBinden(box, id);
    const w = $("[data-weiter]", box);
    if (w) w.addEventListener("click", () => auftragOeffnen(Number(w.dataset.weiter)));
    $("[data-zur-uebersicht2]", box).addEventListener("click", () => { uebersicht(); fokusSetzen("#start-titel"); });
  }

  function auftragAbschliessen(id) {
    if (istErledigt(id)) return;
    fortschritt.erledigt.push(id);
    fortschritt.erledigt.sort();
    speichern();
    neuZugang = id;
    neuzugangZeigen(id);
    abschlussZeigen(id);
    if (aktuell === id) {
      const art = $("article.karte");
      if (art) beamerPos[id] = beamerSeiten(art).length - 1;
      beamerAnwenden();
    }
    ansage("Auftrag " + id + " geschafft. " + ((SZ.NEU[id] && SZ.NEU[id].text) || ""));
    const t = $("#abschluss h3");
    if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: false }); }
  }

  /* ---------- Gemeinsame Bausteine ---------- */
  function schrittHtml(nr, titel, inhalt, id) {
    return '<section class="schritt" id="' + id + '" aria-labelledby="' + id + '-t">' +
      '<div class="schritt-titel"><span class="schritt-nr" aria-hidden="true">' + nr + '</span><h3 id="' + id + '-t">Schritt ' + nr + ": " + titel + "</h3></div>" +
      inhalt + '<div class="feedback" role="status"></div><p class="schritt-status" hidden>✓ Schritt gelöst</p></section>';
  }
  function feedback(sec, art, html) {
    const f = $(".feedback", sec);
    f.className = "feedback " + art;
    f.innerHTML = html;
  }
  function schrittGeloest(sec) {
    if (!sec.classList.contains("schritt")) sec = sec.closest(".schritt") || sec;
    if (!$(".schritt-nr", sec)) return;
    sec.classList.add("geloest");
    $(".schritt-nr", sec).textContent = "✓";
    $(".schritt-status", sec).hidden = false;
    const art = $("article.karte");
    if (art && $(".bn-punkte", art)) {
      const seiten = beamerSeiten(art);
      $$(".bn-punkte button", art).forEach((b, i) => {
        if (seiten[i] && seiten[i].el && seiten[i].el.classList.contains("geloest")) b.classList.add("geloest");
      });
    }
  }
  function beamerKnopf(sec, loesungHtml, beiAufloesen) {
    if (!fortschritt.beamer) return;
    const f = $(".feedback", sec);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "knopf knopf-messing beamer-aufloesen";
    b.textContent = "Lösung & Begründung einblenden";
    b.addEventListener("click", () => {
      beiAufloesen();
      b.remove();
    });
    f.className = "feedback info";
    const reihe = document.createElement("div");
    reihe.className = "feedback-aktionen";
    reihe.appendChild(b);
    f.appendChild(reihe);
  }

  /* Auswahlfrage mit Einzelwahl. cfg: {optionen:[{k,text}], loesung, fb:{k:text}, fbRichtig, nachRichtig} */
  function auswahl(sec, cfg, zustand, key, pruefeFertig) {
    const box = document.createElement("div");
    box.className = "optionen";
    box.setAttribute("role", "group");
    cfg.optionen.forEach(o => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.dataset.k = o.k;
      b.innerHTML = '<span class="buchstabe" aria-hidden="true">' + o.k + '</span><span class="opt-text">' + o.text + '</span><span class="opt-marke" aria-hidden="true"></span>';
      box.appendChild(b);
    });
    sec.insertBefore(box, $(".feedback", sec));
    const buttons = $$(".option", box);

    function markiere(k, richtig) {
      buttons.forEach(b => {
        b.classList.remove("richtig", "falsch", "gewaehlt");
        $(".opt-marke", b).textContent = "";
        if (b.dataset.k === k) {
          b.classList.add(richtig ? "richtig" : "falsch");
          $(".opt-marke", b).textContent = richtig ? "✓ richtig" : "✗ nicht richtig";
        }
      });
    }
    function loesen(k) {
      zustand[key] = { geloest: true };
      markiere(cfg.loesung, true);
      buttons.forEach(b => b.setAttribute("aria-disabled", "true"));
      feedback(sec, "gut", "<p>" + cfg.fbRichtig + "</p>");
      schrittGeloest(sec);
      if (cfg.nachRichtig) cfg.nachRichtig();
      pruefeFertig();
    }
    buttons.forEach(b => b.addEventListener("click", () => {
      if (zustand[key] && zustand[key].geloest) return;
      const k = b.dataset.k;
      if (fortschritt.beamer) {
        buttons.forEach(x => x.classList.remove("gewaehlt"));
        b.classList.add("gewaehlt");
        zustand[key] = Object.assign({}, zustand[key], { wahl: k });
        feedback(sec, "info", "<p>Gewählt: " + k + ". Besprecht gemeinsam, warum.</p>");
        if (!$(".beamer-aufloesen", sec)) {
          beamerKnopf(sec, "", () => {
            const k = (zustand[key] && zustand[key].wahl) || "";
            if (k === cfg.loesung) loesen(k);
            else { markiere(cfg.loesung, true); feedback(sec, "info", "<p><strong>Lösung: " + cfg.loesung + ".</strong> " + cfg.fbRichtig + "</p>"); zustand[key] = { geloest: true }; schrittGeloest(sec); buttons.forEach(x => x.setAttribute("aria-disabled", "true")); if (cfg.nachRichtig) cfg.nachRichtig(); pruefeFertig(); }
          });
        }
        return;
      }
      if (k === cfg.loesung) { loesen(k); ansage("Richtig. " + strip(cfg.fbRichtig)); }
      else {
        markiere(k, false);
        const t = cfg.fb[k] || cfg.fb["*"];
        feedback(sec, "schlecht", "<p>" + t + "</p><p>Probier es noch einmal.</p>");
        ansage("Noch nicht richtig. " + strip(t));
      }
    }));
    if (zustand[key] && zustand[key].geloest) {
      markiere(cfg.loesung, true);
      buttons.forEach(b => b.setAttribute("aria-disabled", "true"));
      feedback(sec, "gut", "<p>" + cfg.fbRichtig + "</p>");
      schrittGeloest(sec);
      if (cfg.nachRichtig) cfg.nachRichtig();
    }
  }
  const strip = (h) => String(h).replace(/<[^>]+>/g, "");

  /* ================= Auftrag 1: Vertrags-Prüfer ================= */
  const DOK1 = {
    A: '<div class="dok-kopf"><p class="firma">Kaffeerösterei Donauperle GmbH · Handelskai 88, 1200 Wien</p></div>' +
      "<p><strong>FRÜHLINGSAKTION FÜR ALLE KAFFEELIEBHABER!</strong></p>" +
      "<p>Bio-Espresso „Wiener Mischung“ – 1 kg Packung nur <strong>€ 21,90</strong> (statt € 25,90)!</p>" +
      "<p>In unserem Abholmarkt – komm einfach vorbei!</p>" +
      '<p class="klein"><em>Aktion gültig in allen Filialen. Druckfehler vorbehalten.</em></p>',
    B: '<div class="dok-kopf"><p><strong>Von:</strong> verkauf@espressotechnik-wien.at (Wiener Espressotechnik GmbH, 1150 Wien)</p>' +
      "<p><strong>An:</strong> miriam.gruber@lindenhof-wien.at</p><p><strong>Datum:</strong> 12.03.2027</p>" +
      "<p><strong>Betreff:</strong> Ihr persönliches Angebot – Siebträgermaschine Barista 200</p></div>" +
      "<p>Sehr geehrte Frau Gruber,</p><p>vielen Dank für Ihre Anfrage. Gerne bieten wir Ihrem Betrieb <em>Grätzl-Café &amp; Greißlerei Lindenhof</em> folgendes Gerät an:</p>" +
      "<ul><li>1 Stück Siebträgermaschine „Barista 200“, 2-gruppig, Edelstahl</li><li>Preis: € 3.450,00 netto zzgl. 20 % USt</li><li>Lieferzeit: ca. 10 Werktage</li></ul>" +
      "<p><strong>Hinweis: Dieses Angebot ist freibleibend.</strong></p><p>Mit freundlichen Grüßen<br>Martin Hofer, Wiener Espressotechnik GmbH</p>",
    C: '<div class="dok-kopf"><p><strong>Von:</strong> bestellung@alpenbohne.at (Alpenbohne Rösterei KG, 3100 St. Pölten)</p>' +
      "<p><strong>An:</strong> miriam.gruber@lindenhof-wien.at</p><p><strong>Datum:</strong> 12.03.2027</p>" +
      "<p><strong>Betreff:</strong> Verbindliches Angebot – Bio-Espressobohnen</p></div>" +
      "<p>Sehr geehrte Frau Gruber,</p>"
  };
  const DOK_C_ZEILEN = [
    ["c1", "herzlichen Dank für Ihre Anfrage vom 11.03.2027. Wir bieten Ihrem Betrieb Grätzl-Café & Greißlerei Lindenhof an:"],
    ["c2", "• Ware: Bio-Espressobohnen „Hochland Crema“ (ganze Bohne, AT-BIO-301)"],
    ["c3", "• Menge: 40 kg (40 Packungen zu je 1 kg)"],
    ["c4", "• Preis: € 24,00/kg netto zzgl. 10 % USt; 5 % Mengenrabatt ab 30 kg"],
    ["c5", "• Zahlung: 2 % Skonto bei Zahlung innerhalb von 10 Tagen, sonst 30 Tage netto"],
    ["c6", "• Lieferung: Versandpauschale € 28,00 (ab € 1.000,00 Bestellwert frei Haus)"],
    ["c7", "Dieses Angebot ist gültig bis 19.03.2027."],
    ["c8", "Freundliche Grüße, Karin Berger, Alpenbohne Rösterei KG"]
  ];

  const werkzeuge = {};
  werkzeuge[1] = function (w, z) {
    let h = '<h2>Werkzeug: Vertrags-Prüfer</h2>';
    h += '<div class="dok-tabs" role="tablist" aria-label="Schriftstücke">';
    [["A", "Dokument A · Flugblatt"], ["B", "Dokument B · E-Mail Espressotechnik"], ["C", "Dokument C · E-Mail Alpenbohne"]].forEach(([k, t], i) => {
      h += '<button type="button" role="tab" id="tab-' + k + '" aria-controls="dok-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-dok="' + k + '">' + t + "</button>";
    });
    h += '</div><div class="dokument" id="dok-panel" role="tabpanel" aria-labelledby="tab-A" tabindex="0"></div>';
    h += '<p class="hinweis-klein" id="dok-hinweis">Wechsle zwischen den drei Schriftstücken und ordne sie in Schritt 1 ein.</p>';

    h += schrittHtml(1, "Ordne jedes Schriftstück richtig ein!", '<div id="a1s1"></div>', "a1-s1");
    h += schrittHtml(2, "Klicke in Dokument C die Zeile an, die festlegt, <em>wie lange</em> der Verkäufer an sein Angebot gebunden ist.", '<p class="hinweis-klein">Dokument C wird dafür oben geöffnet. Jede Zeile ist anklickbar.</p>', "a1-s2");
    h += schrittHtml(3, "Bindungsfrist am Telefon", "<p>Angenommen, Frau Berger von der Alpenbohne Rösterei hätte Miriam dieses Angebot nicht per E-Mail, sondern <strong>mündlich am Telefon</strong> gemacht – ohne eine Frist zu nennen. Miriam sagt: <em>„Danke, ich überlege es mir und rufe morgen zurück.“</em> Ist Frau Berger am nächsten Tag noch an das Angebot gebunden?</p>", "a1-s3");
    h += schrittHtml(4, "Mindestbestandteile-Check", "<p>Welche Angabe gehört <strong>nicht</strong> zu den gesetzlichen Mindestbestandteilen eines Kaufvertrags, ist in der Praxis aber eine wichtige Zusatzvereinbarung?</p>", "a1-s4");
    w.innerHTML = h;

    let aktDok = "A";
    let klickModus = false;
    const tabs = $$('[role="tab"]', w);
    function dokZeigen(k, fuerSchritt2) {
      aktDok = k;
      klickModus = !!fuerSchritt2;
      tabs.forEach(t => {
        const an = t.dataset.dok === k;
        t.setAttribute("aria-selected", String(an));
        t.tabIndex = an ? 0 : -1;
      });
      const p = $("#dok-panel", w);
      p.setAttribute("aria-labelledby", "tab-" + k);
      if (k === "C") {
        let c = DOK1.C;
        DOK_C_ZEILEN.forEach(([id, txt]) => {
          if (fuerSchritt2) c += '<button type="button" class="zeile-klick" data-zeile="' + id + '">' + esc(txt) + "</button>";
          else c += "<p>" + esc(txt) + "</p>";
        });
        p.innerHTML = c;
        if (fuerSchritt2) zeilenBinden();
      } else {
        p.innerHTML = DOK1[k];
      }
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => dokZeigen(t.dataset.dok, klickModus && t.dataset.dok === "C" ? true : (schritt2Aktiv() && t.dataset.dok === "C")));
      t.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const n = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
          tabs[n].click(); tabs[n].focus();
        }
      });
    });
    const s1Fertig = () => ["A", "B", "C"].every(k => z["s1" + k] && z["s1" + k].geloest);
    const schritt2Aktiv = () => (s1Fertig() || (w.dataset.bschritt === "a1-s2")) && !(z.s2 && z.s2.geloest);

    function zeilenBinden() {
      const sec = $("#a1-s2", w);
      $$(".zeile-klick", w).forEach(b => {
        if (z.s2 && z.s2.geloest && b.dataset.zeile === "c7") { b.classList.add("richtig"); }
        b.addEventListener("click", () => {
          if (z.s2 && z.s2.geloest) return;
          const richtig = b.dataset.zeile === "c7";
          if (fortschritt.beamer && !richtig) {
            $$(".zeile-klick", w).forEach(x => x.classList.remove("falsch"));
            b.classList.add("falsch");
          }
          if (richtig) {
            z.s2 = { geloest: true };
            $$(".zeile-klick", w).forEach(x => x.classList.remove("falsch"));
            b.classList.add("richtig");
            feedback(sec, "gut", "<p>Perfekt! Durch „gültig bis 19.03.2027“ liegt ein befristetes Angebot vor. Nimmt Miriam bis inklusive 19.03.2027 an, kommt der Kaufvertrag zustande.</p>");
            schrittGeloest(sec);
            ansage("Richtig. Befristetes Angebot bis 19.03.2027.");
            pruefen();
          } else {
            if (!fortschritt.beamer) { $$(".zeile-klick", w).forEach(x => x.classList.remove("falsch")); b.classList.add("falsch"); }
            feedback(sec, "schlecht", "<p>Diese Zeile gehört zum Inhalt des Angebots, legt aber nicht die Bindungsdauer fest. Suche nach dem konkreten Datum am Ende der E-Mail.</p>");
            ansage("Diese Zeile legt nicht die Bindungsdauer fest.");
          }
        });
      });
    }

    // Schritt 1: drei Zuordnungen
    const s1 = $("#a1-s1", w);
    const zuord = [
      ["A", "Dokument A (Flugblatt)", [["A", "Verbindliches Angebot"], ["B", "Unverbindliche Anpreisung"], ["C", "Auftragsbestätigung"]], "B",
        { A: "Schau genau auf die Empfänger: Das Flugblatt richtet sich an alle Kaffeeliebhaber, nicht persönlich an Miriam. Deshalb fehlt der Bindungswille – es ist eine Anpreisung.", C: "Eine Auftragsbestätigung kommt erst nach einer Bestellung. Hier hat Miriam noch gar nichts bestellt." },
        "Genau! Ein Flugblatt richtet sich an die Allgemeinheit und ist eine unverbindliche Anpreisung."],
      ["B", "Dokument B (E-Mail Espressotechnik)", [["A", "Verbindliches Angebot"], ["B", "Unverbindliches Angebot (durch Freizeichnungsklausel)"], ["C", "Bestellung"]], "B",
        { A: "Fast – das Schreiben geht zwar persönlich an Miriam, aber lies die letzte Zeile vor der Grußformel: „Dieses Angebot ist freibleibend.“ Diese Klausel hebt die Bindung auf!", C: "Eine Bestellung geht vom Käufer aus. Hier schreibt der Verkäufer an Miriam." },
        "Super erkannt! Durch die Freizeichnungsklausel „freibleibend“ bindet sich der Verkäufer noch nicht. Erst wenn er Miriams Bestellung bestätigt, entsteht der Vertrag."],
      ["C", "Dokument C (E-Mail Alpenbohne)", [["A", "Unverbindliche Anpreisung"], ["B", "Befristetes, verbindliches Angebot"], ["C", "Lieferschein"]], "B",
        { A: "Hier liegt keine Massenwerbung vor: Das Schreiben richtet sich konkret an Miriams Betrieb und enthält Ware, Menge, Preis und Bindungsfrist.", C: "Ein Lieferschein begleitet erst später die gelieferte Ware. Hier sind wir noch in der Anbahnungsphase." },
        "Volltreffer! Persönlich adressiert, alle Mindestbestandteile enthalten und mit klarer Frist bis 19.03.2027 – die Alpenbohne Rösterei KG ist bis dahin gebunden."]
    ];
    zuord.forEach(([k, titel, opts, loes, fb, fbr]) => {
      const d = document.createElement("div");
      d.className = "zuordnung";
      d.id = "zuord-" + k;
      d.innerHTML = '<h4>' + titel + ' <button type="button" class="link-knopf" data-zeig="' + k + '">Dokument ' + k + " ansehen</button></h4>";
      s1.appendChild(d);
      const sec = document.createElement("div");
      sec.className = "teilschritt";
      sec.innerHTML = '<div class="feedback" role="status"></div>';
      d.appendChild(sec);
      auswahl(sec, { optionen: opts.map(([kk, t]) => ({ k: kk, text: t })), loesung: loes, fb: fb, fbRichtig: fbr }, z, "s1" + k, pruefen);
    });
    $$("[data-zeig]", s1).forEach(b => b.addEventListener("click", () => {
      dokZeigen(b.dataset.zeig, schritt2Aktiv() && b.dataset.zeig === "C");
      $("#dok-panel", w).scrollIntoView({ block: "nearest" });
    }));

    dokZeigen("A", false);

    // Schritt 2 Status
    const s2 = $("#a1-s2", w);
    if (z.s2 && z.s2.geloest) {
      feedback(s2, "gut", "<p>Perfekt! Durch „gültig bis 19.03.2027“ liegt ein befristetes Angebot vor. Nimmt Miriam bis inklusive 19.03.2027 an, kommt der Kaufvertrag zustande.</p>");
      schrittGeloest(s2);
    }

    auswahl($("#a1-s3", w), {
      optionen: [
        { k: "A", text: "Ja, mündliche Angebote gelten automatisch 7 Tage." },
        { k: "B", text: "Nein, ein mündliches Angebot ohne Frist gilt nur sofort während des Gesprächs." },
        { k: "C", text: "Ja, aber nur, wenn Miriam den Preis aufgeschrieben hat." }],
      loesung: "B",
      fb: { A: "Eine automatische 7-Tage-Frist gibt es im österreichischen Recht bei mündlichen Angeboten nicht. Unter Anwesenden (auch am Telefon) muss sofort angenommen werden.", C: "Notizen ändern nichts an der gesetzlichen Bindungsfrist. Ohne vereinbarte Bedenkzeit bindet ein mündliches Angebot nur sofort." },
      fbRichtig: "Richtig! Ein Telefonat gilt rechtlich als Gespräch unter Anwesenden: Ohne ausdrückliche Fristzusage erlischt das Angebot mit dem Auflegen."
    }, z, "s3", pruefen);

    auswahl($("#a1-s4", w), {
      optionen: [
        { k: "A", text: "Ware und Menge" }, { k: "B", text: "Kaufpreis" },
        { k: "C", text: "Liefer- und Zahlungsbedingungen (z. B. Skonto, frei Haus)" }, { k: "D", text: "Käufer und Verkäufer" }],
      loesung: "C",
      fb: { "*": "Das ist ein unverzichtbarer Mindestbestandteil – ohne diese Angabe kommt kein wirksamer Kaufvertrag zustande." },
      fbRichtig: "Genau! Liefer- und Zahlungsbedingungen sind sehr wichtige <em>weitere Bestandteile</em> (Nebenabreden). Fehlen sie, gelten die gesetzlichen Regeln des ABGB/UGB."
    }, z, "s4", pruefen);

    let s2Gestartet = !!(z.s2 && z.s2.geloest);
    function pruefen() {
      if (s1Fertig()) {
        schrittGeloest($("#a1-s1", w));
        if (!s2Gestartet) {
          s2Gestartet = true;
          dokZeigen("C", true);
          $("#dok-hinweis", w).textContent = "Schritt 2: Klicke in Dokument C die Zeile an, die die Bindungsdauer festlegt.";
        } else if (aktDok === "C" && !klickModus) {
          dokZeigen("C", true);
        }
      }
      if (s1Fertig() && z.s2 && z.s2.geloest && z.s3 && z.s3.geloest && z.s4 && z.s4.geloest) auftragAbschliessen(1);
    }
    if (s1Fertig()) schrittGeloest($("#a1-s1", w));
    if (schritt2Aktiv()) { s2Gestartet = true; dokZeigen("C", true); }
    pruefen();
  };

  /* ================= Auftrag 2: Angebots-Vergleichsrechner ================= */
  function zahlParsen(s) {
    if (s == null) return null;
    let t = String(s).replace(/€/g, "").replace(/\s/g, "").replace(/\/kg/gi, "");
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    const n = Number(t);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
  }
  const eur = (n) => n.toLocaleString("de-AT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  werkzeuge[2] = function (w, z) {
    const zeilen = [
      ["rabatt", "− Rabatt", [48, 80], false],
      ["ziel", "= Zielpreis", [912, 920], true],
      ["skonto", "− Skonto <span class=\"hinweis-klein\">(vom Zielpreis!)</span>", [18.24, 27.60], false],
      ["bar", "= Barpreis", [893.76, 892.40], true],
      ["versand", "+ Versandkosten", [28, 0], false],
      ["bezug", "= Bezugspreis gesamt", [921.76, 892.40], false],
      ["prokg", "<em>Bezugspreis pro kg</em>", [23.04, 22.31], false]
    ];
    let h = "<h2>Werkzeug: Angebots-Vergleichsrechner &amp; Bestell-Check</h2>";
    h += '<div class="angebote">';
    h += '<div class="dokument angebot"><div class="dok-kopf"><p class="firma">Angebot A – Alpenbohne Rösterei KG (3100 St. Pölten)</p></div><ul>' +
      "<li>Ware &amp; Menge: 40 kg Bio-Espressobohnen „Hochland Crema“ (AT-BIO-301)</li>" +
      "<li>Listenpreis: <strong>€ 24,00 / kg netto</strong></li><li>Rabatt: <strong>5 % Mengenrabatt</strong> (ab 30 kg)</li>" +
      "<li>Zahlungsbedingungen: <strong>2 % Skonto</strong> bei Zahlung innerhalb von 10 Tagen, sonst 30 Tage netto</li>" +
      "<li>Lieferbedingungen: <strong>€ 28,00 Versandpauschale</strong> (ab € 1.000,00 frei Haus)</li>" +
      "<li>Lieferzeit: <strong>4 Werktage</strong> · Besonderheit: Bio-zertifiziert, kein Fairtrade-Siegel</li></ul></div>";
    h += '<div class="dokument angebot b"><div class="dok-kopf"><p class="firma">Angebot B – Südhang Kaffeehandels GmbH (8020 Graz)</p></div><ul>' +
      "<li>Ware &amp; Menge: 40 kg Bio-Espressobohnen „Südhang Espresso“ (AT-BIO-402, Fairtrade)</li>" +
      "<li>Listenpreis: <strong>€ 25,00 / kg netto</strong></li><li>Rabatt: <strong>8 % Neukunden- und Mengenrabatt</strong></li>" +
      "<li>Zahlungsbedingungen: <strong>3 % Skonto</strong> bei Zahlung innerhalb von 7 Tagen, sonst 14 Tage netto</li>" +
      "<li>Lieferbedingungen: <strong>Lieferung frei Haus</strong> (€ 0,00 Versand)</li>" +
      "<li>Lieferzeit: <strong>2 Werktage</strong> · Besonderheit: Bio- und Fairtrade-zertifiziert</li></ul></div>";
    h += "</div>";

    let tab = '<p>Fülle die Kalkulation für 40 kg aus (Miriam zahlt immer innerhalb der Skontofrist). Tipp: Tippe zuerst in ein Feld und dann auf einen Rechen-Chip – oder gib die Zahl selbst ein (z. B. 48,00).</p>';
    tab += '<p class="feld-label" id="chips-label">Rechen-Chips</p><div class="chips" role="group" aria-labelledby="chips-label">';
    [0, 18.24, 19.20, 23.04, 22.31, 27.60, 28, 30, 48, 80, 892.40, 893.76, 912, 920, 921.76].forEach(v => {
      tab += '<button type="button" class="chip" data-chip="' + eur(v) + '">€ ' + eur(v) + "</button>";
    });
    tab += "</div>";
    tab += '<div class="tabelle-wrap"><table class="rechner"><thead><tr><th scope="col">Kalkulationszeile</th><th scope="col" class="zahl">Angebot A (Alpenbohne)</th><th scope="col" class="zahl">Angebot B (Südhang)</th></tr></thead><tbody>';
    tab += '<tr><th scope="row">Listenpreis (40 kg)</th><td class="zahl">€ 960,00 <span class="hinweis-klein">(vorgegeben)</span></td><td class="zahl">€ 1.000,00 <span class="hinweis-klein">(vorgegeben)</span></td></tr>';
    zeilen.forEach(([k, label, soll, summe]) => {
      tab += '<tr class="' + (k === "bezug" ? "ergebnis" : summe ? "summe" : "") + '"><th scope="row">' + label + "</th>";
      ["A", "B"].forEach((sp, i) => {
        const id = "r-" + k + "-" + sp;
        tab += '<td class="zahl"><label class="live-bereich" for="' + id + '">' + strip(label) + " Angebot " + sp + '</label><input class="eingabe" id="' + id + '" data-feld="' + k + "-" + sp + '" inputmode="decimal" autocomplete="off" placeholder="€"></td>';
      });
      tab += "</tr>";
    });
    tab += '</tbody></table></div><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="rechner-pruefen">Kalkulation prüfen</button>';
    if (fortschritt.beamer) tab += '<button type="button" class="knopf knopf-messing" id="rechner-aufloesen">Lösung &amp; Begründung einblenden</button>';
    tab += "</div>";
    tab += '<div class="preis-balken" id="a2-balken" hidden>' +
    '<p class="balken-titel">Bezugspreis-Vergleich <span class="stempel stempel-gruen">GÜNSTIGER · −€ 29,36</span></p>' +
    '<div class="balken-zeile"><span class="balken-label">Angebot A · Alpenbohne</span><div class="balken-spur"><div class="balken-wert balken-a" style="width:100%">€ 921,76</div></div></div>' +
    '<div class="balken-zeile"><span class="balken-label">Angebot B · Südhang</span><div class="balken-spur"><div class="balken-wert balken-b" style="width:96.8%">€ 892,40 ✓</div></div></div>' +
    '</div>';
    h += schrittHtml(1, "Bezugspreisrechner", tab, "a2-s1");
    h += schrittHtml(2, "Qualitativer Vergleich", "<p>Miriam möchte nicht nur auf den Euro schauen. Welcher <strong>qualitative Vorteil</strong> spricht in diesem Fall für Angebot A (Alpenbohne)?</p>", "a2-s2");
    h += schrittHtml(3, "Entscheidung &amp; Vertragsabschluss", "<p>Miriam entscheidet sich nach ihrem Vergleich für <strong>eines der beiden Angebote</strong>. <span class=\"a2-s3-ergebnis\" id=\"a2-s3-ergebnis\" hidden>Das ist <strong>Angebot B (Südhang Kaffeehandels GmbH)</strong> – es ist rechnerisch um € 29,36 günstiger, liefert in 2 Werktagen und hat Bio + Fairtrade.</span> Sie schickt am 15.03.2027 per E-Mail die Bestellung für 40 kg genau zu den angebotenen Bedingungen<span class=\"a2-s3-zusatz\"> des gewählten Angebots</span>. Wann kommt der Kaufvertrag rechtlich zustande?</p>", "a2-s3");
    w.innerHTML = h;

    const s1 = $("#a2-s1", w);
    const felder = $$("input[data-feld]", s1);
    // Schmale Bildschirme: dieselben Eingabefelder in zwei Karten anordnen.
    {
      const tabelle = $("table.rechner", s1);
      const rahmen = tabelle.parentElement;
      const karten = document.createElement("div");
      karten.className = "rechner-karten";
      const zellen = [];
      ["A", "B"].forEach((sp, i) => {
        const karte = document.createElement("div");
        karte.className = "rechner-karte";
        karte.setAttribute("role", "group");
        const titel = tabelle.querySelectorAll("thead th")[i + 1].textContent;
        karte.setAttribute("aria-labelledby", "rechner-karte-" + sp);
        const kopf = document.createElement("p");
        kopf.className = "rechner-karte-titel";
        kopf.id = "rechner-karte-" + sp;
        kopf.textContent = titel;
        karte.appendChild(kopf);
        Array.from(tabelle.querySelectorAll("tbody tr")).forEach(tr => {
          const zelle = tr.children[i + 1];
          const zeile = document.createElement("div");
          zeile.className = "rechner-karte-zeile" + (tr.className ? " " + tr.className : "");
          const bez = document.createElement("span");
          bez.className = "rechner-karte-label";
          bez.innerHTML = tr.children[0].innerHTML;
          const wert = document.createElement("div");
          wert.className = "rechner-karte-wert";
          if (zelle.querySelector("input")) bez.setAttribute("aria-hidden", "true");
          zeile.append(bez, wert);
          karte.appendChild(zeile);
          zellen.push({ zelle, wert });
        });
        karten.appendChild(karte);
      });
      rahmen.after(karten);
      const original = felder.slice();
      const mobil = window.matchMedia("(max-width: 479.98px)");
      let aktuell = null;
      const anordnen = () => {
        if (aktuell !== null && !karten.isConnected) {
          mobil.removeEventListener("change", anordnen);
          return;
        }
        if (aktuell === mobil.matches) return;
        const fokus = document.activeElement;
        aktuell = mobil.matches;
        zellen.forEach(({ zelle, wert }) => {
          const von = aktuell ? zelle : wert;
          const nach = aktuell ? wert : zelle;
          while (von.firstChild) nach.appendChild(von.firstChild);
        });
        rahmen.hidden = aktuell;
        karten.hidden = !aktuell;
        const neu = aktuell
          ? original.filter(f => f.dataset.feld.endsWith("-A")).concat(original.filter(f => f.dataset.feld.endsWith("-B")))
          : original;
        felder.splice(0, felder.length, ...neu);
        if (fokus && original.includes(fokus)) fokus.focus({ preventScroll: true });
      };
      anordnen();
      mobil.addEventListener("change", anordnen);
    }
    let letztesFeld = felder[0];
    felder.forEach(f => {
      f.addEventListener("focus", () => { letztesFeld = f; });
      if (z.werte && z.werte[f.dataset.feld] != null) f.value = z.werte[f.dataset.feld];
    });
    $$(".chip", s1).forEach(c => c.addEventListener("click", () => {
      if (z.s1 && z.s1.geloest) return;
      letztesFeld.value = c.dataset.chip;
      letztesFeld.classList.remove("richtig", "falsch");
      const i = felder.indexOf(letztesFeld);
      if (i < felder.length - 1) { letztesFeld = felder[i + 1]; }
      letztesFeld.focus();
    }));
    function werteMerken() {
      z.werte = {};
      felder.forEach(f => { z.werte[f.dataset.feld] = f.value; });
    }
    function pruefeRechner(zeigen) {
      let alle = true, fehler = [];
      felder.forEach(f => {
        const [k, sp] = f.dataset.feld.split("-");
        const zl = zeilen.find(x => x[0] === k);
        const soll = zl[2][sp === "A" ? 0 : 1];
        const ist = zahlParsen(f.value);
        const ok = ist !== null && Math.abs(ist - soll) < 0.005;
        f.classList.toggle("richtig", ok);
        f.classList.toggle("falsch", !ok && f.value.trim() !== "");
        f.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok) {
          alle = false;
          if (k === "skonto" && ist !== null && ((sp === "A" && Math.abs(ist - 19.2) < 0.005) || (sp === "B" && Math.abs(ist - 30) < 0.005)))
            fehler.push("Achtung: Der Skonto wird immer vom <strong>Zielpreis</strong> (nach Abzug des Rabatts) berechnet, nicht vom Listenpreis!");
          else if (k === "versand" && sp === "A" && ist === 0)
            fehler.push("Bei Angebot A gilt ‚frei Haus‘ erst ab € 1.000,00. Da der Bestellwert darunter liegt, fallen die € 28,00 Versandpauschale an.");
        }
      });
      werteMerken();
      if (alle) {
        z.s1 = { geloest: true };
        felder.forEach(f => { f.readOnly = true; });
        feedback(s1, "gut", "<p>Stark gerechnet! Obwohl Angebot B beim Listenpreis teurer wirkte, ist der Bezugspreis von Südhang um <strong>€ 29,36 günstiger</strong> (€ 892,40 statt € 921,76).</p>");
        schrittGeloest(s1);
        ansage("Stark gerechnet! Südhang ist um 29,36 Euro günstiger.");
        pruefen();
      } else if (zeigen) {
        const uniq = Array.from(new Set(fehler));
        feedback(s1, "schlecht", "<p>Noch nicht alles richtig. Die rot markierten Felder stimmen noch nicht oder sind leer.</p>" + uniq.map(t => "<p>" + t + "</p>").join("") + "<p>Schau dir das Rechenschema am Anfang dieses Schrittes noch einmal an und rechne Schritt für Schritt.</p>");
        ansage("Noch nicht alles richtig. " + uniq.map(strip).join(" "));
      }
      return alle;
    }
    $("#rechner-pruefen", s1).addEventListener("click", () => pruefeRechner(true));
    felder.forEach(f => f.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); pruefeRechner(true); } }));
    const aufl = $("#rechner-aufloesen", s1);
    if (aufl) aufl.addEventListener("click", () => {
      felder.forEach(f => {
        const [k, sp] = f.dataset.feld.split("-");
        f.value = eur(zeilen.find(x => x[0] === k)[2][sp === "A" ? 0 : 1]);
      });
      pruefeRechner(false);
    });
    if (z.s1 && z.s1.geloest) {
      felder.forEach(f => {
        const [k, sp] = f.dataset.feld.split("-");
        f.value = eur(zeilen.find(x => x[0] === k)[2][sp === "A" ? 0 : 1]);
        f.readOnly = true; f.classList.add("richtig");
      });
      feedback(s1, "gut", "<p>Stark gerechnet! Obwohl Angebot B beim Listenpreis teurer wirkte, ist der Bezugspreis von Südhang um <strong>€ 29,36 günstiger</strong> (€ 892,40 statt € 921,76).</p>");
      schrittGeloest(s1);
    }

    auswahl($("#a2-s2", w), {
      optionen: [
        { k: "A", text: "Kürzere Lieferzeit (2 Werktage)" },
        { k: "B", text: "Längeres Zahlungsziel (30 Tage netto statt 14 Tage), falls das Geld einmal knapp wird" },
        { k: "C", text: "Zusätzliches Fairtrade-Siegel" }],
      loesung: "B",
      fb: { A: "Schau noch einmal in die Angebote: Die 2 Werktage Lieferzeit bietet Südhang (Angebot B), Alpenbohne braucht 4 Werktage.", C: "Das Fairtrade-Siegel hat Südhang (Angebot B), nicht Alpenbohne." },
      fbRichtig: "Genau! Ein längeres Zahlungsziel von 30 Tagen verschafft einem neu gegründeten Betrieb mehr finanziellen Spielraum (Liquidität)."
    }, z, "s2", pruefen);

    auswahl($("#a2-s3", w), {
      optionen: [
        { k: "A", text: "Erst wenn die Kaffeebohnen physisch im Café ankommen." },
        { k: "B", text: "Sobald Miriams unveränderte Bestellung rechtzeitig bei Südhang einlangt." },
        { k: "C", text: "Erst wenn Miriam die Rechnung bezahlt hat." }],
      loesung: "B",
      fb: { A: "Die Lieferung ist bereits die <em>Erfüllung</em> des Vertrags – geschlossen wurde der Vertrag schon vorher durch übereinstimmende Willenserklärungen.", C: "Die Zahlung ist die Erfüllung durch die Käuferin, nicht der Vertragsabschluss." },
      fbRichtig: "Perfekt! Verbindliches Angebot + rechtzeitige, inhaltsgleiche Bestellung = übereinstimmende Willenserklärungen → der Kaufvertrag ist abgeschlossen. Eine Auftragsbestätigung dient hier vor allem zur Sicherheit und Dokumentation."
    }, z, "s3", pruefen);

    function pruefen() {
      // Ergebnis des Angebotsvergleichs erst zeigen, wenn der Bezugspreisrechner gelöst ist
      const erg = $("#a2-s3-ergebnis", w);
      const blk = $("#a2-balken", w);
      const geloest = !!(z.s1 && z.s1.geloest);
      if (erg) erg.hidden = !geloest;
      if (blk) blk.hidden = !geloest;
      const zus = $(".a2-s3-zusatz", w);
      if (zus) zus.hidden = geloest;
      if (z.s1 && z.s1.geloest && z.s2 && z.s2.geloest && z.s3 && z.s3.geloest) auftragAbschliessen(2);
    }
    pruefen();
  };

  /* ================= Auftrag 3: Beleg-Scanner + SEPA ================= */
  werkzeuge[3] = function (w, z) {
    let h = "<h2>Werkzeug: Beleg-Scanner (Split-Screen) + SEPA-Formular</h2>";
    h += '<div class="belege">';
    h += '<div class="dokument"><div class="dok-kopf"><p class="firma">Lieferschein Nr. LS-2027-0412 (22.03.2027)</p></div>' +
      "<p><strong>Absender:</strong> Südhang Kaffeehandels GmbH · Lendplatz 14, 8020 Graz</p>" +
      "<p><strong>Empfänger:</strong> Grätzl-Café &amp; Greißlerei Lindenhof · Lindengasse 42, 1070 Wien</p>" +
      "<ul><li>Artikel: Bio-Espressobohnen „Südhang Espresso“ (1-kg-Packung)</li><li><strong>Gelieferte Menge: 38 kg</strong></li>" +
      "<li>Vermerk: <em>2 kg derzeit nicht lagernd; Restlieferung entfällt laut telefonischer Vereinbarung.</em></li>" +
      "<li>Übernommen am 22.03.2027: <em>Tobias Kral</em></li></ul>" +
      '<div class="vereinbarung"><strong>Vereinbarung laut Bestellung:</strong> € 25,00/kg netto · 8 % Mengenrabatt · Lieferung frei Haus · 3 % Skonto binnen 7 Tagen, sonst 14 Tage netto</div></div>';

    const zonen = [
      [1, "Bio-Espressobohnen „Südhang Espresso“ – <strong>40 kg</strong> × € 25,00", "€ 1.000,00"],
      [2, "Rabatt: <strong>0 %</strong>", "€ 0,00"],
      [3, "<strong>Versandpauschale</strong>", "<strong>€ 25,00</strong>"],
      [4, "Zwischensumme netto", "€ 1.025,00"],
      [5, "Umsatzsteuer 10 % <em>(Lebensmittel/Kaffeebohnen)</em>", "€ 102,50"],
      [6, "<strong>Rechnungsbetrag brutto</strong>", "<strong>€ 1.127,50</strong>"]
    ];
    h += '<div class="dokument"><div class="dok-kopf"><p class="firma">Rechnung Nr. RE-2027-0889 (22.03.2027)</p>' +
      "<p>Südhang Kaffeehandels GmbH · Lendplatz 14, 8020 Graz · UID: ATU65432109<br><strong>IBAN:</strong> AT61 1904 3002 3457 3201</p>" +
      "<p><strong>An:</strong> Grätzl-Café &amp; Greißlerei Lindenhof · Lindengasse 42, 1070 Wien</p></div>" +
      '<div class="positionen-wrap"><table class="positionen"><caption class="live-bereich">Rechnungspositionen – anklickbare Prüfzonen</caption><tbody>';
    zonen.forEach(([n, t, b]) => {
      h += '<tr><td><button type="button" class="zone" data-zone="' + n + '" aria-pressed="false"><span class="zone-text"><span class="zone-nr">Zone ' + n + "</span><br>" + t + '</span><span class="zone-betrag">' + b + '</span><span class="zone-marke" aria-hidden="true"></span></button></td></tr>';
    });
    h += '</tbody></table></div><p class="klein"><em>Zahlungsbedingungen: 3 % Skonto bei Zahlung bis 29.03.2027, sonst bis 05.04.2027 ohne Abzug.</em></p></div>';
    h += "</div>";

    h += schrittHtml(1, "Beleg-Scanner: Markiere alle <strong>3 fehlerhaften Positionen</strong> auf der Rechnung RE-2027-0889.", '<p class="hinweis-klein">Klicke oben in der Rechnung die Zonen an, die nicht stimmen. Ein zweiter Klick nimmt die Markierung wieder weg.</p><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="zonen-pruefen">Markierungen prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="zonen-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + "</div>", "a3-s1");
    h += schrittHtml(2, "Korrigierte Rechnung prüfen", '<div class="dokument" style="margin:8px 0"><div class="dok-kopf"><p class="firma">Berichtigte Rechnung RE-2027-0889-K</p></div><table class="positionen"><tbody>' +
      '<tr><td>Bio-Espressobohnen „Südhang Espresso“ – 38 kg × € 25,00</td><td class="zahl">€ 950,00</td></tr>' +
      '<tr><td>− 8 % Mengenrabatt</td><td class="zahl">− € 76,00</td></tr>' +
      '<tr><td>Lieferung frei Haus</td><td class="zahl">€ 0,00</td></tr>' +
      '<tr><td>Zwischensumme netto</td><td class="zahl">€ 874,00</td></tr>' +
      '<tr><td>Umsatzsteuer 10 %</td><td class="zahl">€ 87,40</td></tr>' +
      '<tr><td><strong>Rechnungsbetrag</strong></td><td class="zahl"><strong>?</strong></td></tr></tbody></table>' +
      '<p class="klein"><em>Zahlungsbedingungen: 3 % Skonto bei Zahlung bis 29.03.2027, sonst bis 05.04.2027 ohne Abzug.</em></p></div>' +
      "<p>Südhang schickt sofort die berichtigte Rechnung <code>RE-2027-0889-K</code> für 38 kg. Welcher <strong>Bruttobetrag</strong> (inkl. 10 % USt) stimmt jetzt?</p>" +
      '<details class="begriffe"><summary>Tipp: Rechenweg anzeigen</summary><div class="begriffe-inhalt"><p>38 kg × € 25,00 = € 950,00 − 8 % Rabatt (€ 76,00) = <strong>€ 874,00 netto</strong> + 10 % USt (€ 87,40) = <strong>? brutto</strong>. Rechne den letzten Schritt selbst zu Ende.</p></div></details>', "a3-s2");
    h += schrittHtml(3, "SEPA-Überweisungsformular ausfüllen", '<p>Miriam überweist am Freitag, <strong>26.03.2027</strong> – also <strong>innerhalb der 7-tägigen Skontofrist</strong> (bis 29.03.2027). Fülle die 4 Felder des SEPA-Formulars aus.</p>' +
      '<div class="sepa"><h4>SEPA-ZAHLUNGSANWEISUNG</h4>' +
      '<div class="sepa-feld"><label class="feld-label" for="sepa-empf">Empfänger</label><input class="eingabe" id="sepa-empf" autocomplete="off" list="liste-empf"><datalist id="liste-empf"><option value="Südhang Kaffeehandels GmbH"><option value="Grätzl-Café &amp; Greißlerei Lindenhof"></datalist></div>' +
      '<div class="sepa-feld"><label class="feld-label" for="sepa-iban">IBAN des Empfängers</label><input class="eingabe" id="sepa-iban" autocomplete="off" spellcheck="false"><div class="sepa-uebernehmen"><button type="button" class="knopf knopf-klein" data-kopieren="sepa-iban">IBAN aus der Rechnung übernehmen</button></div></div>' +
      '<div class="sepa-feld"><label class="feld-label" for="sepa-ref">Zahlungsreferenz</label><input class="eingabe" id="sepa-ref" autocomplete="off" spellcheck="false"><div class="sepa-uebernehmen"><button type="button" class="knopf knopf-klein" data-ref="LS-2027-0412">LS-2027-0412 eintragen</button><button type="button" class="knopf knopf-klein" data-ref="RE-2027-0889-K">RE-2027-0889-K eintragen</button></div></div>' +
      '<div class="sepa-feld"><label class="feld-label" for="sepa-betrag">Betrag in EUR</label><input class="eingabe" id="sepa-betrag" inputmode="decimal" autocomplete="off"></div>' +
      '<p class="hinweis-klein">Auftraggeberin: Grätzl-Café &amp; Greißlerei Lindenhof · Datum: 26.03.2027</p>' +
      '<div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="sepa-pruefen">Überweisung prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="sepa-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + "</div></div>", "a3-s3");
    w.innerHTML = h;

    // Schritt 1
    const s1 = $("#a3-s1", w);
    const zonenB = $$(".zone", w);
    let markiert = new Set(z.markiert || []);
    function zonenZeichnen(geprueft) {
      zonenB.forEach(b => {
        const n = Number(b.dataset.zone);
        const m = markiert.has(n);
        b.classList.toggle("markiert", m);
        b.setAttribute("aria-pressed", String(m));
        b.classList.remove("ok");
        $(".zone-marke", b).textContent = m ? "✗ markiert" : "";
        if (geprueft && m && [1, 2, 3].includes(n)) { b.classList.add("ok"); $(".zone-marke", b).textContent = "✓ Fehler"; }
      });
    }
    zonenB.forEach(b => b.addEventListener("click", () => {
      if (z.s1 && z.s1.geloest) return;
      const n = Number(b.dataset.zone);
      if (markiert.has(n)) markiert.delete(n); else markiert.add(n);
      z.markiert = Array.from(markiert);
      zonenZeichnen(false);
    }));
    function zonenPruefen(aufloesen) {
      if (aufloesen) { markiert = new Set([1, 2, 3]); }
      const arr = Array.from(markiert).sort();
      const ok = arr.length === 3 && arr[0] === 1 && arr[1] === 2 && arr[2] === 3;
      zonenZeichnen(true);
      if (ok) {
        z.s1 = { geloest: true };
        feedback(s1, "gut", "<p>Alle 3 Fehler gefunden!</p><ul><li><strong>Fehler 1 (Zone 1):</strong> Laut Lieferschein wurden nur <strong>38 kg</strong> geliefert – es dürfen nicht 40 kg verrechnet werden.</li><li><strong>Fehler 2 (Zone 2):</strong> Vereinbart waren <strong>8 % Rabatt</strong>, auf der Rechnung stehen 0 %.</li><li><strong>Fehler 3 (Zone 3):</strong> Vereinbart war <strong>Lieferung frei Haus</strong> – die € 25,00 Versandpauschale sind unberechtigt.</li></ul>");
        schrittGeloest(s1);
        ansage("Alle drei Fehler gefunden.");
        pruefen();
      } else {
        let t = "<p>Das passt noch nicht ganz. Gesucht sind genau die 3 fehlerhaften Positionen.</p>";
        if (markiert.has(5)) t += "<p>Zone 5: Der Steuersatz von <strong>10 % USt</strong> stimmt für Kaffeebohnen in Österreich! Der Betrag ändert sich erst, weil die Netto-Zwischensumme zu hoch ist.</p>";
        if (markiert.has(4) || markiert.has(6)) t += "<p>Zone 4 und 6: Die Summen sind natürlich folgefalsch – markiere zuerst die drei <em>Ursachen</em> in den Positionen oben.</p>";
        feedback(s1, "schlecht", t);
        ansage("Das passt noch nicht ganz. " + strip(t));
      }
    }
    $("#zonen-pruefen", s1).addEventListener("click", () => zonenPruefen(false));
    const za = $("#zonen-aufloesen", s1);
    if (za) za.addEventListener("click", () => zonenPruefen(true));
    zonenZeichnen(!!(z.s1 && z.s1.geloest));
    if (z.s1 && z.s1.geloest) {
      markiert = new Set([1, 2, 3]); zonenZeichnen(true);
      feedback(s1, "gut", "<p>Alle 3 Fehler gefunden! Zone 1 (40 kg statt 38 kg), Zone 2 (0 % statt 8 % Rabatt), Zone 3 (€ 25,00 Versand statt frei Haus).</p>");
      schrittGeloest(s1);
    }

    // Schritt 2
    auswahl($("#a3-s2", w), {
      optionen: [{ k: "A", text: "€ 874,00" }, { k: "B", text: "€ 961,40" }, { k: "C", text: "€ 1.045,00" }],
      loesung: "B",
      fb: { A: "€ 874,00 ist der richtige <em>Nettobetrag</em>. Vergiss nicht die 10 % Umsatzsteuer (€ 87,40) für die Rechnung!", C: "Hier fehlt der Abzug des 8 %-Rabatts (€ 76,00). Ziehe immer zuerst den Rabatt ab und berechne dann 10 % USt." },
      fbRichtig: "Exakt! € 961,40 brutto – allein durch die sorgfältige Belegprüfung hat Miriam <strong>€ 166,10</strong> gespart (€ 1.127,50 − € 961,40)."
    }, z, "s2", pruefen);

    // Schritt 3 SEPA
    const s3 = $("#a3-s3", w);
    const fEmpf = $("#sepa-empf", s3), fIban = $("#sepa-iban", s3), fRef = $("#sepa-ref", s3), fBetrag = $("#sepa-betrag", s3);
    if (z.sepa) { fEmpf.value = z.sepa.e || ""; fIban.value = z.sepa.i || ""; fRef.value = z.sepa.r || ""; fBetrag.value = z.sepa.b || ""; }
    $("[data-kopieren]", s3).addEventListener("click", () => { if (!fIban.readOnly) { fIban.value = "AT61 1904 3002 3457 3201"; fIban.focus(); } });
    $$("[data-ref]", s3).forEach(b => b.addEventListener("click", () => { if (!fRef.readOnly) { fRef.value = b.dataset.ref; fRef.focus(); } }));
    const norm = s => String(s).toLowerCase().replace(/\s+/g, " ").trim();
    function sepaPruefen(aufloesen) {
      if (aufloesen) { fEmpf.value = "Südhang Kaffeehandels GmbH"; fIban.value = "AT61 1904 3002 3457 3201"; fRef.value = "RE-2027-0889-K"; fBetrag.value = "932,56"; }
      z.sepa = { e: fEmpf.value, i: fIban.value, r: fRef.value, b: fBetrag.value };
      const empfOk = /s(ü|ue)dhang kaffeehandels/.test(norm(fEmpf.value));
      const ibanOk = fIban.value.replace(/\s/g, "").toUpperCase() === "AT611904300234573201";
      const refN = fRef.value.replace(/\s/g, "").toUpperCase();
      const refOk = refN === "RE-2027-0889-K";
      const betrag = zahlParsen(fBetrag.value);
      const betragOk = betrag !== null && Math.abs(betrag - 932.56) < 0.005;
      [[fEmpf, empfOk], [fIban, ibanOk], [fRef, refOk], [fBetrag, betragOk]].forEach(([f, ok]) => {
        f.classList.toggle("richtig", ok); f.classList.toggle("falsch", !ok); f.setAttribute("aria-invalid", ok ? "false" : "true");
      });
      if (empfOk && ibanOk && refOk && betragOk) {
        z.s3 = { geloest: true };
        [fEmpf, fIban, fRef, fBetrag].forEach(f => { f.readOnly = true; });
        feedback(s3, "gut", "<p>Perfekt ausgefüllt! € 932,56 sind überwiesen – und Miriam hat zusätzlich € 28,84 Skonto genutzt.</p>");
        schrittGeloest(s3);
        ansage("Perfekt ausgefüllt! 932,56 Euro überwiesen.");
        pruefen();
        return;
      }
      let t = "<p>Noch nicht alles richtig. Schau dir die rot markierten Felder an.</p>";
      if (!empfOk) t += "<p>Empfänger ist die Firma, die die Rechnung gestellt hat: Südhang Kaffeehandels GmbH.</p>";
      if (!ibanOk) t += "<p>Die IBAN steht oben auf der Rechnung. Du kannst sie auch mit dem Knopf übernehmen.</p>";
      if (!refOk && refN === "LS-2027-0412") t += "<p>Das ist die Lieferscheinnummer. Gib in der Zahlungsreferenz immer die <strong>Rechnungsnummer</strong> (<code>RE-2027-0889-K</code>) an, damit die Buchhaltung deine Zahlung zuordnen kann.</p>";
      else if (!refOk) t += "<p>In die Zahlungsreferenz gehört die Nummer der berichtigten Rechnung.</p>";
      if (!betragOk && betrag !== null && Math.abs(betrag - 961.40) < 0.005) t += "<p>Fast! Miriam zahlt am 26.03.2027 und damit vor dem 29.03.2027 – sie darf <strong>3 % Skonto</strong> (€ 28,84) vom Bruttobetrag abziehen!</p>";
      else if (!betragOk) t += "<p>Rechne: € 961,40 brutto minus 3 % Skonto.</p>";
      feedback(s3, "schlecht", t);
      ansage(strip(t));
    }
    $("#sepa-pruefen", s3).addEventListener("click", () => sepaPruefen(false));
    const sa = $("#sepa-aufloesen", s3);
    if (sa) sa.addEventListener("click", () => sepaPruefen(true));
    if (z.s3 && z.s3.geloest) {
      fEmpf.value = "Südhang Kaffeehandels GmbH"; fIban.value = "AT61 1904 3002 3457 3201"; fRef.value = "RE-2027-0889-K"; fBetrag.value = "932,56";
      [fEmpf, fIban, fRef, fBetrag].forEach(f => { f.readOnly = true; f.classList.add("richtig"); });
      feedback(s3, "gut", "<p>Perfekt ausgefüllt! € 932,56 sind überwiesen – und Miriam hat zusätzlich € 28,84 Skonto genutzt.</p>");
      schrittGeloest(s3);
    }

    function pruefen() {
      if (z.s1 && z.s1.geloest && z.s2 && z.s2.geloest && z.s3 && z.s3.geloest) auftragAbschliessen(3);
    }
    pruefen();
  };

  /* ================= Auftrag 4: Verzug & Mahnbrief ================= */
  werkzeuge[4] = function (w, z) {
    let h = "<h2>Werkzeug: Verzugs-Entscheider &amp; Mahnbrief-Baukasten</h2>";
    h += '<div class="angebote"><div class="dokument"><div class="dok-kopf"><p class="firma">Bestellung Bäckerei Kornfeld GmbH</p></div><p>120 frische Bio-Brioches für das Eröffnungsfrühstück</p><p>Liefertermin: <strong>„fix am 10.04.2027 bis spätestens 07:30 Uhr“</strong></p><p class="klein">Stand: Samstag, 10.04.2027, 08:15 Uhr – noch keine Lieferung.</p></div>';
    h += '<div class="dokument"><div class="dok-kopf"><p class="firma">Offener Posten · Rechnung Nr. LH-2027-0018</p></div>' +
      "<p>vom 02.04.2027 · Betrag: <strong>€ 480,00 brutto</strong> · Zahlungsziel: 14 Tage netto (fällig am <strong>16.04.2027</strong>)</p>" +
      "<p><strong>Kunde:</strong> Agentur Stadtpark OG · Marxergasse 12, 1030 Wien <em>(Unternehmen → B2B)</em></p>" +
      "<p><strong>Bisheriger Verlauf:</strong> 20.04.2027 freundliche Zahlungserinnerung (Frist bis 25.04.) · 26.04.2027 1. Mahnung (Frist bis 03.05.) · Heute: <strong>04.05.2027</strong> (noch immer kein Zahlungseingang).</p></div></div>";

    h += schrittHtml(1, "Lieferverzug – Brioches für die Eröffnung", "<p>Um 08:15 Uhr am Eröffnungssamstag sind die Brioches noch nicht da. Muss Miriam der Bäckerei zuerst eine 3-tägige Nachfrist setzen, bevor sie sich bei einem anderen Bäcker Ersatz besorgt?</p>", "a4-s1");
    h += schrittHtml(2, "Kontrast – gewöhnliches Geschäft", "<p>Vier Tage später verzögert sich eine Nachbestellung von 500 Papierservietten mit Liefertermin <em>„ca. 14.04.2027“</em>. Was ist hier der erste rechtlich richtige Schritt?</p>", "a4-s2");
    h += schrittHtml(3, "Mahnstufen ordnen", '<p>Bringe die 3 Stufen des kaufmännischen Mahnwesens in die sinnvolle zeitliche Reihenfolge (von mild nach streng). Nutze die Pfeile.</p><ol class="sortier" id="sortier"></ol><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="sortier-pruefen">Reihenfolge prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="sortier-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + "</div>", "a4-s3");
    h += schrittHtml(4, "Mahnbrief-Baukasten – letzte Mahnung an Agentur Stadtpark OG (04.05.2027)", '<p>Wähle die <strong>3 fachlich und kommunikativ richtigen Bausteine</strong> für Miriams letzte Mahnung aus.</p><div class="bausteine" id="mahn-bausteine"></div><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="mahn-pruefen">Mahnbrief prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="mahn-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + '</div><div class="dokument brief-vorschau" id="mahn-brief" aria-live="off"><p class="firma">Vorschau: Letzte Mahnung</p><p class="leer">Wähle Bausteine aus – sie erscheinen hier im Brief.</p></div>', "a4-s4");
    w.innerHTML = h;

    auswahl($("#a4-s1", w), {
      optionen: [
        { k: "A", text: "Ja, bei jedem Lieferverzug ist eine Nachfrist von mindestens 3 Tagen Pflicht." },
        { k: "B", text: "Nein, es handelt sich um ein <strong>Fixgeschäft</strong> – der Vertrag zerfällt ohne Nachfrist, und Miriam kann sich sofort Ersatz besorgen." },
        { k: "C", text: "Nein, aber Miriam muss die Brioches trotzdem bezahlen, wenn sie am Montag geliefert werden." }],
      loesung: "B",
      fb: { A: "Eine Nachfrist ist nur beim <em>gewöhnlichen</em> Geschäft nötig. Brioches am Montag helfen bei einer Eröffnung am Samstag nichts mehr!", C: "Keineswegs! Beim Fixgeschäft entfällt nach Terminüberschreitung die Abnahme- und Zahlungspflicht automatisch." },
      fbRichtig: "Genau! Weil der Termin ausdrücklich als ‚fix‘ für das Eröffnungsfrühstück vereinbart war, liegt ein Fixgeschäft vor (§ 919 ABGB). Der Vertrag zerfällt automatisch; bei Verschulden der Bäckerei kann Miriam auch Mehrkosten als Schadenersatz fordern."
    }, z, "s1", pruefen);

    auswahl($("#a4-s2", w), {
      optionen: [
        { k: "A", text: "Sofort ohne Vorwarnung vom Vertrag zurücktreten." },
        { k: "B", text: "Dem Lieferanten eine <strong>angemessene Nachfrist</strong> setzen (z. B. 5 Werktage) und für den Fall der Nichtlieferung den Rücktritt erklären." },
        { k: "C", text: "Einfach 40 € vom Kaufpreis abziehen." }],
      loesung: "B",
      fb: { A: "Bei einem gewöhnlichen Geschäft ohne Fixtermin ist ein sofortiger Rücktritt ohne Nachfrist rechtlich nicht wirksam.", C: "Die € 40,00 Pauschale (§ 458 UGB) gibt es nur beim <em>Zahlungsverzug</em> des Käufers, nicht beim Lieferverzug." },
      fbRichtig: "Richtig! Beim gewöhnlichen Geschäft gilt: zuerst angemessene Nachfrist setzen, dann erst Rücktritt."
    }, z, "s2", pruefen);

    // Sortieren
    const s3 = $("#a4-s3", w);
    const STUFEN_MAHN = { a: "Zahlungserinnerung", b: "1. Mahnung", c: "2. (letzte) Mahnung mit Klage-/Inkassoandrohung" };
    let ordnung = Array.isArray(z.ordnung) ? z.ordnung.slice() : ["b", "c", "a"];
    function sortierZeichnen(status) {
      const ol = $("#sortier", s3);
      ol.innerHTML = "";
      ordnung.forEach((k, i) => {
        const li = document.createElement("li");
        if (status) li.className = (["a", "b", "c"][i] === k) ? "richtig" : "falsch";
        li.innerHTML = '<span class="pos" aria-hidden="true">' + (i + 1) + '</span><span class="txt">' + STUFEN_MAHN[k] + (status ? (li.className === "richtig" ? ' <strong>✓ richtig platziert</strong>' : ' <strong>✗ noch nicht richtig</strong>') : "") + '</span>' +
          '<span class="pfeile"><button type="button" data-hoch="' + i + '" aria-label="„' + STUFEN_MAHN[k] + '“ nach oben"' + (i === 0 ? " disabled" : "") + '>↑</button><button type="button" data-runter="' + i + '" aria-label="„' + STUFEN_MAHN[k] + '“ nach unten"' + (i === ordnung.length - 1 ? " disabled" : "") + ">↓</button></span>";
        ol.appendChild(li);
      });
      $$("button", ol).forEach(b => {
        if (z.s3 && z.s3.geloest) b.disabled = true;
        b.addEventListener("click", () => {
          const hoch = b.hasAttribute("data-hoch");
          const i = Number(hoch ? b.dataset.hoch : b.dataset.runter);
          const j = hoch ? i - 1 : i + 1;
          [ordnung[i], ordnung[j]] = [ordnung[j], ordnung[i]];
          z.ordnung = ordnung.slice();
          sortierZeichnen(false);
          const neu = $$("button", ol).find(x => (hoch ? x.dataset.hoch : x.dataset.runter) === String(j) && !x.disabled) || $$("button:not([disabled])", ol)[0];
          if (neu) neu.focus();
          ansage(STUFEN_MAHN[ordnung[j]] + " steht jetzt auf Platz " + (j + 1) + ".");
        });
      });
    }
    function sortierPruefen(aufloesen) {
      if (aufloesen) ordnung = ["a", "b", "c"];
      const ok = ordnung.join("") === "abc";
      if (ok) {
        z.s3 = { geloest: true };
        sortierZeichnen(true);
        feedback(s3, "gut", "<p>Perfekt! So bleiben gute Geschäftsbeziehungen erhalten, und bei echten Säumigen hast du eine saubere Dokumentation.</p>");
        schrittGeloest(s3);
        ansage("Richtige Reihenfolge.");
        pruefen();
      } else {
        sortierZeichnen(true);
        feedback(s3, "schlecht", "<p>Im Geschäftsleben startet man immer kundenfreundlich, weil eine Rechnung oft nur übersehen wurde. Erst danach wird der Ton schrittweise verbindlicher.</p>");
        ansage("Noch nicht die richtige Reihenfolge.");
      }
    }
    $("#sortier-pruefen", s3).addEventListener("click", () => sortierPruefen(false));
    const so = $("#sortier-aufloesen", s3);
    if (so) so.addEventListener("click", () => sortierPruefen(true));
    if (z.s3 && z.s3.geloest) ordnung = ["a", "b", "c"];
    sortierZeichnen(!!(z.s3 && z.s3.geloest));
    if (z.s3 && z.s3.geloest) {
      feedback(s3, "gut", "<p>Perfekt! So bleiben gute Geschäftsbeziehungen erhalten, und bei echten Säumigen hast du eine saubere Dokumentation.</p>");
      schrittGeloest(s3);
    }

    // Mahnbrief
    const s4 = $("#a4-s4", w);
    const BAUSTEINE = [
      [1, "Betreff &amp; Bezug", "„Letzte Mahnung – Offene Rechnung Nr. LH-2027-0018 vom 02.04.2027 (fällig am 16.04.2027)“"],
      [2, "Kundenverhalten und Internetbewertung", "„Sie sind extrem unzuverlässig! Wenn Sie nicht morgen zahlen, schreiben wir eine schlechte Bewertung im Internet.“"],
      [3, "Betrag inkl. § 458 UGB", "„Bitte überweisen Sie den offenen Rechnungsbetrag von € 480,00 zuzüglich der gesetzlichen Betreibungskostenpauschale gem. § 458 UGB in Höhe von € 40,00 (Gesamtbetrag: € 520,00) bis spätestens 11.05.2027.“"],
      [4, "Zusätzliche Gebühr", "„Da Sie ein Unternehmen sind, verrechnen wir Ihnen zusätzlich pauschal € 150,00 Bearbeitungsgebühr.“"],
      [5, "Konsequenz sachlich benennen", "„Sollte bis zum 11.05.2027 kein Zahlungseingang erfolgen, sehen wir uns gezwungen, die Forderung ohne weitere Ankündigung gerichtlich bzw. über ein Inkassobüro geltend zu machen.“"]
    ];
    let gewaehlt = new Set(z.mahn || []);
    const bb = $("#mahn-bausteine", s4);
    BAUSTEINE.forEach(([n, art, txt]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "baustein";
      b.dataset.b = String(n);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="kaestchen" aria-hidden="true"></span><span><span class="art">Baustein ' + n + " · " + art + '</span><em>' + txt + '</em><span class="b-marke"></span></span>';
      bb.appendChild(b);
    });
    function briefZeichnen(bewertet) {
      $$(".baustein", bb).forEach(b => {
        const n = Number(b.dataset.b);
        const an = gewaehlt.has(n);
        b.setAttribute("aria-pressed", String(an));
        $(".kaestchen", b).textContent = an ? "✓" : "";
        b.classList.remove("richtig", "falsch");
        $(".b-marke", b).textContent = "";
        if (bewertet && an) {
          const gut = [1, 3, 5].includes(n);
          b.classList.add(gut ? "richtig" : "falsch");
          $(".b-marke", b).innerHTML = gut ? " <strong>✓ passt</strong>" : " <strong>✗ passt nicht</strong>";
        }
      });
      const v = $("#mahn-brief", s4);
      const liste = BAUSTEINE.filter(([n]) => gewaehlt.has(n));
      let t = '<p class="firma">Grätzl-Café &amp; Greißlerei Lindenhof · Lindengasse 42, 1070 Wien</p><p>An die Agentur Stadtpark OG · Marxergasse 12, 1030 Wien<br>Wien, 04.05.2027</p>';
      if (!liste.length) t += '<p class="leer">Wähle Bausteine aus – sie erscheinen hier im Brief.</p>';
      liste.forEach(([n, art, txt]) => { t += "<p>" + (n === 1 ? "<strong>" + txt.replace(/[„“]/g, "") + "</strong>" : txt) + "</p>"; });
      if (liste.length) t += "<p>Mit freundlichen Grüßen<br>Miriam Gruber</p>";
      v.innerHTML = t;
    }
    $$(".baustein", bb).forEach(b => b.addEventListener("click", () => {
      if (z.s4 && z.s4.geloest) return;
      const n = Number(b.dataset.b);
      if (gewaehlt.has(n)) gewaehlt.delete(n); else gewaehlt.add(n);
      z.mahn = Array.from(gewaehlt);
      briefZeichnen(false);
    }));
    function mahnPruefen(aufloesen) {
      if (aufloesen) gewaehlt = new Set([1, 3, 5]);
      briefZeichnen(true);
      const arr = Array.from(gewaehlt).sort();
      const ok = arr.join(",") === "1,3,5";
      if (ok) {
        z.s4 = { geloest: true };
        feedback(s4, "gut", "<p>Starkes Mahnschreiben! Klarer Bezug, korrekter Gesamtbetrag (€ 480,00 + € 40,00 = <strong>€ 520,00</strong>), konkrete Frist und sachliche Ankündigung des nächsten Schritts.</p>");
        schrittGeloest(s4);
        ansage("Starkes Mahnschreiben!");
        pruefen();
      } else {
        let t = "<p>Der Brief ist noch nicht fertig. Gesucht sind genau 3 passende Bausteine.</p>";
        if (gewaehlt.has(2)) t += "<p>Baustein 2: Bleib im Geschäftsleben immer sachlich und rechtssicher – persönliche Vorwürfe oder Drohungen mit Bewertungen schaden dir selbst.</p>";
        if (gewaehlt.has(4)) t += "<p>Baustein 4: Diese zusätzliche Bearbeitungsgebühr ist nicht vereinbart und muss nicht bezahlt werden. Im B2B-Verzug sieht § 458 UGB genau <strong>€ 40,00</strong> Betreibungskostenpauschale vor (zzgl. gesetzlicher Verzugszinsen).</p>";
        feedback(s4, "schlecht", t);
        ansage(strip(t));
      }
    }
    $("#mahn-pruefen", s4).addEventListener("click", () => mahnPruefen(false));
    const ma = $("#mahn-aufloesen", s4);
    if (ma) ma.addEventListener("click", () => mahnPruefen(true));
    if (z.s4 && z.s4.geloest) {
      gewaehlt = new Set([1, 3, 5]);
      briefZeichnen(true);
      feedback(s4, "gut", "<p>Starkes Mahnschreiben! Klarer Bezug, korrekter Gesamtbetrag (€ 480,00 + € 40,00 = <strong>€ 520,00</strong>), konkrete Frist und sachliche Ankündigung des nächsten Schritts.</p>");
      schrittGeloest(s4);
    } else briefZeichnen(false);

    function pruefen() {
      if (["s1", "s2", "s3", "s4"].every(k => z[k] && z[k].geloest)) auftragAbschliessen(4);
    }
    pruefen();
  };

  /* ================= Auftrag 5: Mängel-Prüfer ================= */
  werkzeuge[5] = function (w, z) {
    let h = "<h2>Werkzeug: Mängel-Prüfer (B2B vs. B2C) + Mängelrüge-Baukasten</h2>";
    h += '<div class="dok-tabs" role="tablist" aria-label="Fallkarten">';
    h += '<button type="button" role="tab" id="fall-b2b" aria-controls="fall-panel" aria-selected="true" tabindex="0" data-fall="b2b">Fall 1 · Café Lindenhof – B2B</button>';
    h += '<button type="button" role="tab" id="fall-b2c" aria-controls="fall-panel" aria-selected="false" tabindex="-1" data-fall="b2c">Fall 2 · Miriam privat – B2C</button></div>';
    h += '<div class="dokument" id="fall-panel" role="tabpanel" aria-labelledby="fall-b2b" tabindex="0"></div>';

    h += schrittHtml(1, "B2B-Fall Kaffeemühle – Mangelart &amp; § 377 UGB", "<p>Welche Art von Mangel liegt bei der Kaffeemühle vor, und wie muss Miriam als Unternehmerin reagieren?</p>", "a5-s1");
    h += schrittHtml(2, "Mängelrüge-Baukasten – Mängelrüge ausfüllen", '<p>Miriam schreibt noch am 22.04.2027 die Mängelrüge an die Wiener Espressotechnik GmbH. Fülle das Formular aus. Welchen Anspruch kann sie im <strong>ersten Schritt (primärer Behelf)</strong> rechtlich einfordern?</p>' +
      '<div class="dokument" id="ruege-brief"><p class="firma">Mängelrüge · Grätzl-Café &amp; Greißlerei Lindenhof</p><p>An die Wiener Espressotechnik GmbH · Wien, 22.04.2027</p>' +
      '<div class="formular-raster">' +
      '<div><label class="feld-label" for="rg-art">Art des Mangels</label><select class="eingabe" id="rg-art"><option value="">Bitte wählen</option><option value="offen">offener Mangel (sofort sichtbar)</option><option value="versteckt">versteckter Mangel (erst im Gebrauch erkennbar)</option><option value="verschleiss">normaler Verschleiß</option></select></div>' +
      '<div><label class="feld-label" for="rg-frist">Wann wird gerügt?</label><select class="eingabe" id="rg-frist"><option value="">Bitte wählen</option><option value="sofort">unverzüglich, schriftlich, noch am 22.04.2027</option><option value="spaeter">irgendwann innerhalb von 2 Jahren</option><option value="muendlich">nur mündlich, wenn es wieder vorkommt</option></select></div>' +
      '<div><label class="feld-label" for="rg-behelf">Gewünschter Gewährleistungsbehelf</label><select class="eingabe" id="rg-behelf"><option value="">Bitte wählen</option><option value="A">sofortige Vertragsauflösung (Geld zurück)</option><option value="B">Verbesserung (Reparatur) oder Austausch innerhalb angemessener Frist</option><option value="C">sofort 50 % Preisminderung behalten</option></select></div>' +
      '</div><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="rg-pruefen">Mängelrüge prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="rg-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + "</div></div>", "a5-s2");
    h += schrittHtml(3, "B2C-Fall Stabmixer – VGG &amp; Beweislastumkehr", "<p>Miriams privat gekaufter Stabmixer geht nach <strong>5 Monaten</strong> kaputt. Der Elektrohändler behauptet: <em>„Beweisen Sie erst einmal, dass der Mixer schon beim Kauf kaputt war – und wenden Sie sich bitte an den Hersteller wegen der Garantie!“</em> Was stimmt rechtlich (österreichisches VGG)?</p>", "a5-s3");
    h += schrittHtml(4, "Schnellcheck – Gewährleistung vs. Garantie", "<p>Ordne die Aussage richtig zu: <em>„3 Jahre auf den Motor, ausgenommen Verschleißteile, Abwicklung nur mit Originalkarton über das Werk in Salzburg.“</em></p>", "a5-s4");
    w.innerHTML = h;

    const tabs = $$('[role="tab"]', w);
    function fallZeigen(k) {
      tabs.forEach(t => { const an = t.dataset.fall === k; t.setAttribute("aria-selected", String(an)); t.tabIndex = an ? 0 : -1; });
      const p = $("#fall-panel", w);
      p.setAttribute("aria-labelledby", "fall-" + k);
      p.innerHTML = k === "b2b"
        ? '<p class="firma">Fall 1 · Café Lindenhof kauft als Unternehmen (B2B)</p><p>Lieferung am 19.04.2027: gewerbliche Kaffeemühle <em>GrindMaster Pro</em>, € 550,00 netto + 20 % USt = <strong>€ 660,00 brutto</strong>. Bei der Übergabe sieht alles einwandfrei aus.</p><p>Nach 3 Tagen im Einsatz (22.04.2027) blockiert plötzlich das Mahlwerk – das Motorlager ist defekt.</p>'
        : '<p class="firma">Fall 2 · Miriam kauft privat (B2C)</p><p>Privat gekaufter Stabmixer, € 79,00. Nach 5 Monaten gibt er den Geist auf.</p><p>Der Verkäufer sagt: <em>„Tut mir leid, schicken Sie das direkt an den Hersteller!“</em></p>';
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => fallZeigen(t.dataset.fall));
      t.addEventListener("keydown", e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const n = (i + 1) % tabs.length; tabs[n].click(); tabs[n].focus(); }
      });
    });
    fallZeigen("b2b");

    auswahl($("#a5-s1", w), {
      optionen: [
        { k: "A", text: "Offener Mangel – Miriam hat Pech, weil Tobias den Lieferschein unterschrieben hat." },
        { k: "B", text: "Versteckter Mangel – Miriam muss <strong>unverzüglich (binnen angemessener Frist) eine schriftliche Mängelrüge</strong> gem. § 377 UGB an die Wiener Espressotechnik GmbH schicken." },
        { k: "C", text: "Kein Mangel, sondern normaler Verschleiß nach 3 Tagen." }],
      loesung: "B",
      fb: { A: "Ein defektes Motorlager im Inneren ist von außen nicht erkennbar – das ist ein versteckter Mangel. Die Unterschrift am Lieferschein nimmt Miriam ihre Rechte nicht, solange sie den Mangel sofort nach Entdeckung rügt.", C: "Nach 3 Tagen Betrieb ist ein blockiertes Motorlager eindeutig ein Sachmangel, kein Verschleiß." },
      fbRichtig: "Genau! Im B2B-Geschäft gilt § 377 UGB: Versteckte Mängel müssen sofort nach dem Entdecken klar und schriftlich gerügt werden, damit alle Gewährleistungsansprüche erhalten bleiben."
    }, z, "s1", pruefen);

    const s2 = $("#a5-s2", w);
    const fArt = $("#rg-art", s2), fFrist = $("#rg-frist", s2), fBeh = $("#rg-behelf", s2);
    if (z.ruege) { fArt.value = z.ruege.a || ""; fFrist.value = z.ruege.f || ""; fBeh.value = z.ruege.b || ""; }
    function ruegePruefen(aufloesen) {
      if (aufloesen) { fArt.value = "versteckt"; fFrist.value = "sofort"; fBeh.value = "B"; }
      z.ruege = { a: fArt.value, f: fFrist.value, b: fBeh.value };
      const okA = fArt.value === "versteckt", okF = fFrist.value === "sofort", okB = fBeh.value === "B";
      [[fArt, okA], [fFrist, okF], [fBeh, okB]].forEach(([f, ok]) => { f.classList.toggle("richtig", ok); f.classList.toggle("falsch", !ok); });
      if (okA && okF && okB) {
        z.s2 = { geloest: true };
        [fArt, fFrist, fBeh].forEach(f => { f.disabled = true; });
        feedback(s2, "gut", "<p>Perfekt! Verbesserung und Austausch sind die primären Gewährleistungsbehelfe. Erst wenn der Verkäufer nicht rechtzeitig oder gar nicht verbessert/austauscht, kommen Preisminderung oder Vertragsauflösung zum Zug.</p>");
        schrittGeloest(s2);
        ansage("Mängelrüge richtig ausgefüllt.");
        pruefen();
        return;
      }
      let t = "<p>Die Mängelrüge ist noch nicht ganz richtig.</p>";
      if (!okA) t += "<p>Art des Mangels: Das Motorlager im Inneren war bei der Übergabe nicht erkennbar – das ist ein versteckter Mangel.</p>";
      if (!okF) t += "<p>Zeitpunkt: Im B2B-Geschäft muss ein versteckter Mangel sofort nach dem Entdecken schriftlich gerügt werden (§ 377 UGB).</p>";
      if (!okB && fBeh.value === "A") t += "<p>Die Vertragsauflösung ist ein <em>sekundärer</em> Behelf (2. Stufe). Zuerst hat der Verkäufer grundsätzlich das Recht auf Verbesserung oder Austausch.</p>";
      if (!okB && fBeh.value === "C") t += "<p>Auch die Preisminderung gehört zur 2. Stufe – und eine kaputte Mühle hilft dem Café ohnehin nicht weiter.</p>";
      if (!okB && !fBeh.value) t += "<p>Wähle den Gewährleistungsbehelf für den ersten Schritt.</p>";
      feedback(s2, "schlecht", t);
      ansage(strip(t));
    }
    $("#rg-pruefen", s2).addEventListener("click", () => ruegePruefen(false));
    const ra = $("#rg-aufloesen", s2);
    if (ra) ra.addEventListener("click", () => ruegePruefen(true));
    if (z.s2 && z.s2.geloest) {
      fArt.value = "versteckt"; fFrist.value = "sofort"; fBeh.value = "B";
      [fArt, fFrist, fBeh].forEach(f => { f.disabled = true; f.classList.add("richtig"); });
      feedback(s2, "gut", "<p>Perfekt! Verbesserung und Austausch sind die primären Gewährleistungsbehelfe. Erst wenn der Verkäufer nicht rechtzeitig oder gar nicht verbessert/austauscht, kommen Preisminderung oder Vertragsauflösung zum Zug.</p>");
      schrittGeloest(s2);
    }

    auswahl($("#a5-s3", w), {
      optionen: [
        { k: "A", text: "Der Händler hat recht: Nach 3 Monaten muss immer die Kundin den Beweis erbringen." },
        { k: "B", text: "Der Händler irrt doppelt: Gewährleistung gilt gegenüber dem <strong>Verkäufer</strong> (2 Jahre Frist), und in den ersten <strong>12 Monaten</strong> gilt die <strong>Beweislastumkehr</strong> – der Händler müsste beweisen, dass der Mixer bei Übergabe mangelfrei war." },
        { k: "C", text: "Miriam muss zuerst die freiwillige Herstellergarantie nutzen, bevor sie Gewährleistung verlangen darf." }],
      loesung: "B",
      fb: { A: "Im Verbrauchergeschäft (B2C) gilt nach dem VGG eine <strong>12-monatige Beweislastumkehr</strong> ab Übergabe – nach 5 Monaten ist Miriam also voll geschützt!", C: "Umgekehrt: Die freiwillige Herstellergarantie ist nur ein Zusatz – die gesetzliche Gewährleistung gegenüber dem Verkäufer besteht unabhängig davon." },
      fbRichtig: "Volltreffer! Die gesetzliche Gewährleistung richtet sich immer an den <strong>Verkäufer</strong> (2 Jahre bei beweglichen Sachen, 12 Monate Beweislastumkehr im B2C). Der Händler darf sie nicht einfach an den Hersteller abschieben.",
      nachRichtig: () => {}
    }, z, "s3", pruefen);
    $("#a5-s3", w).addEventListener("focusin", () => { if (tabs[1].getAttribute("aria-selected") !== "true") fallZeigen("b2c"); }, { once: false });

    auswahl($("#a5-s4", w), {
      optionen: [{ k: "A", text: "Gesetzliche Gewährleistung" }, { k: "B", text: "Freiwillige Garantie" }],
      loesung: "B",
      fb: { A: "Die gesetzliche Gewährleistung dauert bei beweglichen Sachen 2 Jahre und darf nicht an Bedingungen wie den Originalkarton geknüpft werden." },
      fbRichtig: "Richtig! Freiwillige Garantien können eigene Zeiträume (z. B. 3 Jahre) und Bedingungen festlegen."
    }, z, "s4", pruefen);

    function pruefen() {
      if (["s1", "s2", "s3", "s4"].every(k => z[k] && z[k].geloest)) auftragAbschliessen(5);
    }
    pruefen();
  };

  /* ================= Auftrag 6: Online-Shop-Check ================= */
  werkzeuge[6] = function (w, z) {
    let h = "<h2>Werkzeug: Online-Shop-Check (Checkout- &amp; Rücktritts-Prüfer)</h2>";
    h += '<div class="shop"><div class="shop-kopf"><span>AlpenPack Outdoor GmbH · Kassa</span><span>Privatbestellung</span></div><div class="shop-inhalt">' +
      '<div class="shop-produkt"><svg class="rucksack" viewBox="0 0 72 84" aria-hidden="true"><path d="M22 14 q14 -16 28 0" fill="none" stroke="#4a2f23" stroke-width="4"/><rect x="10" y="14" width="52" height="64" rx="14" fill="#5f7a5a" stroke="#3f5a3b" stroke-width="2"/><rect x="20" y="44" width="32" height="26" rx="6" fill="#7d9c6a" stroke="#3f5a3b" stroke-width="2"/><rect x="30" y="24" width="12" height="8" rx="2" fill="#b08a3e"/></svg>' +
      '<div><p><strong>Freizeit-Rucksack „Alpenweg 28“</strong></p><p>€ 89,90 brutto · Lieferung: Mittwoch, 12.05.2027</p></div></div>' +
      '<div><p class="hinweis-klein">Bestell-Button im Shop:</p><div id="shop-buttons"></div></div>' +
      "</div></div>";
    h += '<div class="angebote" style="margin-top:12px"><div class="dokument"><p class="firma">Fall 1 · privat (B2C)</p><p>Freizeit-Rucksack, € 89,90 brutto, geliefert am <strong>Mittwoch, 12.05.2027</strong>. Leider passt der Rucksack nicht.</p></div>' +
      '<div class="dokument"><p class="firma">Fall 2 · für das Café (B2B)</p><p>200 Papiertüten mit aufgedrucktem Lindenhof-Logo bei der PackWien Handels GmbH, € 170,00 netto + 20 % USt = <strong>€ 204,00 brutto</strong>. Die Farbe hätte Miriam doch lieber anders.</p></div></div>';

    h += schrittHtml(1, "Checkout-Prüfer – Button-Lösung", "<p>Schau dir den Bestell-Button im Online-Shop an. Welche Beschriftung erfüllt die österreichische <strong>Button-Lösung (§ 8 Abs. 2 FAGG)</strong>? Wähle den passenden Button oben im Shop oder hier.</p>", "a6-s1");
    h += schrittHtml(2, "Rücktritts-Rechner – B2C Rucksack", "<p>Der privat bestellte Rucksack (€ 89,90) kommt am <strong>Mittwoch, 12.05.2027</strong> an. Bis zu welchem Datum kann Miriam spätestens ohne Angabe von Gründen vom Online-Kauf zurücktreten?</p>", "a6-s2");
    h += schrittHtml(3, "B2B-Check – 200 bedruckte Papiertüten", "<p>Kann Miriam die <strong>200 Papiertüten mit Lindenhof-Logo</strong> (€ 204,00 brutto) nach dem FAGG innerhalb von 14 Tagen ohne Begründung zurückschicken?</p>", "a6-s3");
    h += schrittHtml(4, "Ausnahmen-Schnellcheck für B2C-Onlinekäufe", '<p>Bei welchen dieser 3 privaten Online-Bestellungen gilt das <strong>14-tägige Rücktrittsrecht</strong>?</p><div class="karten3" id="schnell"></div><div class="weiter-reihe"><button type="button" class="knopf knopf-primaer" id="schnell-pruefen">Schnellcheck prüfen</button>' + (fortschritt.beamer ? '<button type="button" class="knopf knopf-messing" id="schnell-aufloesen">Lösung &amp; Begründung einblenden</button>' : "") + "</div>", "a6-s4");
    w.innerHTML = h;

    const s1 = $("#a6-s1", w);
    const BUTTONS = [["A", "„Weiter“"], ["B", "„Anmeldung abschließen“"], ["C", "„Zahlungspflichtig bestellen“"]];
    const shopBox = $("#shop-buttons", w);
    BUTTONS.forEach(([k, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "knopf shop-button";
      b.dataset.shop = k;
      b.textContent = strip(t).replace(/[„“]/g, "");
      shopBox.appendChild(b);
    });
    auswahl(s1, {
      optionen: BUTTONS.map(([k, t]) => ({ k, text: t })),
      loesung: "C",
      fb: { "*": "Hier wird nicht eindeutig klar, dass man mit diesem Klick eine Zahlungspflicht eingeht. Nach § 8 Abs. 2 FAGG wäre ein solcher Vertrag für Verbraucherinnen und Verbraucher nicht verbindlich!" },
      fbRichtig: "Genau! Nur eine unmissverständliche Formulierung wie ‚zahlungspflichtig bestellen‘ macht die Zahlungspflicht auf den ersten Blick klar."
    }, z, "s1", pruefen);
    $$("[data-shop]", shopBox).forEach(b => b.addEventListener("click", () => {
      const ziel = $('.option[data-k="' + b.dataset.shop + '"]', s1);
      if (ziel) ziel.click();
      shopMarkieren();
    }));
    function shopMarkieren() {
      $$("[data-shop]", shopBox).forEach(b => {
        const o = $('.option[data-k="' + b.dataset.shop + '"]', s1);
        b.style.outline = "";
        b.removeAttribute("data-stand");
        if (o && o.classList.contains("richtig")) { b.style.background = "var(--salbei-hell)"; b.style.borderColor = "var(--salbei-dunkel)"; b.textContent = "✓ " + b.textContent.replace(/^✓ /, ""); }
        if (o && o.classList.contains("falsch")) { b.style.background = "var(--beere-hell)"; b.style.borderColor = "var(--beere)"; }
      });
    }
    s1.addEventListener("click", () => setTimeout(shopMarkieren, 0));
    shopMarkieren();

    auswahl($("#a6-s2", w), {
      optionen: [{ k: "A", text: "19.05.2027 (7 Tage)" }, { k: "B", text: "26.05.2027 (14 Kalendertage ab Erhalt)" }, { k: "C", text: "12.06.2027 (1 Monat)" }],
      loesung: "B",
      fb: { A: "Im österreichischen FAGG beträgt die Rücktrittsfrist nicht 7, sondern <strong>14 Kalendertage</strong> ab dem Tag, an dem die Ware übernommen wurde.", C: "Die gesetzliche Frist beträgt 14 Tage, nicht einen Monat (einige Shops bieten freiwillig mehr an, gesetzlich sind es 14 Tage)." },
      fbRichtig: "Exakt! 12.05. + 14 Kalendertage = <strong>Mittwoch, 26.05.2027</strong>. Es genügt, wenn Miriam die Rücktrittserklärung (z. B. per E-Mail oder Muster-Formular) spätestens am 26.05.2027 absendet."
    }, z, "s2", pruefen);

    auswahl($("#a6-s3", w), {
      optionen: [
        { k: "A", text: "Ja, im Internet gilt immer das 14-tägige Rücktrittsrecht für alle Bestellungen." },
        { k: "B", text: "Nein – und zwar aus <strong>zwei</strong> Gründen: Es ist ein <strong>B2B-Geschäft</strong> (kein FAGG-Schutz) <strong>und</strong> die Tüten sind individuell nach Kundenspezifikation bedruckt." },
        { k: "C", text: "Ja, aber nur, wenn sie die Versandkosten selbst trägt." }],
      loesung: "B",
      fb: { "*": "Achtung, häufiger Irrtum! Das FAGG schützt nur <strong>Verbraucherinnen und Verbraucher (B2C)</strong>, nicht Unternehmen (B2B). Und selbst für Privatpersonen sind individuell bedruckte Waren vom Rücktrittsrecht ausgenommen." },
      fbRichtig: "Perfekt erkannt! Doppelter Ausschluss: Unternehmergeschäft (B2B) + Sonderanfertigung nach Kundenspezifikation (§ 18 Abs. 1 Z 3 FAGG). Hier hilft nur Kulanz des Lieferanten."
    }, z, "s3", pruefen);

    // Schnellcheck
    const s4 = $("#a6-s4", w);
    const KARTEN = [
      [1, "Korb mit frischen Bio-Erdbeeren", "nein", "Kein Rücktrittsrecht (schnell verderbliche Ware, § 18 Abs. 1 Z 4 FAGG)"],
      [2, "Versiegelte In-Ear-Kopfhörer, Schutzsiegel bereits geöffnet", "nein", "Kein Rücktrittsrecht (entsiegelter Hygieneartikel, § 18 Abs. 1 Z 5 FAGG)"],
      [3, "Standard-Porzellan-Kaffeetasse aus dem Online-Katalog", "ja", "14 Tage Rücktrittsrecht gilt!"]
    ];
    const schnell = z.schnell || {};
    const box = $("#schnell", s4);
    KARTEN.forEach(([n, txt]) => {
      const d = document.createElement("div");
      d.className = "schnellkarte";
      d.dataset.karte = String(n);
      d.innerHTML = "<p>Karte " + n + ": " + txt + '</p><div class="wahl" role="group" aria-label="Karte ' + n + '">' +
        '<button type="button" class="knopf" data-w="ja" aria-pressed="false">14 Tage Rücktrittsrecht gilt</button>' +
        '<button type="button" class="knopf" data-w="nein" aria-pressed="false">Kein Rücktrittsrecht</button></div><p class="k-marke"></p>';
      box.appendChild(d);
    });
    function schnellZeichnen(bewertet) {
      KARTEN.forEach(([n, txt, soll, erkl]) => {
        const d = $('.schnellkarte[data-karte="' + n + '"]', box);
        $$("button", d).forEach(b => {
          const an = schnell[n] === b.dataset.w;
          b.setAttribute("aria-pressed", String(an));
          if (z.s4 && z.s4.geloest) b.disabled = true;
        });
        d.classList.remove("richtig", "falsch");
        const m = $(".k-marke", d);
        m.textContent = "";
        if (bewertet || (z.s4 && z.s4.geloest)) {
          const ok = schnell[n] === soll;
          d.classList.add(ok ? "richtig" : "falsch");
          m.innerHTML = (ok ? "✓ " : "✗ ") + (z.s4 && z.s4.geloest || ok ? erkl : "Noch einmal überlegen.");
        }
      });
    }
    $$("button[data-w]", box).forEach(b => b.addEventListener("click", () => {
      if (z.s4 && z.s4.geloest) return;
      const n = b.closest(".schnellkarte").dataset.karte;
      schnell[n] = b.dataset.w;
      z.schnell = schnell;
      schnellZeichnen(false);
    }));
    function schnellPruefen(aufloesen) {
      if (aufloesen) KARTEN.forEach(([n, t, soll]) => { schnell[n] = soll; });
      z.schnell = schnell;
      const ok = KARTEN.every(([n, t, soll]) => schnell[n] === soll);
      if (ok) {
        z.s4 = { geloest: true };
        schnellZeichnen(true);
        feedback(s4, "gut", "<p>Super unterschieden! Standardwaren darfst du im B2C-Onlinehandel 14 Tage lang zurückgeben – bei verderblichen Waren, entsiegelten Hygieneartikeln und Sonderanfertigungen greifen die gesetzlichen Ausnahmen.</p>");
        schrittGeloest(s4);
        ansage("Super unterschieden!");
        pruefen();
      } else {
        schnellZeichnen(true);
        const fehlt = KARTEN.some(([n]) => !schnell[n]);
        feedback(s4, "schlecht", "<p>" + (fehlt ? "Beantworte bitte alle 3 Karten. " : "") + "Überlege bei jeder Ware: Ist sie verderblich, entsiegelt oder eine Standardware aus dem Katalog?</p>");
        ansage("Noch nicht alle Karten richtig.");
      }
    }
    $("#schnell-pruefen", s4).addEventListener("click", () => schnellPruefen(false));
    const sla = $("#schnell-aufloesen", s4);
    if (sla) sla.addEventListener("click", () => schnellPruefen(true));
    if (z.s4 && z.s4.geloest) {
      KARTEN.forEach(([n, t, soll]) => { schnell[n] = soll; });
      schnellZeichnen(true);
      feedback(s4, "gut", "<p>Super unterschieden! Standardwaren darfst du im B2C-Onlinehandel 14 Tage lang zurückgeben – bei verderblichen Waren, entsiegelten Hygieneartikeln und Sonderanfertigungen greifen die gesetzlichen Ausnahmen.</p>");
      schrittGeloest(s4);
    } else schnellZeichnen(false);

    function pruefen() {
      if (["s1", "s2", "s3", "s4"].every(k => z[k] && z[k].geloest)) auftragAbschliessen(6);
    }
    pruefen();
  };

  /* ================= Rahmen ================= */
  function glossarZeichnen(filter) {
    const dl = $("#glossar-liste");
    const f = (filter || "").toLowerCase().trim();
    dl.innerHTML = "";
    let n = 0;
    D.glossar.forEach(([t, d]) => {
      if (f && !(t.toLowerCase().includes(f) || d.toLowerCase().includes(f))) return;
      n++;
      const dt = document.createElement("dt"); dt.textContent = t;
      const dd = document.createElement("dd"); dd.textContent = d;
      dl.appendChild(dt); dl.appendChild(dd);
    });
    if (!n) dl.innerHTML = "<dd>Kein Begriff gefunden.</dd>";
  }
  function dialogOeffnen(d) { if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); }

  function szeneKlappen(offen) {
    const klapp = $("#btn-szene-klapp");
    klapp.setAttribute("aria-expanded", String(offen));
    $("#szene-inhalt").hidden = !offen;
    klapp.textContent = offen ? "Café ausblenden" : "Café anzeigen";
    document.body.classList.toggle("cafe-offen", offen);
  }

  function beamerSetzen(an) {
    fortschritt.beamer = an;
    speichern();
    document.body.classList.toggle("beamer", an);
    const b = $("#btn-beamer");
    b.setAttribute("aria-pressed", String(an));
    b.textContent = an ? "Übung" : "Beamer";
    szeneKlappen(!an);
  }

  function init() {
    const mi = $("#marke-icon"); if (mi && SZ.ICONS && SZ.ICONS.logo) mi.innerHTML = SZ.ICONS.logo;
    $("#szene-bild").innerHTML = SZ.svg();
    szeneZeichnen();
    beamerSetzen(fortschritt.beamer);
    uebersicht();

    $("#btn-start").addEventListener("click", () => { uebersicht(); fokusSetzen("#start-titel"); });
    $("#btn-beamer").addEventListener("click", () => {
      beamerSetzen(!fortschritt.beamer);
      ansage(fortschritt.beamer ? "Beamer-Modus eingeschaltet." : "Übungsmodus eingeschaltet.");
      if (aktuell) auftragOeffnen(aktuell, false); else uebersicht();
    });
    $("#btn-reset").addEventListener("click", () => dialogOeffnen($("#dlg-reset")));
    $("#reset-nein").addEventListener("click", () => $("#dlg-reset").close());
    $("#reset-ja").addEventListener("click", () => {
      fortschritt.erledigt = [];
      speichern();
      sitzung = {};
      neuZugang = 0;
      const badge = $("#szene-neu");
      if (badge) { badge.hidden = true; badge.classList.remove("sichtbar"); }
      szeneZeichnen();
      $("#dlg-reset").close();
      uebersicht();
      ansage("Fortschritt zurückgesetzt. Das Café ist wieder leer.");
    });

    $("#btn-glossar").addEventListener("click", () => { $("#glossar-suche").value = ""; glossarZeichnen(""); dialogOeffnen($("#dlg-glossar")); });
    $("#glossar-suche").addEventListener("input", e => glossarZeichnen(e.target.value));
    $("#glossar-suche").addEventListener("keydown", e => {
      if (e.key === "Escape") {
        e.preventDefault();
        $("#dlg-glossar").close();
      }
    });
    const bd = $("#btn-datenschutz"); if (bd) bd.addEventListener("click", () => dialogOeffnen($("#dlg-datenschutz")));
    $$("[data-schliessen]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));

    document.addEventListener("click", e => {
      const b = e.target.closest(".begriff");
      if (!b) return;
      const eintrag = D.glossar.find(([t]) => t === b.dataset.begriff);
      if (!eintrag) return;
      $("#begriff-titel").textContent = eintrag[0];
      $("#begriff-text").textContent = eintrag[1];
      dialogOeffnen($("#dlg-begriff"));
    });

    const klapp = $("#btn-szene-klapp");
    klapp.addEventListener("click", () => {
      szeneKlappen(klapp.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", e => {
      if (!aktuell || e.altKey || e.ctrlKey || e.metaKey) return;
      if ($("dialog[open]")) return;
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "PageDown") { e.preventDefault(); beamerGehen(1); }
      if (e.key === "PageUp") { e.preventDefault(); beamerGehen(-1); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
