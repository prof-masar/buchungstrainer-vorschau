/* BW-Praxis · Chefsessel – Spielsteuerung (100 % lokal, zero dependencies) */
(function () {
  "use strict";

  const STORAGE_KEY = "bw_chefsessel_v2_state";
  const DATA = window.BW_DATA;

  const state = {
    screen: "start",          // "start" | "play" | "summary"
    mode: "basis",            // "basis" | "profi"
    beamer: false,
    branchId: "velobite",
    firmName: "VeloBite",
    cash: DATA.startKpis.cash,
    trust: DATA.startKpis.trust,
    legal: DATA.startKpis.legal,
    caseIndex: 0,
    showdownRound: 0,
    showdownProfit: 0,
    showdownTags: [],
    answered: false,
    pickedKey: null,
    votes: { A: 0, B: 0, C: 0 },
    history: []
  };

  // DOM refs
  const els = {
    btnBasis: document.getElementById("btn-mode-basis"),
    btnProfi: document.getElementById("btn-mode-profi"),
    btnBeamer: document.getElementById("btn-beamer"),
    kpiBar: document.getElementById("kpi-bar"),
    kpiThumb: document.getElementById("kpi-thumb"),
    kpiFirmName: document.getElementById("kpi-firm-name"),
    kpiProgressLabel: document.getElementById("kpi-progress-label"),
    kpiProgressFill: document.getElementById("kpi-progress-fill"),
    kpiCashVal: document.getElementById("kpi-cash-val"),
    kpiTrustVal: document.getElementById("kpi-trust-val"),
    kpiLegalVal: document.getElementById("kpi-legal-val"),
    kpiCashDelta: document.getElementById("kpi-cash-delta"),
    kpiTrustDelta: document.getElementById("kpi-trust-delta"),
    kpiLegalDelta: document.getElementById("kpi-legal-delta"),
    btnBackStart: document.getElementById("btn-back-start"),
    screenStart: document.getElementById("screen-start"),
    screenPlay: document.getElementById("screen-play"),
    screenSummary: document.getElementById("screen-summary"),
    branchGrid: document.getElementById("branch-grid"),
    inputFirmName: document.getElementById("input-firm-name"),
    btnStartWeek: document.getElementById("btn-start-week"),
    beamerBanner: document.getElementById("beamer-banner"),
    caseCard: document.getElementById("case-card")
  };

  function getBranch() {
    return DATA.branches.find((b) => b.id === state.branchId) || DATA.branches[0];
  }

  function getCases() {
    return DATA.buildCases(getBranch(), state.firmName);
  }

  function formatThousands(n) {
    return String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function formatEuro(val) {
    return (val < 0 ? "−€ " : "€ ") + formatThousands(val);
  }

  function formatEuroDelta(val) {
    if (val === 0) return "±€ 0";
    const abs = formatThousands(val);
    return (val > 0 ? "+€ " : "−€ ") + abs;
  }

  function formatTrust(val) {
    return val.toFixed(1).replace(".", ",") + " ★";
  }

  function formatTrustDelta(val) {
    if (val === 0) return "±0,0 ★";
    const s = Math.abs(val).toFixed(1).replace(".", ",");
    return (val > 0 ? "+" : "−") + s + " ★";
  }

  function formatLegalDelta(val) {
    if (val === 0) return "Recht stabil";
    return (val > 0 ? "+" : "−") + Math.abs(val) + " % Recht";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota / private mode
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.branchId) {
        Object.assign(state, parsed);
      }
    } catch (_) {
      // Ignore corrupt storage
    }
  }

  function setMode(mode) {
    state.mode = mode;
    els.btnBasis.classList.toggle("is-active", mode === "basis");
    els.btnBasis.setAttribute("aria-pressed", String(mode === "basis"));
    els.btnProfi.classList.toggle("is-active", mode === "profi");
    els.btnProfi.setAttribute("aria-pressed", String(mode === "profi"));
    saveState();
    if (state.screen === "play") renderCase();
  }

  function setBeamer(on) {
    state.beamer = on;
    document.body.classList.toggle("beamer-mode", on);
    els.btnBeamer.setAttribute("aria-pressed", String(on));
    els.beamerBanner.classList.toggle("is-hidden", !on);
    saveState();
    if (state.screen === "play") renderCase();
  }

  function renderBranches() {
    els.branchGrid.innerHTML = DATA.branches
      .map((b) => {
        const selected = b.id === state.branchId;
        return (
          '<button type="button" class="branch-card' +
          (selected ? " is-selected" : "") +
          '" role="radio" aria-checked="' +
          selected +
          '" data-branch="' +
          b.id +
          '">' +
          '<div class="branch-media">' +
          '<img src="' +
          b.image +
          '" alt="' +
          escapeHtml(b.imageAlt) +
          '" width="640" height="480">' +
          '<span class="branch-check">✓ Gewählt</span>' +
          "</div>" +
          '<div class="branch-body">' +
          '<span class="branch-tag">' +
          escapeHtml(b.tag) +
          "</span>" +
          '<h3 class="branch-name">' +
          escapeHtml(b.defaultName) +
          "</h3>" +
          '<p class="branch-desc">' +
          escapeHtml(b.shortDesc) +
          "</p>" +
          "</div>" +
          "</button>"
        );
      })
      .join("");

    els.branchGrid.querySelectorAll(".branch-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prevBranch = getBranch();
        const nextId = btn.getAttribute("data-branch");
        state.branchId = nextId;
        const nextBranch = getBranch();
        // Update firm name automatically if user hasn't typed a custom one
        const currentVal = els.inputFirmName.value.trim();
        if (!currentVal || currentVal === prevBranch.defaultName) {
          state.firmName = nextBranch.defaultName;
          els.inputFirmName.value = nextBranch.defaultName;
        }
        renderBranches();
        saveState();
      });
    });
  }

  function updateKpiBar(delta) {
    const branch = getBranch();
    const cases = getCases();
    const curCase = cases[state.caseIndex] || cases[0];

    els.kpiThumb.src = branch.image;
    els.kpiFirmName.textContent = state.firmName;

    let stepText = curCase.stepLabel;
    if (curCase.docType === "showdown") {
      stepText = "Fall 5 von 5 · Zug " + (state.showdownRound + 1) + "/3";
    }
    els.kpiProgressLabel.textContent = stepText;

    const doneSteps = state.caseIndex + (state.answered && curCase.docType !== "showdown" ? 1 : 0);
    const pct = Math.min(100, Math.round((doneSteps / cases.length) * 100));
    els.kpiProgressFill.style.width = pct + "%";
    const track = els.kpiProgressFill.parentElement;
    if (track) track.setAttribute("aria-valuenow", String(doneSteps));

    els.kpiCashVal.textContent = formatEuro(state.cash);
    els.kpiTrustVal.textContent = formatTrust(state.trust);
    els.kpiLegalVal.textContent = Math.round(state.legal) + " %";

    if (delta) {
      triggerDelta("cash", delta.cash, formatEuroDelta(delta.cash));
      triggerDelta("trust", delta.trust, formatTrustDelta(delta.trust));
      triggerDelta("legal", delta.legal, delta.legal === 0 ? "" : (delta.legal > 0 ? "+" : "−") + Math.abs(delta.legal) + " %");
    }
  }

  function triggerDelta(kpi, val, text) {
    if (!val || !text) return;
    const pill = document.querySelector('.kpi-pill[data-kpi="' + kpi + '"]');
    const el =
      kpi === "cash" ? els.kpiCashDelta : kpi === "trust" ? els.kpiTrustDelta : els.kpiLegalDelta;
    if (!pill || !el) return;

    pill.classList.remove("is-bump-up", "is-bump-down");
    el.classList.remove("is-show-up", "is-show-down");
    void el.offsetWidth; // reflow for restart

    el.textContent = text;
    if (val > 0) {
      pill.classList.add("is-bump-up");
      el.classList.add("is-show-up");
    } else {
      pill.classList.add("is-bump-down");
      el.classList.add("is-show-down");
    }
    setTimeout(() => {
      pill.classList.remove("is-bump-up", "is-bump-down");
    }, 1400);
  }

  function renderDocumentHtml(curCase) {
    const d = curCase.docData;
    if (curCase.docType === "flyer") {
      return (
        '<div class="doc-box doc-flyer" aria-label="Werbeprospekt">' +
        '<span class="flyer-ribbon">' + escapeHtml(d.ribbon) + " · " + escapeHtml(d.vendor) + "</span>" +
        '<h3 class="flyer-headline">' + escapeHtml(d.item) + "</h3>" +
        '<div class="flyer-price-row">' +
        '<span class="flyer-price">' + escapeHtml(d.price) + "</span>" +
        '<span class="flyer-old">statt ' + escapeHtml(d.oldPrice) + "</span>" +
        "</div>" +
        '<p class="flyer-fineprint">' + escapeHtml(d.fineprint) + "</p>" +
        '<div class="situation-note"><strong>Vor Ort im Markt:</strong> ' + escapeHtml(d.situation) + "</div>" +
        "</div>"
      );
    }

    if (curCase.docType === "offers") {
      return (
        '<div class="doc-box" aria-label="Drei Lieferanten-Angebote">' +
        '<div class="offers-grid">' +
        d.offers
          .map(
            (o) =>
              '<div class="offer-card">' +
              '<div class="offer-head">' +
              '<span class="offer-letter">' + o.key + "</span>" +
              '<span class="offer-supplier">' + escapeHtml(o.supplier) + "</span>" +
              "</div>" +
              '<div class="offer-price">' + escapeHtml(o.price) + "</div>" +
              '<ul class="offer-list">' +
              '<li><span>Bindung</span><span class="offer-tag-' + o.bindingTone + '">' + escapeHtml(o.binding) + "</span></li>" +
              '<li><span>Lieferung</span><span class="offer-tag-' + o.deliveryTone + '">' + escapeHtml(o.delivery) + "</span></li>" +
              '<li><span>Zahlung</span><span>' + escapeHtml(o.payment) + "</span></li>" +
              "</ul>" +
              "</div>"
          )
          .join("") +
        "</div></div>"
      );
    }

    if (curCase.docType === "chat") {
      return (
        '<div class="doc-box doc-chat" aria-label="Kunden-Chat im Onlineshop">' +
        '<div class="chat-topbar">' +
        '<div class="chat-user"><span class="chat-avatar" aria-hidden="true">' + escapeHtml(d.initials) + "</span><span>" + escapeHtml(d.customer) + " · Onlineshop-Chat</span></div>" +
        '<span>' + escapeHtml(d.time) + "</span>" +
        "</div>" +
        '<div class="chat-bubble">' + escapeHtml(d.message) + "</div>" +
        '<div class="chat-meta-chips">' +
        '<span class="meta-chip">Bestellung: ' + escapeHtml(d.product) + "</span>" +
        '<span class="meta-chip">Preis: ' + escapeHtml(d.price) + "</span>" +
        '<span class="meta-chip">' + escapeHtml(d.daysAgo) + "</span>" +
        "</div>" +
        "</div>"
      );
    }

    if (curCase.docType === "delivery") {
      return (
        '<div class="doc-box doc-delivery" aria-label="Lieferschein an der Rampe">' +
        '<div class="delivery-head">' +
        '<div><div class="delivery-title">LIEFERSCHEIN ' + escapeHtml(d.docNo) + "</div>" +
        '<div style="font-size:0.82rem;color:var(--ink-muted)">Lieferant: ' + escapeHtml(d.supplier) + " → Empfänger: " + escapeHtml(d.recipient) + "</div></div>" +
        '<span class="meta-chip">B2B-Lieferung (UGB)</span>' +
        "</div>" +
        '<table class="delivery-table">' +
        "<thead><tr><th>Position</th><th>Menge</th><th>Sichtprüfung Rampe</th></tr></thead>" +
        "<tbody>" +
        "<tr><td>" + escapeHtml(d.item) + "</td><td><strong>" + escapeHtml(d.okQty) + '</strong></td><td><span class="status-ok">✓ Einwandfrei</span></td></tr>' +
        "<tr><td>" + escapeHtml(d.item) + "</td><td><strong>" + escapeHtml(d.dmgQty) + '</strong> (' + escapeHtml(d.dmgValue) + ')</td><td><span class="status-dmg">! ' + escapeHtml(d.dmgNote) + "</span></td></tr>" +
        "</tbody></table>" +
        "</div>"
      );
    }

    if (curCase.docType === "showdown") {
      const round = curCase.rounds[state.showdownRound];
      return (
        '<div class="doc-box doc-showdown" aria-label="Vertragsverhandlung in 3 Zügen">' +
        '<div class="showdown-steps">' +
        curCase.rounds
          .map((r, idx) => {
            const cls =
              idx < state.showdownRound
                ? "is-done"
                : idx === state.showdownRound
                ? "is-current"
                : "";
            const tag = state.showdownTags[idx] ? state.showdownTags[idx] : idx === state.showdownRound ? "Aktuelle Runde" : "Offen";
            return (
              '<div class="step-badge ' + cls + '">' +
              "<span>" + (idx < state.showdownRound ? "✓ " : "") + escapeHtml(r.label) + "</span>" +
              '<span style="font-weight:600;opacity:0.9">' + escapeHtml(tag) + "</span>" +
              "</div>"
            );
          })
          .join("") +
        "</div>" +
        '<div class="showdown-brief"><strong>Martin H. (Event-Organisator):</strong> ' + escapeHtml(round.brief) + "</div>" +
        '<div class="showdown-profit-bar">' +
        "<span>Bisher gesicherter Reingewinn aus diesem Großauftrag:</span>" +
        '<span class="showdown-profit-val">' + formatEuroDelta(state.showdownProfit) + " (max. +€ 1.150)</span>" +
        "</div>" +
        "</div>"
      );
    }

    return "";
  }

  function renderCase() {
    const cases = getCases();
    const curCase = cases[state.caseIndex];
    if (!curCase) {
      showSummary();
      return;
    }

    const active = curCase.docType === "showdown" ? curCase.rounds[state.showdownRound] : curCase;
    const options = active.options;
    const explainTitle = active.explainTitle;
    const explainText = active.explainText;
    const explainExample = active.explainExample;
    const questionText = curCase.docType === "showdown" ? active.label + " – wie entscheidest du?" : curCase.question;
    const openExplain = state.mode === "basis";

    const pickedOpt = state.pickedKey ? options.find((o) => o.key === state.pickedKey) : null;

    let html =
      '<div class="case-header">' +
      '<span class="case-day-pill">' + escapeHtml(curCase.day) + " · Fall " + (state.caseIndex + 1) + " von " + cases.length + "</span>" +
      '<span class="case-topic-pill">' + escapeHtml(curCase.topic) + "</span>" +
      "</div>" +
      '<h1 class="case-title">' + escapeHtml(curCase.title) + "</h1>" +
      '<p class="case-intro">' + escapeHtml(curCase.intro) + "</p>" +
      renderDocumentHtml(curCase) +
      '<details class="explain-box"' + (openExplain ? " open" : "") + ">" +
      "<summary><span>💡 " + escapeHtml(explainTitle) + '</span><span class="explain-chevron" aria-hidden="true">▼</span></summary>' +
      '<div class="explain-content">' +
      "<p>" + explainText + "</p>" +
      '<div class="explain-example">' + explainExample + "</div>" +
      "</div>" +
      "</details>" +
      '<h2 class="options-heading">' + escapeHtml(questionText) + "</h2>" +
      '<div class="options-list">';

    options.forEach((opt) => {
      let btnCls = "option-btn";
      if (state.answered) {
        if (opt.key === state.pickedKey) {
          btnCls += " is-result-" + opt.quality;
        } else if (opt.quality === "ok") {
          btnCls += " is-result-ok";
        }
      } else if (state.pickedKey === opt.key) {
        btnCls += " is-picked";
      }

      html +=
        '<div class="option-row">' +
        '<button type="button" class="' + btnCls + '" data-opt="' + opt.key + '"' + (state.answered ? " disabled" : "") + ">" +
        '<span class="option-key">' + opt.key + "</span>" +
        '<span class="option-text">' +
        '<span class="option-title">' + escapeHtml(opt.title) + "</span>" +
        '<span class="option-sub">' + escapeHtml(opt.sub) + "</span>" +
        "</span>" +
        "</button>" +
        '<button type="button" class="vote-btn" data-vote="' + opt.key + '"' + (state.answered ? " disabled" : "") + ' title="Stimme für Option ' + opt.key + ' zählen">' +
        '<span class="vote-count">' + (state.votes[opt.key] || 0) + "</span>" +
        '<span class="vote-lbl">+ Stimme</span>' +
        "</button>" +
        "</div>";
    });

    html += "</div>";

    // Beamer mode reveal bar (before answer is locked)
    if (state.beamer && !state.answered) {
      html +=
        '<div class="beamer-actions">' +
        '<span style="font-size:0.86rem;color:var(--ink-muted)">' +
        (state.pickedKey
          ? "Gewählte Klassen-Entscheidung: <strong>Option " + state.pickedKey + "</strong>"
          : "Tipp: Klickt eine Option an oder zählt Stimmen – dann gemeinsam auflösen.") +
        "</span>" +
        '<button type="button" id="btn-beamer-reveal" class="btn-primary"' + (state.pickedKey ? "" : " disabled") + ">Entscheidung auflösen</button>" +
        "</div>";
    }

    // Feedback panel
    if (state.answered && pickedOpt) {
      const badgeText =
        pickedOpt.quality === "ok"
          ? "✓ Starke Unternehmer-Entscheidung"
          : pickedOpt.quality === "warn"
          ? "⚠ Geht noch besser"
          : "✕ Riskante Entscheidung";

      const nextLabel =
        curCase.docType === "showdown" && state.showdownRound < curCase.rounds.length - 1
          ? "Weiter zu Zug " + (state.showdownRound + 2) + " von 3 →"
          : state.caseIndex < cases.length - 1
          ? "Weiter zu " + cases[state.caseIndex + 1].day + " →"
          : "Wochenbericht öffnen →";

      html +=
        '<div class="feedback-panel is-' + pickedOpt.quality + '" role="region" aria-label="Auswertung deiner Entscheidung">' +
        '<div class="feedback-head">' +
        '<span class="feedback-badge">' + badgeText + "</span>" +
        '<div class="feedback-impacts">' +
        '<span class="impact-chip">' + formatEuroDelta(pickedOpt.delta.cash) + "</span>" +
        '<span class="impact-chip">' + formatTrustDelta(pickedOpt.delta.trust) + "</span>" +
        '<span class="impact-chip">' + formatLegalDelta(pickedOpt.delta.legal) + "</span>" +
        "</div>" +
        "</div>" +
        '<p class="feedback-text">' + pickedOpt.feedback + "</p>" +
        (pickedOpt.profiNote ? '<div class="feedback-profi">' + pickedOpt.profiNote + "</div>" : "") +
        '<div class="next-row">' +
        '<button type="button" id="btn-next-step" class="btn-primary">' + nextLabel + "</button>" +
        "</div>" +
        "</div>";
    }

    els.caseCard.innerHTML = html;

    // Bind option clicks
    els.caseCard.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.answered) return;
        const key = btn.getAttribute("data-opt");
        if (state.beamer) {
          state.pickedKey = key;
          saveState();
          renderCase();
        } else {
          commitDecision(key);
        }
      });
    });

    // Bind beamer vote buttons
    els.caseCard.querySelectorAll(".vote-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.answered) return;
        const key = btn.getAttribute("data-vote");
        state.votes[key] = (state.votes[key] || 0) + 1;
        state.pickedKey = key;
        saveState();
        renderCase();
      });
    });

    const revealBtn = document.getElementById("btn-beamer-reveal");
    if (revealBtn) {
      revealBtn.addEventListener("click", () => {
        if (state.pickedKey && !state.answered) {
          commitDecision(state.pickedKey);
        }
      });
    }

    const nextBtn = document.getElementById("btn-next-step");
    if (nextBtn) {
      nextBtn.addEventListener("click", advanceStep);
    }

    updateKpiBar();
  }

  function commitDecision(key) {
    const cases = getCases();
    const curCase = cases[state.caseIndex];
    const active = curCase.docType === "showdown" ? curCase.rounds[state.showdownRound] : curCase;
    const opt = active.options.find((o) => o.key === key);
    if (!opt) return;

    state.pickedKey = key;
    state.answered = true;
    state.cash += opt.delta.cash;
    state.trust = Math.max(1.0, Math.min(5.0, Math.round((state.trust + opt.delta.trust) * 10) / 10));
    state.legal = Math.max(0, Math.min(100, state.legal + opt.delta.legal));

    if (curCase.docType === "showdown") {
      state.showdownProfit += opt.delta.cash;
      state.showdownTags[state.showdownRound] = opt.contractTag || "Vereinbart";
    }

    state.history.push({
      caseId: curCase.id,
      round: curCase.docType === "showdown" ? state.showdownRound + 1 : null,
      quality: opt.quality
    });

    saveState();
    renderCase();
    updateKpiBar(opt.delta);
  }

  function advanceStep() {
    const cases = getCases();
    const curCase = cases[state.caseIndex];
    state.answered = false;
    state.pickedKey = null;
    state.votes = { A: 0, B: 0, C: 0 };

    if (curCase.docType === "showdown" && state.showdownRound < curCase.rounds.length - 1) {
      state.showdownRound += 1;
      saveState();
      renderCase();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (state.caseIndex < cases.length - 1) {
      state.caseIndex += 1;
      saveState();
      renderCase();
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      showSummary();
    }
  }

  function calculateStars() {
    const okCount = state.history.filter((h) => h.quality === "ok").length;
    if (okCount >= 6 && state.legal >= 90 && state.cash >= 9900) return 3;
    if (okCount >= 4 && state.legal >= 75) return 2;
    return 1;
  }

  function showSummary() {
    state.screen = "summary";
    saveState();
    syncScreens();

    const branch = getBranch();
    const stars = calculateStars();
    const cashDiff = state.cash - DATA.startKpis.cash;
    const trustDiff = Math.round((state.trust - DATA.startKpis.trust) * 10) / 10;

    const headline =
      stars === 3
        ? "Herausragende erste Woche am Chefsessel!"
        : stars === 2
        ? "Solide erste Woche – starkes Fundament!"
        : "Erste Woche gemeistert – viel Praxis gelernt!";

    const starsHtml = [1, 2, 3]
      .map((n) => '<span class="' + (n <= stars ? "" : "star-off") + '" aria-hidden="true">★</span>')
      .join("");

    els.screenSummary.innerHTML =
      '<div class="summary-hero">' +
      '<img class="summary-img" src="' + branch.image + '" alt="' + escapeHtml(branch.imageAlt) + '" width="120" height="90">' +
      "<div>" +
      '<div class="stars-row" aria-label="' + stars + ' von 3 Sternen">' + starsHtml + "</div>" +
      '<h1 id="summary-heading" class="summary-title">Wochenbericht · ' + escapeHtml(state.firmName) + "</h1>" +
      '<p class="summary-sub">' + headline + " Du hast Woche 1 (" + escapeHtml(branch.tag) + ") abgeschlossen.</p>" +
      "</div>" +
      "</div>" +

      '<div class="summary-kpis">' +
      '<div class="summary-kpi-card">' +
      '<div class="summary-kpi-lbl">End-Kontostand</div>' +
      '<div class="summary-kpi-val">' + formatEuro(state.cash) + "</div>" +
      '<div class="summary-kpi-diff">Veränderung: ' + formatEuroDelta(cashDiff) + "</div>" +
      "</div>" +
      '<div class="summary-kpi-card">' +
      '<div class="summary-kpi-lbl">Kunden-Vertrauen</div>' +
      '<div class="summary-kpi-val">' + formatTrust(state.trust) + "</div>" +
      '<div class="summary-kpi-diff">Veränderung: ' + formatTrustDelta(trustDiff) + "</div>" +
      "</div>" +
      '<div class="summary-kpi-card">' +
      '<div class="summary-kpi-lbl">Rechtssicherheit</div>' +
      '<div class="summary-kpi-val">' + Math.round(state.legal) + " %</div>" +
      '<div class="summary-kpi-diff">ABGB · UGB · FAGG</div>' +
      "</div>" +
      "</div>" +

      '<section class="summary-section">' +
      "<h2>Das hast du in Woche 1 gemeistert (Lehrplan HAK/HLW/FW)</h2>" +
      '<ul class="competency-list">' +
      DATA.competencies
        .map(
          (c) =>
            '<li class="competency-item"><span class="comp-check" aria-hidden="true">✓</span><div><strong>' +
            escapeHtml(c.title) +
            "</strong><br>" +
            escapeHtml(c.desc) +
            "</div></li>"
        )
        .join("") +
      "</ul>" +
      "</section>" +

      '<section class="summary-section">' +
      "<h2>Ausblick: So wächst dein Unternehmen weiter</h2>" +
      '<div class="roadmap-grid">' +
      DATA.roadmap
        .map(
          (r) =>
            '<div class="roadmap-card">' +
            '<div class="roadmap-lock">🔒 ' + escapeHtml(r.chapter) + "</div>" +
            '<h3 class="roadmap-title">' + escapeHtml(r.title) + "</h3>" +
            '<p class="roadmap-desc">' + escapeHtml(r.desc) + "</p>" +
            "</div>"
        )
        .join("") +
      "</div>" +
      "</section>" +

      '<div class="summary-actions">' +
      '<button type="button" id="btn-other-branch" class="btn-primary">Nochmal mit anderer Branche testen</button>' +
      '<button type="button" id="btn-restart-same" class="btn-secondary">Woche 1 mit ' + escapeHtml(state.firmName) + " wiederholen</button>" +
      "</div>";

    document.getElementById("btn-other-branch").addEventListener("click", () => {
      resetRun("start");
    });

    document.getElementById("btn-restart-same").addEventListener("click", () => {
      resetRun("play");
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function resetRun(targetScreen) {
    state.cash = DATA.startKpis.cash;
    state.trust = DATA.startKpis.trust;
    state.legal = DATA.startKpis.legal;
    state.caseIndex = 0;
    state.showdownRound = 0;
    state.showdownProfit = 0;
    state.showdownTags = [];
    state.answered = false;
    state.pickedKey = null;
    state.votes = { A: 0, B: 0, C: 0 };
    state.history = [];
    state.screen = targetScreen;
    saveState();
    syncScreens();
    if (targetScreen === "play") renderCase();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function syncScreens() {
    els.screenStart.classList.toggle("is-hidden", state.screen !== "start");
    els.screenPlay.classList.toggle("is-hidden", state.screen !== "play");
    els.screenSummary.classList.toggle("is-hidden", state.screen !== "summary");
    els.kpiBar.classList.toggle("is-hidden", state.screen !== "play");
  }

  function init() {
    loadState();
    els.inputFirmName.value = state.firmName || getBranch().defaultName;
    renderBranches();

    // Apply mode & beamer
    setMode(state.mode || "basis");
    setBeamer(Boolean(state.beamer));

    els.btnBasis.addEventListener("click", () => setMode("basis"));
    els.btnProfi.addEventListener("click", () => setMode("profi"));
    els.btnBeamer.addEventListener("click", () => setBeamer(!state.beamer));

    els.btnStartWeek.addEventListener("click", () => {
      const cleanName = els.inputFirmName.value.trim();
      state.firmName = cleanName || getBranch().defaultName;
      resetRun("play");
    });

    els.btnBackStart.addEventListener("click", () => {
      state.screen = "start";
      saveState();
      syncScreens();
      window.scrollTo({ top: 0, behavior: "instant" });
    });

    syncScreens();
    if (state.screen === "play") {
      renderCase();
    } else if (state.screen === "summary") {
      showSummary();
    }
  }

  init();
})();
