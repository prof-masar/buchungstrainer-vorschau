/* Einheitliche Lehrerwerkzeuge für projizierte Beamer-Ansichten (bt-beamer-vorteil-2026-12-30).
   Rein lokal im Browser, keine Server-Aufrufe, keine personenbezogenen Daten, kein Tracking. */
(function () {
  "use strict";

  const MARK_SEL = [
    ".bl .pos tr", ".bl .sum tr", ".bl .zb", ".bl .empf", ".bl .absender", ".bl .meta tr",
    ".bl.bon tr", ".bl.ka tr", ".bl h4",
    "#buchung .brow", "#buchung .lz",
    ".bm-fall-gross", ".bm-fallmini", "#aufgabe .bm-angabe",
    "#lkloesung .lz", "#lkstat .lk-live-angabe",
    "#dp-bm-backdrop .dp-bm-bs-tbl tbody tr",
    "#dp-bm-backdrop .dp-bm-stage .dp-bm-frage"
  ].join(",");

  const BUCHSTABEN = ["A", "B", "C", "D", "E", "F"];

  const ST = {
    mark: false,
    aufgId: "", aufgStep: 0,
    statKey: "", statStep: null,
    duellKey: "", duellVoteAn: false, duellStimmen: [],
    dpKey: "", dpStep: null, dpVoteAn: false, dpStimmen: []
  };

  function setMark(an) {
    ST.mark = !!an;
    document.body.classList.toggle("bv-mark-an", ST.mark);
    if (!ST.mark) document.querySelectorAll(".bv-spot").forEach(el => el.classList.remove("bv-spot"));
    document.querySelectorAll("[data-bv-mark]").forEach(b => {
      b.classList.toggle("bv-aktiv", ST.mark);
      b.setAttribute("aria-pressed", ST.mark ? "true" : "false");
      b.textContent = ST.mark ? "Markieren beenden" : "Markieren";
    });
  }

  document.addEventListener("click", function (ev) {
    if (!ST.mark) return;
    if (ev.target.closest("button, a, input, select, textarea, label, summary")) return;
    const ziel = ev.target.closest(MARK_SEL);
    if (!ziel) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    ziel.classList.toggle("bv-spot");
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && ST.mark) setMark(false);
  });

  function markKnopf(cls, id) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = (cls || "bv-btn bv-mark") + (ST.mark ? " bv-aktiv" : "");
    if (id) b.id = id;
    b.setAttribute("data-bv-mark", "1");
    b.setAttribute("aria-pressed", ST.mark ? "true" : "false");
    b.title = "Belegstellen oder Buchungszeilen antippen, um sie hervorzuheben";
    b.textContent = ST.mark ? "Markieren beenden" : "Markieren";
    b.onclick = () => setMark(!ST.mark);
    return b;
  }

  function knopf(cls, id, text, fn) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    if (id) b.id = id;
    b.textContent = text;
    b.onclick = fn;
    return b;
  }

  /* =====================================================================
     Abstimmung: je Antwort ein Zahlenfeld für die gezählten Handzeichen
     ===================================================================== */
  function zahl(v) {
    const n = parseInt(String(v == null ? "" : v).replace(/\D/g, ""), 10);
    return Number.isFinite(n) ? Math.max(0, Math.min(999, n)) : 0;
  }

  function stimmenSummeHtml(id, stimmen, leeren) {
    const total = stimmen.reduce((a, b) => a + b, 0);
    const sum = document.createElement("div");
    sum.className = "bv-vote-summe";
    sum.id = id;
    const t = document.createElement("span");
    t.innerHTML = "Handzeichen eintragen: <strong class=\"bv-vote-total\">" + total + (total === 1 ? " Stimme" : " Stimmen") + "</strong>";
    sum.appendChild(t);
    if (total > 0) sum.appendChild(knopf("bv-btn", "", "Zahlen löschen", leeren));
    return sum;
  }

  function stimmenFeld(idx, stimmen, name, aktualisieren, felder) {
    const box = document.createElement("div");
    box.className = "bv-vote-box";
    const inp = document.createElement("input");
    inp.type = "text";
    inp.inputMode = "numeric";
    inp.pattern = "[0-9]*";
    inp.maxLength = 3;
    inp.className = "bv-vote-in";
    inp.value = stimmen[idx] ? String(stimmen[idx]) : "";
    inp.placeholder = "0";
    inp.setAttribute("aria-label", "Handzeichen für " + name);
    inp.dataset.bvIdx = String(idx);
    const pctEl = document.createElement("span");
    pctEl.className = "bv-vote-pct";
    inp.addEventListener("input", () => {
      const rein = inp.value.replace(/\D/g, "").slice(0, 3);
      if (rein !== inp.value) inp.value = rein;
      stimmen[idx] = zahl(rein);
      aktualisieren();
    });
    inp.addEventListener("focus", () => inp.select());
    inp.addEventListener("keydown", ev => {
      if (ev.key !== "Enter") return;
      ev.preventDefault();
      const liste = felder();
      const pos = liste.indexOf(inp);
      const next = liste[pos + 1];
      if (next) next.focus(); else inp.blur();
    });
    box.appendChild(inp);
    box.appendChild(pctEl);
    return box;
  }

  function stimmenAnzeige(wurzel, stimmen) {
    const total = stimmen.reduce((a, b) => a + b, 0);
    const t = wurzel.querySelector(".bv-vote-total");
    if (t) t.textContent = total + (total === 1 ? " Stimme" : " Stimmen");
    wurzel.querySelectorAll(".bv-vote-in").forEach(inp => {
      const idx = Number(inp.dataset.bvIdx);
      const n = stimmen[idx] || 0;
      const pct = total > 0 ? Math.round((n / total) * 100) : 0;
      const box = inp.closest(".bv-vote-box");
      const p = box && box.querySelector(".bv-vote-pct");
      if (p) p.textContent = total > 0 ? pct + " %" : "";
      const halter = inp.closest(".bv-vote-wrap, .bv-dp-opt");
      const f = halter && halter.querySelector(".bv-vote-fuell");
      if (f) f.style.width = pct + "%";
    });
    const sum = wurzel.querySelector(".bv-vote-summe");
    if (sum) {
      const hat = !!sum.querySelector("button");
      if ((total > 0) !== hat) {
        if (total > 0) sum.appendChild(knopf("bv-btn", "", "Zahlen löschen", () => {
          stimmen.fill(0);
          wurzel.querySelectorAll(".bv-vote-in").forEach(i => { i.value = ""; });
          stimmenAnzeige(wurzel, stimmen);
        }));
        else sum.querySelector("button").remove();
      }
    }
  }

  /* =====================================================================
     1. Beleg-Übung und Aufgaben ohne Beleg am Beamer (#aufgabe)
     ===================================================================== */
  function geordneteLoesung(a) {
    const L = (a && Array.isArray(a.loesung)) ? a.loesung : [];
    return L.filter(x => x.seite === "Soll").concat(L.filter(x => x.seite === "Haben"));
  }

  function naechsterBuchungsSchritt() {
    if (typeof S !== "object" || !S || !S.cur || !S.cur.a || S.cur.geprueft) return;
    const c = S.cur;
    const liste = geordneteLoesung(c.a);
    if (!liste.length) return;
    const id = String(c.a.id || "") + ":" + String(S.idx || 0);
    if (ST.aufgId !== id) { ST.aufgId = id; ST.aufgStep = 0; }
    ST.aufgStep = Math.min(liste.length, ST.aufgStep + 1);
    const teil = liste.slice(0, ST.aufgStep);
    const soll = teil.filter(l => l.seite === "Soll").map(l => ({ konto: l.konto, betrag: l.betrag }));
    const hab = teil.filter(l => l.seite === "Haben").map(l => ({ konto: l.konto, betrag: l.betrag }));
    c.rows = {
      Soll: soll.length ? soll : [{ konto: null, betrag: null }],
      Haben: hab.length ? hab : [{ konto: null, betrag: null }]
    };
    c.pick = null;
    if (ST.aufgStep >= liste.length && typeof bmLoesungZeigen === "function") { bmLoesungZeigen(); return; }
    if (typeof drawAufgabe === "function") drawAufgabe();
    requestAnimationFrame(() => {
      const neu = teil[teil.length - 1];
      if (!neu) return;
      const seiteRows = document.querySelectorAll('#buchung .side[data-side="' + neu.seite + '"] .brow');
      const idx = (neu.seite === "Soll" ? soll.length : hab.length) - 1;
      const el = seiteRows[idx];
      if (el) el.classList.add("bv-neu-zeile");
    });
  }

  function verbessereBelegUebung() {
    const aufg = document.getElementById("aufgabe");
    if (!aufg || !aufg.classList.contains("bm")) return;
    const id = (aufg.getAttribute("data-id") || "") + ":" + (typeof S === "object" && S ? S.idx : "");
    if (ST.aufgId !== id) { ST.aufgId = id; ST.aufgStep = 0; }
    const acts = aufg.querySelector(".bm-actions");
    if (!acts) return;
    let zeile = aufg.querySelector("#bv-aufg-werkzeuge");
    if (!zeile) {
      zeile = document.createElement("div");
      zeile.className = "bv-werkzeuge";
      zeile.id = "bv-aufg-werkzeuge";
      zeile.setAttribute("role", "group");
      zeile.setAttribute("aria-label", "Werkzeuge für den Beamer");
      const lab = document.createElement("span");
      lab.className = "bv-werkzeuge-lab";
      lab.textContent = "Beamer-Werkzeuge:";
      zeile.appendChild(lab);
      acts.parentNode.insertBefore(zeile, acts);
    }
    const c = (typeof S === "object" && S) ? S.cur : null;
    const loesBtn = aufg.querySelector("#bm-loesung");
    const gesamt = c && c.a ? geordneteLoesung(c.a).length : 0;
    let step = zeile.querySelector("#bv-aufg-step");
    if (loesBtn && c && !c.geprueft && gesamt > 1) {
      const txt = ST.aufgStep > 0
        ? ("Nächste Zeile (" + Math.min(ST.aufgStep + 1, gesamt) + "/" + gesamt + ")")
        : ("Schrittweise (1/" + gesamt + ")");
      if (!step) {
        step = knopf("bv-btn bv-step", "bv-aufg-step", txt, naechsterBuchungsSchritt);
        zeile.appendChild(step);
      } else if (step.textContent !== txt) step.textContent = txt;
    } else if (step) step.remove();
    if (!zeile.querySelector("#bv-aufg-mark")) zeile.appendChild(markKnopf("bv-btn bv-mark", "bv-aufg-mark"));
  }

  /* =====================================================================
     2. Theorie-Duell am Beamer (#lkd-ov)
     ===================================================================== */
  function verbessereTheorieDuell() {
    const ov = document.getElementById("lkd-ov");
    if (!ov) return;
    const karte = ov.querySelector(".lkd-karte.lkd-duell");
    if (!karte) return;
    const api = window.BT_LKD_API;
    const d = api && api.state ? api.state() : null;
    if (!d || d.fertig) return;
    const q = d.liste && d.liste[d.i % d.liste.length];
    if (!q) return;

    const key = String(d.key) + ":" + String(d.i) + ":" + String(q.id || q.frage || "");
    if (ST.duellKey !== key) { ST.duellKey = key; ST.duellVoteAn = false; ST.duellStimmen = []; }

    const rechts = karte.querySelector(".lkd-seite-rechts");
    if (!rechts || rechts.querySelector("#bv-lkd-leiste")) return;

    const hatAbstimmung = (q.typ === "sc");
    const mitBuchstaben = q.typ === "sc";
    const opts = [...rechts.querySelectorAll(".lkd-opts .lkd-opt")];
    if (hatAbstimmung) {
      if (ST.duellStimmen.length !== opts.length) ST.duellStimmen = opts.map(() => 0);
    }
    if (mitBuchstaben) {
      opts.forEach((btn, idx) => {
        if (!btn.querySelector(".bv-abc")) {
          btn.classList.add("bv-mit-abc");
          const sp = document.createElement("span");
          sp.className = "bv-abc";
          sp.textContent = BUCHSTABEN[idx] || String(idx + 1);
          btn.prepend(sp);
        }
      });
    }
    if (d.geloest && (q.typ === "sc" || q.typ === "rf")) {
      opts.forEach(btn => {
        const istRichtig = q.typ === "rf"
          ? String(btn.dataset.rf) === String(!!q.loesung)
          : Number(btn.dataset.sc) === Number(q.loesung);
        if (istRichtig) btn.classList.add("bv-richtig-mark");
      });
    }

    const leiste = document.createElement("div");
    leiste.className = "bv-leiste bv-lkd-leiste";
    leiste.id = "bv-lkd-leiste";

    if (hatAbstimmung && !d.geloest) {
      const vb = knopf("bv-btn bv-gross" + (ST.duellVoteAn ? " bv-aktiv" : ""), "bv-lkd-vote", ST.duellVoteAn ? "Abstimmen beenden" : "Abstimmen", () => {
        ST.duellVoteAn = !ST.duellVoteAn;
        vb.classList.toggle("bv-aktiv", ST.duellVoteAn);
        vb.setAttribute("aria-pressed", ST.duellVoteAn ? "true" : "false");
        vb.textContent = ST.duellVoteAn ? "Abstimmen beenden" : "Abstimmen";
        zeichneDuellAbstimmung(rechts);
        if (ST.duellVoteAn) { const f = rechts.querySelector(".bv-vote-in"); if (f) f.focus(); }
      });
      vb.setAttribute("aria-pressed", ST.duellVoteAn ? "true" : "false");
      leiste.appendChild(vb);
    }
    if (!d.geloest && api && api.loesungZeigen) leiste.appendChild(knopf("bv-btn bv-gross bv-prim", "bv-lkd-loesung", "Lösung zeigen", () => api.loesungZeigen()));
    if (api && api.naechsteFrage) leiste.appendChild(knopf("bv-btn bv-gross", "bv-lkd-naechste", "Nächste Frage →", () => api.naechsteFrage()));

    const stand = rechts.querySelector(".lkd-stand");
    if (stand) stand.insertAdjacentElement("afterend", leiste); else rechts.prepend(leiste);
    if (hatAbstimmung && ST.duellVoteAn) zeichneDuellAbstimmung(rechts);
  }

  function zeichneDuellAbstimmung(rechts) {
    const altSum = rechts.querySelector("#bv-lkd-votesum");
    if (altSum) altSum.remove();
    const box = rechts.querySelector(".lkd-opts");
    if (!box) return;
    box.querySelectorAll(".bv-vote-wrap").forEach(w => {
      const btn = w.querySelector(".lkd-opt");
      if (btn) w.replaceWith(btn);
    });
    if (!ST.duellVoteAn) return;
    const opts = [...box.querySelectorAll(":scope > .lkd-opt")];
    if (ST.duellStimmen.length !== opts.length) ST.duellStimmen = opts.map(() => 0);
    const stimmen = ST.duellStimmen;
    box.insertAdjacentElement("beforebegin", stimmenSummeHtml("bv-lkd-votesum", stimmen, () => {
      stimmen.fill(0); zeichneDuellAbstimmung(rechts);
    }));
    const felder = () => [...rechts.querySelectorAll(".bv-vote-in")];
    opts.forEach((btn, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "bv-vote-wrap";
      const zeile = document.createElement("div");
      zeile.className = "bv-opt-zeile";
      btn.parentNode.insertBefore(wrap, btn);
      zeile.appendChild(btn);
      const name = (BUCHSTABEN[idx] || String(idx + 1));
      zeile.appendChild(stimmenFeld(idx, stimmen, name, () => stimmenAnzeige(rechts, stimmen), felder));
      wrap.appendChild(zeile);
      const balken = document.createElement("div");
      balken.className = "bv-vote-balken";
      balken.innerHTML = '<div class="bv-vote-fuell"></div>';
      wrap.appendChild(balken);
    });
    stimmenAnzeige(rechts, stimmen);
  }

  /* =====================================================================
     3. Live-Stunde „Gemeinsam üben“ – Auswertung (#lkstat)
     ===================================================================== */
  function anwendeLiveSchritte(box) {
    const zeilen = [...box.querySelectorAll(".lz")];
    const erkl = box.querySelector(".lk-erkl");
    const gesamt = zeilen.length + (erkl ? 1 : 0);
    const n = ST.statStep;
    zeilen.forEach((z, idx) => {
      z.classList.toggle("bv-verdeckt", !(n === null || idx < n));
      z.classList.toggle("bv-neu-zeile", n !== null && idx === n - 1);
    });
    if (erkl) erkl.classList.toggle("bv-verdeckt", !(n === null || n > zeilen.length));
    const leiste = box.querySelector("#bv-stat-leiste");
    if (!leiste) return;
    leiste.innerHTML = "";
    if (gesamt > 0) {
      if (n === null || n >= gesamt) {
        leiste.appendChild(knopf("bv-btn", "bv-stat-step", "Schrittweise aufdecken", () => { ST.statStep = 0; anwendeLiveSchritte(box); }));
      } else {
        leiste.appendChild(knopf("bv-btn bv-prim", "bv-stat-step",
          n < zeilen.length ? ("Nächste Zeile (" + (n + 1) + "/" + zeilen.length + ")") : "Erklärung zeigen",
          () => { ST.statStep = Math.min(gesamt, n + 1); anwendeLiveSchritte(box); }));
        leiste.appendChild(knopf("bv-btn", "bv-stat-alle", "Alle zeigen", () => { ST.statStep = null; anwendeLiveSchritte(box); }));
      }
    }
    leiste.appendChild(markKnopf("bv-btn bv-mark", "bv-stat-mark"));
  }

  function liveBelegGross(stat) {
    const links = stat.querySelector(".lk-loes-links");
    const desktop = window.innerWidth > 900;
    stat.querySelectorAll(".lk-loes-beleg .beleg-frame").forEach(fr => {
      const sc = fr.querySelector(".scaler"); if (!sc) return;
      sc.style.transform = "none";
      const inhalt = sc.firstElementChild || sc;
      const w = Math.max(inhalt.offsetWidth, sc.scrollWidth), h = Math.max(inhalt.offsetHeight, sc.scrollHeight);
      const availW = fr.clientWidth;
      if (!w || !availW) return;
      let s = Math.min(3, availW / w);
      if (desktop && links) {
        const ov = document.getElementById("lkov");
        const ls = getComputedStyle(links);
        const unten = (parseFloat(ls.paddingBottom) || 0) + (parseFloat(ls.borderBottomWidth) || 0);
        // Position am Anfang der Auswertung, unabhängig davon, wie weit gescrollt wurde.
        const top = fr.getBoundingClientRect().top + (ov ? ov.scrollTop : 0) + links.scrollTop;
        const grenze = Math.min(window.innerHeight, ov ? ov.getBoundingClientRect().bottom : window.innerHeight);
        const frei = grenze - top - unten - 16;
        if (h && frei > 120) s = Math.min(s, frei / h);
      }
      s = Math.max(0.2, s);
      if (window.kbCap) s = kbCap(sc,w,s,availW);
      sc.style.transformOrigin = "0 0";
      sc.style.marginLeft = "0px";
      if (desktop || (window.kbIstBon && kbIstBon(sc))) {
        sc.style.marginLeft = Math.max(0, Math.floor((availW - w * s) / 2)) + "px";
      }
      sc.style.transform = "scale(" + s + ")";
      fr.style.height = Math.ceil(h * s) + "px";
      fr.dataset.bvGross = String(Math.round(s * 100));
    });
  }

  function verbessereLiveStatistik() {
    const stat = document.getElementById("lkstat");
    if (!stat) return;
    const box = stat.querySelector("#lkloesung");
    if (!box) return;
    if (!box.querySelector("#bv-stat-leiste")) {
      const h3 = box.querySelector("h3");
      if (!h3) return;
      const key = (document.querySelector("#lkov h2") || {}).textContent || "";
      if (ST.statKey !== key) { ST.statKey = key; ST.statStep = null; }
      stat.classList.add("bv-live-stat");
      const kopf = document.createElement("div");
      kopf.className = "bv-stat-kopf";
      const leiste = document.createElement("div");
      leiste.className = "bv-leiste";
      leiste.id = "bv-stat-leiste";
      leiste.style.margin = "0";
      h3.parentNode.insertBefore(kopf, h3);
      kopf.appendChild(h3);
      kopf.appendChild(leiste);
      anwendeLiveSchritte(box);
    }
    if (!stat.dataset.bvGross) {
      stat.dataset.bvGross = "1";
      // Nach der eingebauten Anpassung (doppeltes requestAnimationFrame) den Beleg auf die volle Breite bringen.
      setTimeout(() => liveBelegGross(stat), 60);
      setTimeout(() => liveBelegGross(stat), 260);
    }
  }

  let groesseTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(groesseTimer);
    groesseTimer = setTimeout(() => { const s = document.getElementById("lkstat"); if (s) liveBelegGross(s); }, 150);
  });

  /* =====================================================================
     4. Lernzielkontrolle – Aufgabe am Beamer besprechen (#dp-bm-backdrop)
     ===================================================================== */
  function anwendeDpSchritte(bd) {
    const rows = [...bd.querySelectorAll(".dp-bm-bs-tbl tbody tr")];
    const stepBtn = bd.querySelector("#bv-dp-step");
    if (!rows.length) { if (stepBtn) stepBtn.hidden = true; return; }
    const n = ST.dpStep;
    rows.forEach((r, idx) => {
      r.classList.toggle("bv-verdeckt", !(n === null || idx < n));
      r.classList.toggle("bv-neu-zeile", n !== null && idx === n - 1);
    });
    if (stepBtn) {
      if (n !== null && n < rows.length) {
        stepBtn.hidden = false;
        stepBtn.textContent = "Nächste Zeile (" + (n + 1) + "/" + rows.length + ")";
      } else stepBtn.hidden = true;
    }
  }

  function zeichneDpAbstimmung(bd) {
    const list = bd.querySelector(".dp-bm-opt-list");
    if (!list) return;
    const items = [...list.querySelectorAll(":scope > li")];
    if (!items.length) return;
    const istRf = items.length === 2 && items.every(li => /^(Richtig|Falsch)$/i.test((li.dataset.bvText || li.textContent).trim()));
    if (ST.dpStimmen.length !== items.length) ST.dpStimmen = items.map(() => 0);
    const stimmen = ST.dpStimmen;
    const altSum = bd.querySelector("#bv-dp-votesum");
    if (altSum) altSum.remove();
    if (ST.dpVoteAn) list.insertAdjacentElement("beforebegin", stimmenSummeHtml("bv-dp-votesum", stimmen, () => {
      stimmen.fill(0); zeichneDpAbstimmung(bd);
    }));
    const felder = () => [...bd.querySelectorAll(".bv-vote-in")];
    items.forEach((li, idx) => {
      if (!li.dataset.bvText) li.dataset.bvText = li.textContent.trim();
      const origTxt = li.dataset.bvText.replace(/^[A-F]\)\s*/, "");
      li.classList.add("bv-dp-opt");
      li.innerHTML = "";
      const kopf = document.createElement("div");
      kopf.className = "bv-dp-opt-kopf";
      const txt = document.createElement("div");
      txt.className = "bv-dp-opt-txt";
      if (!istRf) {
        const badge = document.createElement("span");
        badge.className = "bv-abc";
        badge.textContent = BUCHSTABEN[idx] || String(idx + 1);
        txt.appendChild(badge);
      }
      const sp = document.createElement("span");
      sp.textContent = origTxt;
      txt.appendChild(sp);
      kopf.appendChild(txt);
      if (ST.dpVoteAn) kopf.appendChild(stimmenFeld(idx, stimmen, istRf ? origTxt : (BUCHSTABEN[idx] || String(idx + 1)), () => stimmenAnzeige(bd, stimmen), felder));
      li.appendChild(kopf);
      if (ST.dpVoteAn) {
        const balken = document.createElement("div");
        balken.className = "bv-vote-balken";
        balken.innerHTML = '<div class="bv-vote-fuell"></div>';
        li.appendChild(balken);
      }
    });
    if (ST.dpVoteAn) stimmenAnzeige(bd, stimmen);
  }

  function verbessereDpBeamer() {
    const bd = document.getElementById("dp-bm-backdrop");
    if (!bd) return;
    const sol = bd.querySelector("#dp-bm-sol");
    const seite = bd.querySelector(".dp-bm-seite");
    if (!sol || !seite || bd.querySelector("#bv-dp-werkzeuge")) return;

    const h2 = bd.querySelector(".dp-bm-head h2");
    const key = h2 ? h2.textContent : "";
    if (ST.dpKey !== key) { ST.dpKey = key; ST.dpStep = null; ST.dpVoteAn = false; ST.dpStimmen = []; }

    const istTheorie = !!bd.querySelector(".dp-bm-opt-list");
    const hatBeleg = !!bd.querySelector(".dp-bm-belege");
    const loesOffen = sol.getAttribute("aria-expanded") === "true";
    bd.classList.toggle("bv-theorie", istTheorie);
    bd.classList.toggle("bv-ohne-beleg", !istTheorie && !hatBeleg);

    const werk = document.createElement("div");
    werk.className = "bv-werkzeuge bv-dp-werkzeuge";
    werk.id = "bv-dp-werkzeuge";
    werk.setAttribute("role", "group");
    werk.setAttribute("aria-label", "Werkzeuge für den Beamer");

    if (istTheorie) {
      zeichneDpAbstimmung(bd);
      const vb = knopf("bv-btn" + (ST.dpVoteAn ? " bv-aktiv" : ""), "bv-dp-vote", ST.dpVoteAn ? "Abstimmen beenden" : "Abstimmen", () => {
        ST.dpVoteAn = !ST.dpVoteAn;
        vb.classList.toggle("bv-aktiv", ST.dpVoteAn);
        vb.setAttribute("aria-pressed", ST.dpVoteAn ? "true" : "false");
        vb.textContent = ST.dpVoteAn ? "Abstimmen beenden" : "Abstimmen";
        zeichneDpAbstimmung(bd);
        if (ST.dpVoteAn) { const f = bd.querySelector(".bv-vote-in"); if (f) f.focus(); }
      });
      vb.setAttribute("aria-pressed", ST.dpVoteAn ? "true" : "false");
      werk.appendChild(vb);
    } else {
      const sb = knopf("bv-btn", "bv-dp-step", "Schrittweise", () => {
        const offen = sol.getAttribute("aria-expanded") === "true";
        if (!offen) { ST.dpStep = 1; sol.click(); }
        else {
          const rows = bd.querySelectorAll(".dp-bm-bs-tbl tbody tr");
          ST.dpStep = ST.dpStep === null ? 1 : Math.min(rows.length, ST.dpStep + 1);
          anwendeDpSchritte(bd);
        }
      });
      werk.appendChild(sb);
      sol.addEventListener("click", () => {
        if (sol.getAttribute("aria-expanded") === "true") ST.dpStep = null;
      }, true);
      if (loesOffen) setTimeout(() => anwendeDpSchritte(bd), 0);
      werk.appendChild(markKnopf("bv-btn bv-mark", "bv-dp-mark"));
    }
    seite.insertBefore(werk, seite.firstChild);
    if (!istTheorie && loesOffen) anwendeDpSchritte(bd);
  }

  /* =====================================================================
     Beobachter: hält alle Ansichten nach jedem Neuzeichnen aktuell
     ===================================================================== */
  let geplant = false;
  function pruefen() {
    geplant = false;
    try { verbessereBelegUebung(); } catch (e) { console.warn("bv aufgabe", e); }
    try { verbessereTheorieDuell(); } catch (e) { console.warn("bv duell", e); }
    try { verbessereLiveStatistik(); } catch (e) { console.warn("bv live", e); }
    try { verbessereDpBeamer(); } catch (e) { console.warn("bv lzk", e); }
  }
  function planen() {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(pruefen);
  }
  function start() {
    planen();
    new MutationObserver(planen).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  window.BT_BEAMER_VORTEIL = { setMark, pruefen, liveBelegGross };
})();
