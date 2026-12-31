/* Buchungsmaske der digitalen Prüfung: Darstellung wie im Üben, Beträge nur von Hand. */
(function () {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KLASSEN = { "0": "Anlagevermögen", "1": "Vorräte", "2": "Forderungen & Zahlungsmittel", "3": "Verbindlichkeiten", "4": "Erträge", "5": "Wareneinsatz & Material", "6": "Personal", "7": "Sonstige Aufwendungen", "8": "Finanzerträge & -aufwendungen", "9": "Eigenkapital & Privat" };
  let offenerDialog = null;
  const KONTEN = () => (typeof KONTO !== "undefined" && KONTO) ? KONTO : {};
  const css = [
'.pb-maske,.pb-dialog,.pb-maske *, .pb-dialog *{box-sizing:border-box}',
'.pb-maske{width:100%;max-width:100%;min-width:0;margin-top:14px;color:#1d2430}',
'.dp-card>.pb-maske{margin-top:0}',
'.pb-kopf{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:700}',
'.pb-maske .pb-kopf h3{margin:0;font-size:16px;line-height:1.3;font-weight:700;color:#1d2430}',
'.pb-maske .pb-kp{appearance:none;background:transparent;border:0;padding:6px 4px;min-height:40px;color:#1e3a5f;text-decoration:underline;font:inherit;font-weight:600;cursor:pointer}',
'.pb-seite{margin-top:14px;min-width:0}',
'.pb-haben{margin-left:56px}',
'.pb-maske .pb-side-h{display:flex;align-items:center;gap:8px;margin:0;font-size:.95rem;line-height:1.3;font-weight:700;letter-spacing:.02em;color:#2f5fb3;text-transform:uppercase}',
'.pb-dot{display:inline-block;width:10px;height:10px;border-radius:3px;background:#2f5fb3;flex:0 0 auto}',
'.pb-maske .pb-haben .pb-side-h{color:#a4572a}.pb-haben .pb-dot{background:#a4572a}',
'.pb-row{display:grid;grid-template-columns:minmax(0,1fr) 124px;gap:6px;align-items:stretch;margin-top:8px;padding:6px;border-radius:12px;background:#eaf0fb;width:100%;min-width:0}',
'.pb-haben .pb-row{background:#f9eee6;grid-template-columns:auto minmax(0,1fr) 124px}',
'.pb-row.pb-mit-rm{grid-template-columns:minmax(0,1fr) 124px 44px}',
'.pb-haben .pb-row.pb-mit-rm{grid-template-columns:auto minmax(0,1fr) 124px 44px}',
'.pb-an{align-self:center;font-size:.85rem;font-style:italic;font-weight:600;color:#8a431d;padding:0 1px}',
'.pb-maske .pb-konto,.pb-maske .pb-betrag{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;width:100%;min-width:0;max-width:100%;min-height:52px;height:auto;margin:0;padding:7px 9px;border:1.5px dashed #7d6a55;border-radius:10px;background:#fff;color:#1d2430;text-align:left;font-family:inherit;font-size:.95rem;font-weight:400;line-height:1.25;white-space:normal;overflow:visible;box-shadow:none}',
'.pb-maske .pb-konto{cursor:pointer}',
'.pb-maske .pb-full{border-style:solid;border-color:#7d6a55;box-shadow:none}',
'.pb-nr{display:block;font-weight:700}',
'.pb-nm{display:block;width:100%;font-size:.84rem;line-height:1.3;color:#3b2a1a;overflow-wrap:anywhere;hyphens:auto;-webkit-hyphens:auto;padding-bottom:1px}',
'.pb-ph{color:#5d6778}',
'.pb-maske .pb-betrag{display:block;text-align:right;font-variant-numeric:tabular-nums;font-weight:700;font-size:16px;-webkit-appearance:none;appearance:none}',
'.pb-betrag::placeholder{color:#5d6778;font-weight:400;opacity:1}',
'.pb-maske .pb-rm{appearance:none;width:44px;min-width:44px;min-height:44px;padding:0;margin:0;border:0;background:transparent;color:#3b2a1a;font-size:1.4rem;border-radius:8px;cursor:pointer;box-shadow:none}',
'.pb-maske .pb-add{display:block;margin:8px 0 0;width:100%;min-height:44px;padding:8px 10px;border:1.5px dashed #7d6a55;border-radius:10px;background:transparent;color:#3b2a1a;font-family:inherit;font-size:.95rem;font-weight:600;cursor:pointer;box-shadow:none}',
'.pb-maske :focus-visible,.pb-dialog :focus-visible{outline:3px solid #2f6f73;outline-offset:1px}',
'.pb-dialog{position:fixed;inset:auto 0 0 0;margin:0 auto;width:100%;max-width:760px;max-height:82vh;max-height:82dvh;padding:0 14px calc(16px + env(safe-area-inset-bottom));border:0;border-radius:18px 18px 0 0;background:#fff;color:#1d2430;overflow-x:hidden;overflow-y:auto;text-align:left;z-index:2147483000}',
'.pb-dialog::backdrop{background:rgba(15,20,30,.38)}',
'.pb-d-kopf{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 -14px;padding:10px 14px 8px;background:#fff;border-bottom:1px solid #e3e6eb}',
'.pb-dialog .pb-d-kopf h3{margin:0;font-size:1rem;line-height:1.25;color:#2f5fb3}',
'.pb-dialog .pb-d-kopf h3.pb-h{color:#a4572a}',
'.pb-dialog .pb-close{appearance:none;flex:0 0 auto;min-height:44px;min-width:44px;padding:6px 12px;border:1.5px solid #7d6a55;border-radius:10px;background:#fff;color:#1d2430;font-family:inherit;font-size:.9rem;font-weight:700;cursor:pointer;box-shadow:none}',
'.pb-such{background:#fff;padding:8px 0;margin-bottom:6px;border-bottom:1px solid #e3e6eb}',
'.pb-suchwrap{position:relative}',
'.pb-dialog .pb-filter{display:block;width:100%;min-width:0;margin:0;min-height:44px;padding:10px 48px 10px 12px;border:1.5px solid #7d6a55;border-radius:11px;background:#f8fafc;color:#1d2430;font-family:inherit;font-size:16px;line-height:1.3}',
'.pb-filter::-webkit-search-cancel-button{-webkit-appearance:none;display:none}',
'.pb-dialog .pb-clear{position:absolute;right:2px;top:50%;transform:translateY(-50%);width:44px;height:44px;min-height:44px;border:0;border-radius:99px;background:#e6ebf0;color:#475569;font-size:16px;cursor:pointer;padding:0;display:none;box-shadow:none}',
'.pb-dialog .pb-clear.pb-zeigen{display:block}',
'.pb-chips{display:flex;flex-wrap:wrap;gap:4px;padding-top:7px}',
'.pb-dialog .pb-chip{appearance:none;min-width:44px;min-height:44px;padding:5px 8px;border:1px solid #7d6a55;border-radius:99px;background:#fff;color:#334155;font-family:inherit;font-weight:700;font-size:.84rem;cursor:pointer;box-shadow:none}',
'.pb-dialog .pb-chip[aria-pressed="true"]{background:#2f6f73;border-color:#2f6f73;color:#fff}',
'.pb-list{display:flex;flex-direction:column;gap:4px}',
'.pb-kl{font-size:.78rem;font-weight:700;color:#5d6778;padding:10px 4px 4px;margin-top:4px;border-top:1px solid #edf0f4}',
'.pb-kl:first-child{margin-top:0;padding-top:4px;border-top:0}',
'.pb-dialog .pb-item{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;margin:0;padding:9px 14px;border:1px solid #e3e6eb;border-radius:12px;background:#fff;color:#1d2430;text-align:left;font-family:inherit;font-size:.95rem;line-height:1.3;cursor:pointer;white-space:normal;overflow-wrap:anywhere;box-shadow:none}',
'.pb-dialog .pb-item .pb-nr{min-width:48px;flex:0 0 auto}',
'.pb-dialog .pb-item[aria-pressed="true"]{border-color:#2f6f73;background:#e6f1f1}',
'.pb-dialog .pb-reset{width:100%;margin-top:10px}',
'.pb-leer{color:#64748b;margin:6px 2px}',
'@media(max-width:599px){',
' .pb-haben{margin-left:10px}',
' .pb-row{grid-template-columns:minmax(0,1fr) 106px;gap:4px;padding:4px}',
' .pb-haben .pb-row{grid-template-columns:auto minmax(0,1fr) 106px}',
 ' .pb-row.pb-mit-rm{grid-template-columns:minmax(0,1fr) 106px 44px}',
' .pb-haben .pb-row.pb-mit-rm{grid-template-columns:auto minmax(0,1fr) 106px 44px}',
' .pb-maske .pb-rm{width:44px;font-size:1.4rem}',
' .pb-maske .pb-konto,.pb-maske .pb-betrag{padding:6px 5px}',
'}',
'@media(max-width:370px){',
' .pb-haben{margin-left:6px}',
' .pb-row.pb-mit-rm{grid-template-columns:minmax(0,1fr) 106px}',
' .pb-haben .pb-row.pb-mit-rm{grid-template-columns:auto minmax(0,1fr) 106px}',
' .pb-mit-rm .pb-an{grid-column:1;grid-row:1 / 3}',
' .pb-mit-rm .pb-konto{grid-column:1;grid-row:1 / 3}',
' .pb-haben .pb-mit-rm .pb-konto{grid-column:2}',
' .pb-mit-rm .pb-betrag{grid-column:2;grid-row:1}',
' .pb-haben .pb-mit-rm .pb-betrag{grid-column:3}',
' .pb-maske .pb-mit-rm .pb-rm{grid-column:-2 / -1;grid-row:2;justify-self:end;width:44px;height:44px}',
'}',
'@media(min-width:600px){.pb-maske .pb-betrag{padding-left:10px;padding-right:10px}}',
'@media(min-width:900px){.pb-dialog{inset:0;margin:auto;width:calc(100% - 40px);max-width:640px;border-radius:18px}}',
'html.bf-kontrast .pb-maske .pb-konto,html.bf-kontrast .pb-maske .pb-betrag,html.bf-kontrast .pb-maske .pb-add,html.bf-kontrast .pb-dialog .pb-filter,html.bf-kontrast .pb-dialog .pb-chip,html.bf-kontrast .pb-dialog .pb-close{border-color:#000}',
'@media(prefers-contrast:more){.pb-maske .pb-konto,.pb-maske .pb-betrag,.pb-maske .pb-add,.pb-dialog .pb-filter{border-color:#000}}'
  ].join("\n");
  const st = document.createElement("style");
  st.id = "pruefung-buchung-css";
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  function liste(it) {
    if (Array.isArray(it.konten) && it.konten.length) return it.konten.map(([k, n]) => [String(k), String(n == null ? "" : n)]);
    const K = KONTEN();
    return Object.keys(K).filter(k => !/^13[4-9]\d$/.test(k)).sort((a, b) => Number(a) - Number(b)).map(k => [k, String(K[k] || "")]);
  }

  function html(it, ans, opts) {
    opts = opts || {};
    const L = liste(it);
    const seite = s => {
      const rows = ans[s], hab = s === "Haben";
      return '<div class="pb-seite ' + (hab ? 'pb-haben' : 'pb-soll') + '">' +
        '<h4 class="pb-side-h"><span class="pb-dot" aria-hidden="true"></span>' + s.toUpperCase() + '</h4>' +
        rows.map((z, i) => {
          const k = z.konto == null ? "" : String(z.konto);
          const found = L.find(x => x[0] === k);
          const name = found ? found[1] : String(KONTEN()[k] || "");
          const betrag = z.betrag == null ? "" : String(z.betrag);
          const attrs = ' data-pb-s="' + s + '" data-pb-i="' + i + '"';
          const rm = rows.length > 1;
          return '<div class="pb-row' + (rm ? ' pb-mit-rm' : '') + '">' +
            (hab ? '<span class="pb-an">an</span>' : '') +
            '<button type="button" class="pb-konto' + (k ? ' pb-full' : '') + '" data-pb-konto' + attrs + ' aria-haspopup="dialog" aria-label="' + esc(s + ', Zeile ' + (i + 1) + ': ' + (k ? k + ' ' + name : 'Konto wählen')) + '">' +
              (k ? '<span class="pb-nr">' + esc(k) + '</span><span class="pb-nm">' + esc(name) + '</span>' : '<span class="pb-ph">Konto wählen</span>') + '</button>' +
            '<input class="pb-betrag' + (betrag ? ' pb-full' : '') + '" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="Betrag" aria-label="' + esc(s + ', Zeile ' + (i + 1) + ': Betrag in Euro') + '" value="' + esc(betrag) + '" data-pb-betrag' + attrs + '>' +
            (rm ? '<button type="button" class="pb-rm" data-pb-rm' + attrs + ' aria-label="' + esc(s + ', Zeile ' + (i + 1) + ' entfernen') + '" title="Zeile entfernen">×</button>' : '') +
            '</div>';
        }).join("") +
        '<button type="button" class="pb-add" data-pb-add="' + s + '">+ Zeile im ' + s + '</button></div>';
    };
    return '<div class="pb-maske"><div class="pb-kopf"><h3>Ihr Buchungssatz' + (opts.punkte && it.punkteModus !== 'ohne' ? ' (' + esc(it.punkteModus ? String(Number(it.punkte || 0)).replace('.', ',') : it.punkte) + ' P.)' : '') + '</h3>' +
      (opts.kontenplan ? '<button type="button" class="pb-kp" id="dp-kp">Kontenplan</button>' : '') +
      '</div>' + seite("Soll") + seite("Haben") + '</div>';
  }

  function schliessen(fokus) {
    if (!offenerDialog) return;
    const d = offenerDialog; offenerDialog = null;
    try { if (d.el.open && typeof d.el.close === "function") d.el.close(); } catch (e) {}
    d.el.remove();
    if (fokus && d.opener && d.opener.isConnected) d.opener.focus({ preventScroll: true });
  }

  function oeffnen(it, ans, s, i, opener, erneut) {
    schliessen(false);
    const L = liste(it), z = ans[s][i];
    const el = document.createElement("dialog");
    el.className = "pb-dialog";
    el.setAttribute("aria-label", s + ", Zeile " + (i + 1) + ": Konto wählen");
    const klassen = [...new Set(L.map(x => x[0].charAt(0)))].sort();
    el.innerHTML = '<div class="pb-d-kopf"><h3 class="' + (s === "Haben" ? "pb-h" : "") + '">' + s + ', Zeile ' + (i + 1) + ': Konto wählen</h3><button type="button" class="pb-close">× Schließen</button></div>' +
      '<div class="pb-such"><div class="pb-suchwrap"><input type="search" class="pb-filter" aria-label="Konto suchen" autocomplete="off" spellcheck="false" placeholder="Konto oder Nummer suchen …"><button type="button" class="pb-clear" aria-label="Suche leeren">×</button></div>' +
      (klassen.length > 1 ? '<div class="pb-chips" role="group" aria-label="Kontenklasse filtern"><button type="button" class="pb-chip" data-pb-kl="" aria-pressed="true">Alle</button>' + klassen.map(k => '<button type="button" class="pb-chip" data-pb-kl="' + esc(k) + '" aria-label="Klasse ' + esc(k) + '" aria-pressed="false">' + esc(k) + '</button>').join("") + '</div>' : '') +
      '</div>' + (it.wir && typeof pkLegendeHtml === "function" ? pkLegendeHtml(it.wir) : '') + '<div class="pb-list"></div>' +
      (z.konto ? '<button type="button" class="pb-close pb-reset">Auswahl entfernen</button>' : '');
    document.body.appendChild(el);
    offenerDialog = { el, opener };
    const inp = el.querySelector(".pb-filter"), clr = el.querySelector(".pb-clear"), box = el.querySelector(".pb-list");
    let kl = "";
    const waehlen = k => {
      z.konto = k;
      schliessen(false);
      erneut();
      const neu = [...document.querySelectorAll("[data-pb-konto]")].find(e => e.dataset.pbS === s && +e.dataset.pbI === i);
      if (neu) neu.focus({ preventScroll: true });
    };
    const zeichnen = () => {
      const q = inp.value.trim().toLowerCase(), qOhne = q.replace(/\s+/g, ""), nurZahl = /^\d+$/.test(qOhne);
      const gefiltert = L.filter(([k, n]) => {
        if (kl && k.charAt(0) !== kl) return false;
        if (!qOhne) return true;
        if (nurZahl) return k.startsWith(qOhne);
        return k.includes(qOhne) || n.toLowerCase().includes(q);
      });
      clr.classList.toggle("pb-zeigen", !!inp.value);
      let vor = "", out = "";
      gefiltert.forEach(([k, n]) => {
        const c = k.charAt(0);
        if (c !== vor) {
          out += '<div class="pb-kl">Klasse ' + esc(c) + (KLASSEN[c] ? ' · ' + esc(KLASSEN[c]) : '') + '</div>';
          vor = c;
        }
        out += '<button type="button" class="pb-item" data-pb-wahl="' + esc(k) + '" aria-pressed="' + (String(z.konto || "") === k ? "true" : "false") + '"><span class="pb-nr">' + esc(k) + '</span><span>' + esc(n) + '</span></button>';
      });
      box.innerHTML = out || '<p class="pb-leer">Kein Konto passt zu Ihrer Suche.</p>';
      box.querySelectorAll("[data-pb-wahl]").forEach(b => b.addEventListener("click", () => waehlen(b.dataset.pbWahl)));
    };
    inp.addEventListener("input", () => {
      if (inp.value.trim() && kl) { kl = ""; el.querySelectorAll("[data-pb-kl]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pbKl === ""))); }
      zeichnen();
    });
    inp.addEventListener("keydown", ev => {
      const erstes = box.querySelector("[data-pb-wahl]");
      if (ev.key === "Enter") { ev.preventDefault(); if (erstes) erstes.click(); }
      else if (ev.key === "ArrowDown" && erstes) { ev.preventDefault(); erstes.focus(); }
    });
    clr.addEventListener("click", () => { inp.value = ""; zeichnen(); inp.focus(); });
    el.querySelectorAll("[data-pb-kl]").forEach(b => b.addEventListener("click", () => {
      kl = b.dataset.pbKl;
      el.querySelectorAll("[data-pb-kl]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      zeichnen();
    }));
    el.querySelector(".pb-d-kopf .pb-close").addEventListener("click", () => schliessen(true));
    const reset = el.querySelector(".pb-reset");
    if (reset) reset.addEventListener("click", () => waehlen(""));
    el.addEventListener("cancel", ev => { ev.preventDefault(); schliessen(true); });
    el.addEventListener("click", ev => {
      if (ev.target !== el) return;
      const r = el.getBoundingClientRect();
      if (ev.clientY < r.top || ev.clientY > r.bottom || ev.clientX < r.left || ev.clientX > r.right) schliessen(true);
    });
    el.addEventListener("keydown", ev => ev.stopPropagation());
    zeichnen();
    if (typeof el.showModal === "function") el.showModal(); else el.setAttribute("open", "");
    let desktop = false;
    try { desktop = matchMedia("(min-width: 900px)").matches && !matchMedia("(pointer: coarse)").matches; } catch (e) {}
    if (desktop) inp.focus({ preventScroll: true });
    else el.querySelector(".pb-d-kopf .pb-close").focus({ preventScroll: true });
  }

  function binden(root, it, ans, render) {
    schliessen(false);
    if (!root.querySelector(".pb-maske")) return;
    const scroller = root.id === "bt-dp-root" ? root : null;
    const erneut = () => {
      const y = scroller ? scroller.scrollTop : window.scrollY;
      render();
      if (scroller) scroller.scrollTop = y; else window.scrollTo(window.scrollX, y);
    };
    root.querySelectorAll(".pb-maske [data-pb-konto]").forEach(b => b.addEventListener("click", () => oeffnen(it, ans, b.dataset.pbS, +b.dataset.pbI, b, erneut)));
    root.querySelectorAll(".pb-maske [data-pb-betrag]").forEach(inp => {
      const speichern = () => {
        ans[inp.dataset.pbS][+inp.dataset.pbI].betrag = inp.value;
        inp.classList.toggle("pb-full", !!inp.value);
      };
      inp.addEventListener("input", speichern);
      inp.addEventListener("change", speichern);
    });
    root.querySelectorAll(".pb-maske [data-pb-add]").forEach(b => b.addEventListener("click", () => {
      ans[b.dataset.pbAdd].push({ konto: "", betrag: "" });
      erneut();
    }));
    root.querySelectorAll(".pb-maske [data-pb-rm]").forEach(b => b.addEventListener("click", () => {
      const rows = ans[b.dataset.pbS];
      if (rows.length > 1) { rows.splice(+b.dataset.pbI, 1); erneut(); }
    }));
  }

  window.BT_PRUEFUNG_BUCHUNG = { html, binden, schliessen: () => schliessen(false) };
})();
