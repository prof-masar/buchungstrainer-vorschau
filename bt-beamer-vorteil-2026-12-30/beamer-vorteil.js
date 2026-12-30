/* Einheitliche Lehrerwerkzeuge für projizierte Beamer-Ansichten (bt-beamer-vorteil-2026-12-30).
   Rein lokal im Browser, keine Server-Aufrufe, keine personenbezogenen Daten, kein Tracking. */
(function () {
  "use strict";

  const MARK_SEL = [
    ".bl .pos tr",
    ".bl .sum tr",
    ".bl .zb",
    ".bl .empf",
    ".bl .absender",
    ".bl .meta tr",
    ".bl.bon tr",
    ".bl.ka tr",
    ".bl h4",
    "#buchung .brow",
    "#lkloesung .lz",
    "#dp-bm-backdrop .dp-bm-bs-tbl tbody tr"
  ].join(",");

  const BUCHSTABEN = ["A", "B", "C", "D", "E", "F"];

  const ST = {
    mark: false,
    // Beleg-Übung (#aufgabe)
    aufgId: "",
    aufgStep: 0,
    // Live-Auswertung (#lkstat)
    statKey: "",
    statStep: null, // null = alle sichtbar, 0..N = schrittweise
    // Theorie-Duell (#lkd-ov)
    duellKey: "",
    duellVoteAn: false,
    duellStimmen: [],
    // LZK-Beamer (#dp-bm-backdrop)
    dpKey: "",
    dpStep: null,
    dpVoteAn: false,
    dpStimmen: []
  };

  function setMark(an) {
    ST.mark = !!an;
    document.body.classList.toggle("bv-mark-an", ST.mark);
    if (!ST.mark) {
      document.querySelectorAll(".bv-spot").forEach(el => el.classList.remove("bv-spot"));
    }
    document.querySelectorAll("[data-bv-mark]").forEach(b => {
      b.classList.toggle("bv-aktiv", ST.mark);
      b.setAttribute("aria-pressed", ST.mark ? "true" : "false");
      b.textContent = ST.mark ? "Markieren: an" : "Markieren";
    });
  }

  document.addEventListener("click", function (ev) {
    if (!ST.mark) return;
    if (ev.target.closest("[data-bv-mark], .bv-btn, .bv-vote-btn, .dp-bm-btn, .lk-b, .lkd-x, .lkd-pruef, .bm-nav, button#bm-loesung, button#pruefen, button#weiter, button[data-tipp]")) return;
    const ziel = ev.target.closest(MARK_SEL);
    if (!ziel) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    ziel.classList.toggle("bv-spot");
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && ST.mark) {
      setMark(false);
    }
  });

  function markKnopf(cls, id) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = (cls || "bv-btn bv-mark") + (ST.mark ? " bv-aktiv" : "");
    if (id) b.id = id;
    b.setAttribute("data-bv-mark", "1");
    b.setAttribute("aria-pressed", ST.mark ? "true" : "false");
    b.title = "Belegstellen oder Buchungszeilen antippen, um sie hervorzuheben";
    b.textContent = ST.mark ? "Markieren: an" : "Markieren";
    b.onclick = () => setMark(!ST.mark);
    return b;
  }

  /* =====================================================================
     1. Beleg-Übung am Beamer (#aufgabe)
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
    if (ST.aufgStep >= liste.length) {
      if (typeof bmLoesungZeigen === "function") {
        bmLoesungZeigen();
        return;
      }
    }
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
    if (acts && !acts.querySelector("#bv-aufg-mark")) {
      const mk = markKnopf("btn bv-btn bv-mark", "bv-aufg-mark");
      acts.insertBefore(mk, acts.firstChild);
    }

    const loesBtn = aufg.querySelector("#bm-loesung");
    if (loesBtn && !aufg.querySelector("#bv-aufg-step") && typeof S === "object" && S && S.cur && S.cur.a && !S.cur.geprueft) {
      const gesamt = geordneteLoesung(S.cur.a).length;
      if (gesamt > 1) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn bv-btn";
        b.id = "bv-aufg-step";
        b.textContent = ST.aufgStep > 0 ? ("Schritt " + Math.min(ST.aufgStep + 1, gesamt) + "/" + gesamt) : ("Schrittweise (1/" + gesamt + ")");
        b.onclick = naechsterBuchungsSchritt;
        loesBtn.parentNode.insertBefore(b, loesBtn);
      }
    }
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
    if (ST.duellKey !== key) {
      ST.duellKey = key;
      ST.duellVoteAn = false;
      ST.duellStimmen = [];
    }

    const rechts = karte.querySelector(".lkd-seite-rechts");
    if (!rechts || rechts.querySelector("#bv-lkd-leiste")) return;

    const hatAbstimmung = (q.typ === "sc" || q.typ === "rf");
    const opts = [...rechts.querySelectorAll(".lkd-opts .lkd-opt")];
    if (hatAbstimmung) {
      if (ST.duellStimmen.length !== opts.length) ST.duellStimmen = opts.map(() => 0);
      opts.forEach((btn, idx) => {
        if (!btn.querySelector(".bv-abc")) {
          btn.classList.add("bv-mit-abc");
          const sp = document.createElement("span");
          sp.className = "bv-abc";
          sp.textContent = BUCHSTABEN[idx] || String(idx + 1);
          btn.prepend(sp);
        }
        if (d.geloest) {
          const istRichtig = q.typ === "rf"
            ? String(btn.dataset.rf) === String(!!q.loesung)
            : Number(btn.dataset.sc) === Number(q.loesung);
          if (istRichtig) btn.classList.add("bv-richtig-mark");
        }
      });
    }

    const leiste = document.createElement("div");
    leiste.className = "bv-leiste";
    leiste.id = "bv-lkd-leiste";

    if (hatAbstimmung && !d.geloest) {
      const vb = document.createElement("button");
      vb.type = "button";
      vb.className = "bv-btn" + (ST.duellVoteAn ? " bv-aktiv" : "");
      vb.id = "bv-lkd-vote";
      vb.setAttribute("aria-pressed", ST.duellVoteAn ? "true" : "false");
      vb.textContent = ST.duellVoteAn ? "Abstimmen: an" : "Abstimmen (A/B/C/D)";
      vb.onclick = () => {
        ST.duellVoteAn = !ST.duellVoteAn;
        zeichneDuellAbstimmung(rechts, opts);
        vb.classList.toggle("bv-aktiv", ST.duellVoteAn);
        vb.setAttribute("aria-pressed", ST.duellVoteAn ? "true" : "false");
        vb.textContent = ST.duellVoteAn ? "Abstimmen: an" : "Abstimmen (A/B/C/D)";
      };
      leiste.appendChild(vb);
    }

    if (!d.geloest && api && api.loesungZeigen) {
      const lb = document.createElement("button");
      lb.type = "button";
      lb.className = "bv-btn bv-prim";
      lb.id = "bv-lkd-loesung";
      lb.textContent = "Lösung zeigen";
      lb.onclick = () => api.loesungZeigen();
      leiste.appendChild(lb);
    }

    if (api && api.naechsteFrage) {
      const nb = document.createElement("button");
      nb.type = "button";
      nb.className = "bv-btn";
      nb.id = "bv-lkd-naechste";
      nb.textContent = "Nächste Frage →";
      nb.onclick = () => api.naechsteFrage();
      leiste.appendChild(nb);
    }

    const stand = rechts.querySelector(".lkd-stand");
    if (stand) stand.insertAdjacentElement("afterend", leiste);
    else rechts.prepend(leiste);

    if (hatAbstimmung && ST.duellVoteAn) {
      zeichneDuellAbstimmung(rechts, opts);
    }
  }

  function zeichneDuellAbstimmung(rechts, opts) {
    const altSum = rechts.querySelector("#bv-lkd-votesum");
    if (altSum) altSum.remove();
    const box = rechts.querySelector(".lkd-opts");
    if (!box) return;
    box.querySelectorAll(".bv-vote-box, .bv-vote-balken").forEach(x => x.remove());
    box.querySelectorAll(".bv-vote-wrap").forEach(w => {
      const btn = w.querySelector(".lkd-opt");
      if (btn) w.replaceWith(btn);
    });
    if (!ST.duellVoteAn) return;

    const total = ST.duellStimmen.reduce((a, b) => a + b, 0);
    const sum = document.createElement("div");
    sum.className = "bv-vote-summe";
    sum.id = "bv-lkd-votesum";
    sum.innerHTML = '<span>Handzeichen-Abstimmung (lokal am Beamer): <strong>' + total + (total === 1 ? " Stimme" : " Stimmen") + "</strong></span>";
    if (total > 0) {
      const rst = document.createElement("button");
      rst.type = "button";
      rst.className = "bv-btn";
      rst.textContent = "Zähler leeren";
      rst.onclick = () => { ST.duellStimmen = opts.map(() => 0); zeichneDuellAbstimmung(rechts, opts); };
      sum.appendChild(rst);
    }
    box.insertAdjacentElement("beforebegin", sum);

    opts.forEach((btn, idx) => {
      const n = ST.duellStimmen[idx] || 0;
      const pct = total > 0 ? Math.round((n / total) * 100) : 0;
      const wrap = document.createElement("div");
      wrap.className = "bv-vote-wrap";
      const zeile = document.createElement("div");
      zeile.className = "bv-opt-zeile";
      btn.parentNode.insertBefore(wrap, btn);
      zeile.appendChild(btn);

      const ctr = document.createElement("div");
      ctr.className = "bv-vote-box";
      if (n > 0) {
        const min = document.createElement("button");
        min.type = "button";
        min.className = "bv-vote-btn";
        min.setAttribute("aria-label", "Eine Stimme weniger für " + (BUCHSTABEN[idx] || idx + 1));
        min.textContent = "−";
        min.onclick = ev => { ev.stopPropagation(); ST.duellStimmen[idx] = Math.max(0, n - 1); zeichneDuellAbstimmung(rechts, opts); };
        ctr.appendChild(min);
      }
      const val = document.createElement("span");
      val.className = "bv-vote-zahl";
      val.textContent = n + (total > 0 ? " (" + pct + "%)" : "");
      ctr.appendChild(val);

      const plus = document.createElement("button");
      plus.type = "button";
      plus.className = "bv-vote-btn";
      plus.setAttribute("aria-label", "Eine Stimme mehr für " + (BUCHSTABEN[idx] || idx + 1));
      plus.textContent = "+";
      plus.onclick = ev => { ev.stopPropagation(); ST.duellStimmen[idx] = n + 1; zeichneDuellAbstimmung(rechts, opts); };
      ctr.appendChild(plus);

      zeile.appendChild(ctr);
      wrap.appendChild(zeile);

      const balken = document.createElement("div");
      balken.className = "bv-vote-balken";
      balken.innerHTML = '<div class="bv-vote-fuell" style="width:' + pct + '%"></div>';
      wrap.appendChild(balken);
    });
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
      const zeigen = n === null || idx < n;
      z.classList.toggle("bv-verdeckt", !zeigen);
      z.classList.toggle("bv-neu-zeile", n !== null && idx === n - 1);
    });
    if (erkl) {
      const zeigen = n === null || n > zeilen.length;
      erkl.classList.toggle("bv-verdeckt", !zeigen);
    }
    const leiste = box.querySelector("#bv-stat-leiste");
    if (!leiste) return;
    leiste.innerHTML = "";

    if (gesamt > 0) {
      if (n === null || n >= gesamt) {
        const startBtn = document.createElement("button");
        startBtn.type = "button";
        startBtn.className = "bv-btn";
        startBtn.id = "bv-stat-step";
        startBtn.textContent = "Schrittweise aufdecken";
        startBtn.onclick = () => { ST.statStep = 0; anwendeLiveSchritte(box); };
        leiste.appendChild(startBtn);
      } else {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "bv-btn bv-prim";
        nextBtn.id = "bv-stat-step";
        nextBtn.textContent = n < zeilen.length
          ? ("Nächste Zeile (" + (n + 1) + "/" + zeilen.length + ")")
          : "Erklärung zeigen";
        nextBtn.onclick = () => { ST.statStep = Math.min(gesamt, n + 1); anwendeLiveSchritte(box); };
        leiste.appendChild(nextBtn);

        const alleBtn = document.createElement("button");
        alleBtn.type = "button";
        alleBtn.className = "bv-btn";
        alleBtn.id = "bv-stat-alle";
        alleBtn.textContent = "Alle zeigen";
        alleBtn.onclick = () => { ST.statStep = null; anwendeLiveSchritte(box); };
        leiste.appendChild(alleBtn);
      }
    }
    leiste.appendChild(markKnopf("bv-btn bv-mark", "bv-stat-mark"));
  }

  function verbessereLiveStatistik() {
    const stat = document.getElementById("lkstat");
    if (!stat) return;
    const box = stat.querySelector("#lkloesung");
    if (!box || box.querySelector("#bv-stat-leiste")) return;
    const h3 = box.querySelector("h3");
    if (!h3) return;
    const key = (document.querySelector("#lkov h2") || {}).textContent || "";
    if (ST.statKey !== key) { ST.statKey = key; ST.statStep = null; }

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

  /* =====================================================================
     4. Lernzielkontrolle – Aufgabe am Beamer besprechen (#dp-bm-backdrop)
     ===================================================================== */
  function anwendeDpSchritte(bd) {
    const rows = [...bd.querySelectorAll(".dp-bm-bs-tbl tbody tr")];
    const stepBtn = bd.querySelector("#bv-dp-step");
    if (!rows.length) {
      if (stepBtn) stepBtn.textContent = "Schrittweise";
      return;
    }
    const n = ST.dpStep;
    rows.forEach((r, idx) => {
      const zeigen = n === null || idx < n;
      r.classList.toggle("bv-verdeckt", !zeigen);
      r.classList.toggle("bv-neu-zeile", n !== null && idx === n - 1);
    });
    if (stepBtn) {
      if (n !== null && n < rows.length) {
        stepBtn.hidden = false;
        stepBtn.textContent = "Nächste Zeile (" + (n + 1) + "/" + rows.length + ")";
      } else {
        stepBtn.hidden = true;
      }
    }
  }

  function zeichneDpAbstimmung(bd) {
    const list = bd.querySelector(".dp-bm-opt-list");
    if (!list) return;
    const items = [...list.querySelectorAll(":scope > li")];
    if (!items.length) return;
    if (ST.dpStimmen.length !== items.length) ST.dpStimmen = items.map(() => 0);
    const total = ST.dpStimmen.reduce((a, b) => a + b, 0);

    const altSum = bd.querySelector("#bv-dp-votesum");
    if (altSum) altSum.remove();
    if (ST.dpVoteAn) {
      const sum = document.createElement("div");
      sum.className = "bv-vote-summe";
      sum.id = "bv-dp-votesum";
      sum.innerHTML = '<span>Handzeichen-Abstimmung (lokal): <strong>' + total + (total === 1 ? " Stimme" : " Stimmen") + "</strong></span>";
      if (total > 0) {
        const rst = document.createElement("button");
        rst.type = "button";
        rst.className = "bv-btn";
        rst.textContent = "Zähler leeren";
        rst.onclick = () => { ST.dpStimmen = items.map(() => 0); zeichneDpAbstimmung(bd); };
        sum.appendChild(rst);
      }
      list.insertAdjacentElement("beforebegin", sum);
    }

    items.forEach((li, idx) => {
      if (!li.dataset.bvText) li.dataset.bvText = li.textContent.trim();
      const origTxt = li.dataset.bvText.replace(/^[A-F]\)\s*/, "");
      li.classList.add("bv-dp-opt");
      li.innerHTML = "";
      const kopf = document.createElement("div");
      kopf.className = "bv-dp-opt-kopf";
      const txt = document.createElement("div");
      txt.className = "bv-dp-opt-txt";
      const badge = document.createElement("span");
      badge.className = "bv-abc";
      badge.textContent = BUCHSTABEN[idx] || String(idx + 1);
      txt.appendChild(badge);
      const sp = document.createElement("span");
      sp.textContent = origTxt;
      txt.appendChild(sp);
      kopf.appendChild(txt);

      if (ST.dpVoteAn) {
        const n = ST.dpStimmen[idx] || 0;
        const pct = total > 0 ? Math.round((n / total) * 100) : 0;
        const ctr = document.createElement("div");
        ctr.className = "bv-vote-box";
        if (n > 0) {
          const min = document.createElement("button");
          min.type = "button";
          min.className = "bv-vote-btn";
          min.setAttribute("aria-label", "Eine Stimme weniger für " + (BUCHSTABEN[idx] || idx + 1));
          min.textContent = "−";
          min.onclick = () => { ST.dpStimmen[idx] = Math.max(0, n - 1); zeichneDpAbstimmung(bd); };
          ctr.appendChild(min);
        }
        const val = document.createElement("span");
        val.className = "bv-vote-zahl";
        val.textContent = n + (total > 0 ? " (" + pct + "%)" : "");
        ctr.appendChild(val);
        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "bv-vote-btn";
        plus.setAttribute("aria-label", "Eine Stimme mehr für " + (BUCHSTABEN[idx] || idx + 1));
        plus.textContent = "+";
        plus.onclick = () => { ST.dpStimmen[idx] = n + 1; zeichneDpAbstimmung(bd); };
        ctr.appendChild(plus);
        kopf.appendChild(ctr);
        li.appendChild(kopf);

        const balken = document.createElement("div");
        balken.className = "bv-vote-balken";
        balken.innerHTML = '<div class="bv-vote-fuell" style="width:' + pct + '%"></div>';
        li.appendChild(balken);
      } else {
        li.appendChild(kopf);
      }
    });
  }

  function verbessereDpBeamer() {
    const bd = document.getElementById("dp-bm-backdrop");
    if (!bd) return;
    const akt = bd.querySelector(".dp-bm-akt");
    const sol = bd.querySelector("#dp-bm-sol");
    if (!akt || !sol || akt.querySelector("#bv-dp-mark, #bv-dp-vote, #bv-dp-step")) return;

    const h2 = bd.querySelector(".dp-bm-head h2");
    const key = h2 ? h2.textContent : "";
    if (ST.dpKey !== key) {
      ST.dpKey = key;
      ST.dpStep = null;
      ST.dpVoteAn = false;
      ST.dpStimmen = [];
    }

    const istTheorie = !!bd.querySelector(".dp-bm-opt-list");
    const hatBeleg = !!bd.querySelector(".dp-bm-belege");
    const loesOffen = sol.getAttribute("aria-expanded") === "true";

    if (istTheorie) {
      zeichneDpAbstimmung(bd);
      const vb = document.createElement("button");
      vb.type = "button";
      vb.className = "dp-bm-btn" + (ST.dpVoteAn ? " bv-aktiv" : "");
      vb.id = "bv-dp-vote";
      vb.setAttribute("aria-pressed", ST.dpVoteAn ? "true" : "false");
      vb.textContent = ST.dpVoteAn ? "Abstimmen: an" : "Abstimmen";
      vb.onclick = () => {
        ST.dpVoteAn = !ST.dpVoteAn;
        vb.classList.toggle("bv-aktiv", ST.dpVoteAn);
        vb.setAttribute("aria-pressed", ST.dpVoteAn ? "true" : "false");
        vb.textContent = ST.dpVoteAn ? "Abstimmen: an" : "Abstimmen";
        zeichneDpAbstimmung(bd);
      };
      akt.insertBefore(vb, sol);
    } else {
      const sb = document.createElement("button");
      sb.type = "button";
      sb.className = "dp-bm-btn";
      sb.id = "bv-dp-step";
      sb.textContent = "Schrittweise";
      sb.onclick = () => {
        const offen = sol.getAttribute("aria-expanded") === "true";
        if (!offen) {
          ST.dpStep = 1;
          sol.click();
        } else {
          const rows = bd.querySelectorAll(".dp-bm-bs-tbl tbody tr");
          if (ST.dpStep === null) ST.dpStep = 1;
          else ST.dpStep = Math.min(rows.length, ST.dpStep + 1);
          anwendeDpSchritte(bd);
        }
      };
      akt.insertBefore(sb, sol);

      // Wenn Lösung komplett über #dp-bm-sol umgeschaltet wird: bei Ausblenden Reset
      sol.addEventListener("click", () => {
        if (sol.getAttribute("aria-expanded") === "true") {
          ST.dpStep = null;
        }
      }, true);

      if (loesOffen) {
        anwendeDpSchritte(bd);
      }
    }

    if (hatBeleg || !istTheorie) {
      akt.insertBefore(markKnopf("dp-bm-btn", "bv-dp-mark"), sol);
    }
  }

  /* =====================================================================
     Beobachter: hält alle 4 Ansichten nach jedem Neuzeichnen aktuell
     ===================================================================== */
  let geplant = false;
  function pruefen() {
    geplant = false;
    verbessereBelegUebung();
    verbessereTheorieDuell();
    verbessereLiveStatistik();
    verbessereDpBeamer();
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

  window.BT_BEAMER_VORTEIL = {
    setMark,
    pruefen
  };
})();
