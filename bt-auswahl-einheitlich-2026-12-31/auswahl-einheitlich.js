/* Einheitliche Aufgabenauswahl für Lernzielkontrolle und Schularbeitsgenerator */
(function (global) {
  "use strict";

  const OB_RECHNEN_MAP = {
    "qs-01": "ob_netto_brutto",
    "qs-03": "ob_netto_brutto",
    "qs-05": "ob_privat",
    "qs-06": "ob_transport",
    "qs-07": "ob_transport",
    "qs-08": "ob_transport",
    "qs-09": "ob_rabatt",
    "qs-10": "ob_rabatt",
    "qs-11": "ob_rabatt",
    "qs-17": "ob_skonto",
    "qs-18": "ob_skonto",
    "qs-19": "ob_verzug",
    "qs-20": "ob_verzug",
    "qs-34": "ob_bestand",
    "qs-35": "ob_afa"
  };

  const OB_EINFACH_TOPICS = {
    "qs-12": true,
    "qs-13": true,
    "qs-19": true,
    "qs-24": true,
    "qs-25": true,
    "qs-26": true
  };

  const ART_LABEL = {
    beleg: "Beleg",
    ob_rechnen: "Ohne Beleg (mit Rechenaufgabe)",
    ob_einfach: "Ohne Beleg (ohne Rechenaufgabe)",
    theorie: "Theoriefrage",
    aus: "Nicht vergeben"
  };

  const ART_KURZ = {
    beleg: "Beleg",
    ob_rechnen: "Ohne Beleg (Rechnen)",
    ob_einfach: "Ohne Beleg (einfach)",
    theorie: "Theoriefrage",
    aus: "Nicht vergeben"
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function aktuellerZeitraum(jetzt) {
    const d = jetzt instanceof Date ? jetzt : new Date();
    try {
      const parts = new Intl.DateTimeFormat("de-AT", {
        timeZone: "Europe/Vienna",
        year: "numeric",
        month: "numeric"
      }).formatToParts(d);
      const m = Number((parts.find(function (p) { return p.type === "month"; }) || {}).value);
      const j = Number((parts.find(function (p) { return p.type === "year"; }) || {}).value);
      if (m >= 1 && m <= 12 && j >= 2000) return { monat: m, jahr: j };
    } catch (e) {}
    return { monat: d.getMonth() + 1, jahr: d.getFullYear() };
  }

  function jahreListe(basisJahr, gewaehltesJahr) {
    const b = Number(basisJahr) || aktuellerZeitraum().jahr;
    const set = new Set([b - 1, b, b + 1, b + 2]);
    const g = Number(gewaehltesJahr);
    if (g >= 2000 && g <= 2100) set.add(g);
    return Array.from(set).sort(function (a, c) { return a - c; });
  }

  function aktiveTheorieFragen() {
    const arr = Array.isArray(global.BT_THEORIEFRAGEN) ? global.BT_THEORIEFRAGEN : [];
    return arr.filter(function (q) { return q && q.aktiv !== false && q.einheit !== "E18"; });
  }

  function theorieEinheitFuerThema(topicId) {
    const meta = global.BT_THEORIE_META && global.BT_THEORIE_META.EINHEIT_THEMEN;
    if (!meta) return null;
    const keys = Object.keys(meta);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === "E18") continue;
      if (Array.isArray(meta[k]) && meta[k].indexOf(topicId) >= 0) return k;
    }
    return null;
  }

  function theoriePoolProEinheit() {
    const counts = {};
    aktiveTheorieFragen().forEach(function (q) {
      counts[q.einheit] = (counts[q.einheit] || 0) + 1;
    });
    return counts;
  }

  function obRechnenTyp(topicId) {
    const id = OB_RECHNEN_MAP[topicId] || null;
    if (!id) return null;
    const list = (global.BEMA && Array.isArray(global.BEMA.OHNE_BELEG_THEMEN)) ? global.BEMA.OHNE_BELEG_THEMEN : null;
    if (list && !list.some(function (t) { return t.id === id; })) return null;
    return id;
  }

  function hatObEinfach(topicId) {
    return !!OB_EINFACH_TOPICS[topicId];
  }

  function faehigkeiten(topic, pool) {
    const p = pool || theoriePoolProEinheit();
    const id = topic.id;
    const beleg = !!(topic.typIds && topic.typIds.length);
    const obRechnen = !!obRechnenTyp(id);
    const obEinfach = hatObEinfach(id);
    const einheit = theorieEinheitFuerThema(id);
    const theorie = !!(einheit && (p[einheit] || 0) > 0);
    const arten = [];
    if (beleg) arten.push("beleg");
    if (obRechnen) arten.push("ob_rechnen");
    if (obEinfach) arten.push("ob_einfach");
    if (theorie) arten.push("theorie");
    return {
      id: id,
      beleg: beleg,
      obRechnen: obRechnen,
      obEinfach: obEinfach,
      ob: obRechnen || obEinfach,
      obStandard: obRechnen ? "ob_rechnen" : (obEinfach ? "ob_einfach" : null),
      theorie: theorie,
      einheit: einheit,
      arten: arten
    };
  }

  function istObArt(art) {
    return art === "ob_rechnen" || art === "ob_einfach";
  }

  function gewaehlteThemen(st, alleThemen) {
    const aw = (st && st.auswahl) || {};
    return (alleThemen || []).filter(function (t) {
      return Object.prototype.hasOwnProperty.call(aw, t.id);
    });
  }

  function syncAbgeleitet(st, alleThemen) {
    const sel = gewaehlteThemen(st, alleThemen);
    const aw = st.auswahl || {};
    const n = {};
    const ob = {};
    let obCount = 0, obEinfach = 0, theorie = 0;
    sel.forEach(function (t) {
      const art = aw[t.id];
      if (art === "beleg") {
        n[t.id] = 1;
      } else if (art === "ob_rechnen") {
        const obId = obRechnenTyp(t.id);
        if (obId) ob[obId] = (ob[obId] || 0) + 1;
        obCount++;
      } else if (art === "ob_einfach") {
        obEinfach++;
      } else if (art === "theorie") {
        theorie++;
      }
    });
    st.n = n;
    st.ob = ob;
    st.obCount = obCount;
    st.obEinfach = obEinfach;
    st.theorie = theorie;
    st.theorieFill50 = false;
  }

  function init(st, alleThemen) {
    if (!st) return {};
    const validIds = new Set((alleThemen || []).map(function (t) { return t.id; }));
    const pool = theoriePoolProEinheit();
    const byId = {};
    (alleThemen || []).forEach(function (t) { byId[t.id] = t; });

    if (!st.auswahl || typeof st.auswahl !== "object" || Array.isArray(st.auswahl)) {
      st.auswahl = {};
      const nObj = st.n || {};
      Object.keys(nObj).forEach(function (id) {
        if (validIds.has(id) && Number(nObj[id]) > 0) st.auswahl[id] = "beleg";
      });
      if (st.ob && typeof st.ob === "object") {
        Object.keys(st.ob).forEach(function (obId) {
          const anz = Number(st.ob[obId]) || 0;
          if (anz <= 0) return;
          for (let k = 0; k < anz; k++) {
            let treffer = (alleThemen || []).find(function (t) {
              return st.auswahl[t.id] === "beleg" && obRechnenTyp(t.id) === obId;
            });
            if (!treffer) {
              treffer = (alleThemen || []).find(function (t) {
                return !Object.prototype.hasOwnProperty.call(st.auswahl, t.id) && obRechnenTyp(t.id) === obId;
              });
            }
            if (treffer) st.auswahl[treffer.id] = "ob_rechnen";
          }
        });
      }
      const altObC = Number(st.obCount) || 0;
      for (let i = 0; i < altObC; i++) {
        zaehlerAendern(st, alleThemen, "ob", 1, { bevorzugt: "ob_rechnen", intern: true });
      }
      const altObE = Number(st.obEinfach) || 0;
      for (let i = 0; i < altObE; i++) {
        zaehlerAendern(st, alleThemen, "ob", 1, { bevorzugt: "ob_einfach", intern: true });
      }
      const altTf = Number(st.theorie) || 0;
      for (let i = 0; i < altTf; i++) {
        zaehlerAendern(st, alleThemen, "theorie", 1, { intern: true });
      }
    } else {
      const neu = {};
      const tfJeEinheit = {};
      Object.keys(st.auswahl).forEach(function (id) {
        if (!validIds.has(id)) return;
        const f = faehigkeiten(byId[id], pool);
        let art = st.auswahl[id];
        if (art !== "aus" && f.arten.indexOf(art) < 0) {
          art = f.beleg ? "beleg" : (f.arten[0] || "aus");
        }
        if (art === "theorie") {
          const cap = f.einheit ? (pool[f.einheit] || 0) : 0;
          const cur = tfJeEinheit[f.einheit] || 0;
          if (cur >= cap) art = f.beleg ? "beleg" : "aus";
          else tfJeEinheit[f.einheit] = cur + 1;
        }
        neu[id] = art;
      });
      st.auswahl = neu;
    }
    syncAbgeleitet(st, alleThemen);
    return st.auswahl;
  }

  function vorauswahlAnwenden(st, alleThemen, klasse, maxGesamt) {
    if (!st) return;
    const kId = klasse ? String(klasse.id != null ? klasse.id : (klasse.name || "")) : "";
    const kName = klasse && klasse.name ? String(klasse.name) : "";
    const frei = klasse && Array.isArray(klasse.themen) ? klasse.themen : [];
    const hatBereitsAuswahl = st.auswahl && typeof st.auswahl === "object" && Object.keys(st.auswahl).length > 0;
    const hatAltWerte = !st.auswahl && (
      Object.keys(st.n || {}).some(function (id) { return Number(st.n[id]) > 0; }) ||
      Object.keys(st.ob || {}).some(function (id) { return Number(st.ob[id]) > 0; }) ||
      Number(st.obCount || 0) > 0 || Number(st.obEinfach || 0) > 0 || Number(st.theorie || 0) > 0
    );
    if (hatAltWerte && !st.vorauswahlFertig) {
      init(st, alleThemen);
      st.mischung = [70, 20, 10];
      st.mischungAngepasst = true;
      st.manuellGeaendert = true;
      st.vorauswahlKlasse = kId;
      st.vorauswahlFertig = true;
      return;
    }
    if (st.manuellGeaendert && hatBereitsAuswahl) {
      init(st, alleThemen);
      return;
    }
    if (!st.manuellGeaendert && (!st.vorauswahlFertig || st.vorauswahlKlasse !== kId)) {
      const freiSet = new Set(frei);
      const passend = (alleThemen || []).filter(function (t) { return freiSet.has(t.id); });
      const limit = maxGesamt && maxGesamt > 0 ? maxGesamt : passend.length;
      const gew = passend.slice(0, limit);
      st.auswahl = {};
      gew.forEach(function (t) {
        const f = faehigkeiten(t);
        st.auswahl[t.id] = f.beleg ? "beleg" : (f.arten[0] || "aus");
      });
      st.vorauswahlKlasse = kId;
      st.vorauswahlFertig = true;
      st.vorlageName = "";
      st.vorauswahlInfo = {
        modus: !klasse ? "ohne_klasse" : (gew.length ? "klasse" : "leer"),
        klassenName: kName,
        anzahl: gew.length,
        gekuerzt: passend.length > limit
      };
      st.mischung = [70, 20, 10];
      st.mischungAngepasst = false;
      mixVerteilen(st, alleThemen);
      return;
    }
    init(st, alleThemen);
  }

  function vorauswahlText(st, klasse) {
    if (st && st.vorlageName) {
      return "Auswahl aus Vorlage „" + st.vorlageName + "“ geladen. Du kannst einzelne Themen ab- oder dazuwählen.";
    }
    const info = st && st.vorauswahlInfo;
    const kName = (klasse && klasse.name) || (info && info.klassenName) || "";
    if (info && info.modus === "klasse") {
      if (info.gekuerzt) {
        return "Vorausgewählt: die ersten " + info.anzahl + " Themen, die " + (kName || "deine Klasse") + " schon freigeschaltet hat. Du kannst einzelne Themen ab- oder dazuwählen.";
      }
      return "Vorausgewählt: alle Themen, die " + (kName || "deine Klasse") + " schon freigeschaltet hat. Du kannst einzelne Themen ab- oder dazuwählen.";
    }
    if (klasse) {
      return "Für " + (kName || "diese Klasse") + " sind noch keine Themen freigeschaltet – wähle die gewünschten Themen einfach durch Antippen aus.";
    }
    return "Noch keine Klasse gewählt – wähle die gewünschten Themen einfach durch Antippen aus.";
  }

  function vorauswahlMitMarkierung(st, klasse) {
    const text = vorauswahlText(st, klasse);
    if (klasse && Array.isArray(klasse.themen)) {
      return text + " Themen mit Punkt hat deine Klasse noch nicht freigeschaltet.";
    }
    return text;
  }

  function vorauswahlHinweisHtml(prefix, st, klasse) {
    return '<p class="bt-aw-vorauswahl" id="' + prefix + '-aw-vorauswahl">' + esc(vorauswahlMitMarkierung(st, klasse)) + '</p>';
  }


  const themenOffen = { dp: false, sa: false };
  const themenZahlen = { dp: 0, sa: 0 };

  function themenKlappenHtml(prefix, inhalt, st) {
    const n = Object.keys((st && st.auswahl) || {}).length;
    themenZahlen[prefix] = n;
    const offen = !!themenOffen[prefix];
    return '<button type="button" class="bt-aw-themen-toggle" id="' + prefix + '-aw-themen-toggle" data-aw-klappen="' + prefix + '" aria-expanded="' + offen + '" aria-controls="' + prefix + '-aw-themen-body">' +
      '<span class="bt-aw-themen-text">' + n + (n === 1 ? ' Thema gewählt' : ' Themen gewählt') + ' · ' + (offen ? 'Einklappen' : 'Bearbeiten') + '</span>' +
      '<span class="bt-aw-themen-pfeil" aria-hidden="true">▾</span></button>' +
      '<div class="bt-aw-themen-body" id="' + prefix + '-aw-themen-body"' + (offen ? '' : ' hidden') + '>' + inhalt + '</div>';
  }

  function themenZuruecksetzen(prefix) { themenOffen[prefix] = false; }

  function themenKnopfZeigen(prefix) {
    const btn = document.getElementById(prefix + "-aw-themen-toggle");
    if (!btn) return;
    const n = themenZahlen[prefix], offen = !!themenOffen[prefix];
    const text = n + (n === 1 ? " Thema gewählt" : " Themen gewählt") + " · " + (offen ? "Einklappen" : "Bearbeiten");
    const label = btn.querySelector(".bt-aw-themen-text");
    if (label.textContent !== text) label.textContent = text;
    btn.setAttribute("aria-expanded", String(offen));
    document.getElementById(prefix + "-aw-themen-body").hidden = !offen;
  }

  function themenKlappenAktualisieren(prefix, kz) {
    themenZahlen[prefix] = kz.themenAnz;
    themenKnopfZeigen(prefix);
    if (prefix === "dp") {
      const start = document.getElementById("dp-start");
      if (start) {
        const ohneKlasse = start.dataset.ohneKlasse === "1";
        const text = ohneKlasse ? "Wähle zuerst am Startbildschirm eine Klasse aus." :
          !kz.themenAnz ? "Wähle mindestens ein Thema." :
          !kz.gesamt ? "Wähle mindestens eine Aufgabe." : "";
        start.disabled = !!text;
        const hinweis = document.getElementById("dp-start-hinweis");
        if (hinweis) {
          hinweis.textContent = text;
          hinweis.hidden = !text;
        }
      }
    }
  }

  function startLeisteSynchronisieren() {
    const card = document.getElementById("dp-karte");
    const start = document.getElementById("dp-start");
    if (!card || !start) return;
    card.querySelectorAll(".ta-weiter").forEach(function (leiste) {
      const knopf = leiste.querySelector(".ta-weiter-knopf");
      if (knopf && knopf.disabled !== start.disabled) knopf.disabled = start.disabled;
      let hinweis = leiste.querySelector(".bt-aw-start-hinweis");
      if (!hinweis) {
        hinweis = document.createElement("span");
        hinweis.className = "bt-aw-start-hinweis";
        leiste.insertBefore(hinweis, knopf || null);
      }
      const original = document.getElementById("dp-start-hinweis");
      const text = original && !original.hidden ? original.textContent : "";
      if (hinweis.textContent !== text) hinweis.textContent = text;
      if (hinweis.hidden !== !text) hinweis.hidden = !text;
    });
  }

  document.addEventListener("click", function (ev) {
    const btn = ev.target.closest && ev.target.closest("[data-aw-klappen]");
    if (!btn) return;
    const prefix = btn.dataset.awKlappen;
    themenOffen[prefix] = !themenOffen[prefix];
    themenKnopfZeigen(prefix);
  });

  function ausAlterVorlage(v, alleThemen) {
    const temp = {
      n: (v && v.n) || {},
      ob: (v && v.ob) || {},
      obCount: (v && v.obCount) || 0,
      obEinfach: (v && v.obEinfach) || 0,
      theorie: (v && v.theorie) || 0
    };
    if (v && v.auswahl && typeof v.auswahl === "object" && !Array.isArray(v.auswahl)) {
      temp.auswahl = Object.assign({}, v.auswahl);
    }
    init(temp, alleThemen);
    return temp.auswahl;
  }

  function kennzahlen(st, alleThemen) {
    const pool = theoriePoolProEinheit();
    const sel = gewaehlteThemen(st, alleThemen);
    const aw = (st && st.auswahl) || {};
    let beleg = 0, obRechnen = 0, obEinfach = 0, theorie = 0, aus = 0;
    let maxBeleg = 0, maxOb = 0;
    const einhSel = {};
    const einhTfUsed = {};
    sel.forEach(function (t) {
      const f = faehigkeiten(t, pool);
      if (f.beleg) maxBeleg++;
      if (f.ob) maxOb++;
      if (f.theorie && f.einheit) einhSel[f.einheit] = (einhSel[f.einheit] || 0) + 1;
      const art = aw[t.id] || "aus";
      if (art === "beleg") beleg++;
      else if (art === "ob_rechnen") obRechnen++;
      else if (art === "ob_einfach") obEinfach++;
      else if (art === "theorie") {
        theorie++;
        if (f.einheit) einhTfUsed[f.einheit] = (einhTfUsed[f.einheit] || 0) + 1;
      } else aus++;
    });
    let maxTheorie = 0;
    Object.keys(einhSel).forEach(function (e) {
      maxTheorie += Math.min(einhSel[e], pool[e] || 0);
    });
    const ob = obRechnen + obEinfach;
    const gesamt = beleg + ob + theorie;
    return {
      themenAnz: sel.length,
      gesamt: gesamt,
      beleg: beleg,
      ob: ob,
      obRechnen: obRechnen,
      obEinfach: obEinfach,
      theorie: theorie,
      aus: aus,
      maxBeleg: maxBeleg,
      maxOb: maxOb,
      maxTheorie: maxTheorie,
      einhTfUsed: einhTfUsed,
      pool: pool
    };
  }

  function themaUmschaltenBasis(st, alleThemen, topicId, maxGesamt) {
    init(st, alleThemen);
    const aw = st.auswahl;
    if (Object.prototype.hasOwnProperty.call(aw, topicId)) {
      delete aw[topicId];
      st.manuellGeaendert = true;
      syncAbgeleitet(st, alleThemen);
      return { ok: true, hinweis: "" };
    }
    const selCount = Object.keys(aw).length;
    if (maxGesamt && selCount + 1 > maxGesamt) {
      return { ok: false, hinweis: "Insgesamt sind höchstens " + maxGesamt + " Themen möglich." };
    }
    const t = (alleThemen || []).find(function (x) { return x.id === topicId; });
    if (!t) return { ok: false, hinweis: "" };
    const f = faehigkeiten(t);
    aw[topicId] = f.beleg ? "beleg" : (f.arten[0] || "aus");
    st.manuellGeaendert = true;
    syncAbgeleitet(st, alleThemen);
    return { ok: true, hinweis: "" };
  }

  function detailSetzenBasis(st, alleThemen, topicId, neueArt) {
    init(st, alleThemen);
    const aw = st.auswahl;
    if (!Object.prototype.hasOwnProperty.call(aw, topicId)) return { ok: false, hinweis: "" };
    const t = (alleThemen || []).find(function (x) { return x.id === topicId; });
    if (!t) return { ok: false, hinweis: "" };
    const pool = theoriePoolProEinheit();
    const f = faehigkeiten(t, pool);
    if (neueArt !== "aus" && f.arten.indexOf(neueArt) < 0) {
      return { ok: false, hinweis: "Diese Aufgabenart gibt es für „" + t.titel + "“ nicht." };
    }
    if (neueArt === "theorie" && aw[topicId] !== "theorie") {
      const cap = f.einheit ? (pool[f.einheit] || 0) : 0;
      const andere = gewaehlteThemen(st, alleThemen).filter(function (x) {
        return x.id !== topicId && aw[x.id] === "theorie" && theorieEinheitFuerThema(x.id) === f.einheit;
      });
      if (andere.length >= cap) {
        const tausch = andere[andere.length - 1];
        if (tausch && faehigkeiten(tausch, pool).beleg) {
          aw[tausch.id] = "beleg";
          aw[topicId] = "theorie";
          st.manuellGeaendert = true;
          syncAbgeleitet(st, alleThemen);
          return {
            ok: true,
            hinweis: "Für diesen Themenbereich gibt es nur " + cap + (cap === 1 ? " Theoriefrage" : " Theoriefragen") + ". „" + tausch.titel + "“ ist deshalb wieder ein Beleg."
          };
        }
        return {
          ok: false,
          hinweis: "Für diesen Themenbereich gibt es insgesamt höchstens " + cap + (cap === 1 ? " Theoriefrage" : " Theoriefragen") + "."
        };
      }
    }
    aw[topicId] = neueArt;
    st.manuellGeaendert = true;
    syncAbgeleitet(st, alleThemen);
    return { ok: true, hinweis: "" };
  }

  function themaUmschalten(st, alleThemen, topicId, maxGesamt) {
    const res = themaUmschaltenBasis(st, alleThemen, topicId, maxGesamt);
    if (res.ok && !st.mischungAngepasst) mixVerteilen(st, alleThemen);
    return res;
  }

  function detailSetzen(st, alleThemen, topicId, neueArt) {
    init(st, alleThemen);
    const vorher = JSON.stringify(st.auswahl);
    const res = detailSetzenBasis(st, alleThemen, topicId, neueArt);
    if (res.ok && vorher !== JSON.stringify(st.auswahl)) st.mischungAngepasst = true;
    return res;
  }

  function zaehlerAendern(st, alleThemen, kategorie, delta, opts) {
    opts = opts || {};
    init(st, alleThemen);
    const aw = st.auswahl;
    const kz = kennzahlen(st, alleThemen);
    const sel = gewaehlteThemen(st, alleThemen);
    const pool = kz.pool;
    const markieren = function () { if (!opts.intern) st.manuellGeaendert = true; };

    if (!sel.length) {
      return { ok: false, hinweis: "Wähle zuerst oben mindestens ein Thema aus." };
    }

    if (delta < 0) {
      const treffer = sel.filter(function (t) {
        const a = aw[t.id];
        if (kategorie === "beleg") return a === "beleg";
        if (kategorie === "ob") return istObArt(a);
        return a === "theorie";
      });
      if (!treffer.length) return { ok: false, hinweis: "" };
      aw[treffer[treffer.length - 1].id] = "aus";
      markieren();
      syncAbgeleitet(st, alleThemen);
      return { ok: true, hinweis: "" };
    }

    if (kategorie === "beleg") {
      const frei = sel.find(function (t) { return aw[t.id] === "aus" && faehigkeiten(t, pool).beleg; });
      if (frei) {
        aw[frei.id] = "beleg";
        markieren();
        syncAbgeleitet(st, alleThemen);
        return { ok: true, hinweis: "" };
      }
      if (kz.gesamt >= kz.themenAnz) {
        return {
          ok: false,
          hinweis: "Alle " + kz.themenAnz + (kz.themenAnz === 1 ? " gewählte Aufgabe ist" : " gewählten Themen sind") + " schon vergeben. Tippe bei einer anderen Art auf − oder wähle oben weitere Themen."
        };
      }
      return { ok: false, hinweis: "Zu den gewählten Themen sind höchstens " + kz.maxBeleg + " Belege möglich." };
    }

    if (kategorie === "ob") {
      if (kz.maxOb === 0) {
        return { ok: false, hinweis: "Zu den gewählten Themen gibt es keine Aufgaben ohne Beleg." };
      }
      if (kz.ob >= kz.maxOb) {
        return {
          ok: false,
          hinweis: "Zu den gewählten Themen gibt es höchstens " + kz.maxOb + (kz.maxOb === 1 ? " Aufgabe" : " Aufgaben") + " ohne Beleg."
        };
      }
      const zielArt = function (f) {
        if (opts.bevorzugt === "ob_einfach" && f.obEinfach) return "ob_einfach";
        if (opts.bevorzugt === "ob_rechnen" && f.obRechnen) return "ob_rechnen";
        return f.obStandard;
      };
      const bewerteOb = function (t) {
        const f = faehigkeiten(t, pool);
        const tfStrafe = f.theorie ? 10 : 0;
        const rechBonus = (opts.bevorzugt === "ob_einfach" ? (f.obEinfach ? 0 : 2) : (f.obRechnen ? 0 : 2));
        return tfStrafe + rechBonus;
      };
      const quellen = kz.gesamt < kz.themenAnz ? ["aus", "beleg"] : ["beleg", "theorie"];
      for (let q = 0; q < quellen.length; q++) {
        const von = quellen[q];
        const kand = sel.filter(function (t) {
          const f = faehigkeiten(t, pool);
          if (!f.ob) return false;
          if (opts.bevorzugt === "ob_einfach" && !f.obEinfach) return false;
          if (opts.bevorzugt === "ob_rechnen" && !f.obRechnen) return false;
          return aw[t.id] === von;
        }).sort(function (a, b) { return bewerteOb(a) - bewerteOb(b); });
        if (kand.length) {
          const gew = kand[0];
          aw[gew.id] = zielArt(faehigkeiten(gew, pool));
          markieren();
          syncAbgeleitet(st, alleThemen);
          return { ok: true, hinweis: "" };
        }
      }
      const tfMitOb = sel.find(function (t) { return aw[t.id] === "theorie" && faehigkeiten(t, pool).ob; });
      if (tfMitOb) {
        const ersatzTf = sel.find(function (t) {
          if (aw[t.id] !== "aus" && aw[t.id] !== "beleg") return false;
          const f = faehigkeiten(t, pool);
          if (!f.theorie) return false;
          const used = (kz.einhTfUsed[f.einheit] || 0) - (f.einheit === faehigkeiten(tfMitOb, pool).einheit ? 1 : 0);
          return used < (pool[f.einheit] || 0);
        });
        if (ersatzTf) {
          aw[ersatzTf.id] = "theorie";
          aw[tfMitOb.id] = zielArt(faehigkeiten(tfMitOb, pool));
          markieren();
          syncAbgeleitet(st, alleThemen);
          return { ok: true, hinweis: "" };
        }
      }
      return {
        ok: false,
        hinweis: "Zu den gewählten Themen gibt es höchstens " + kz.maxOb + (kz.maxOb === 1 ? " Aufgabe" : " Aufgaben") + " ohne Beleg."
      };
    }

    if (kategorie === "theorie") {
      if (kz.maxTheorie === 0) {
        return { ok: false, hinweis: "Zu den gewählten Themen gibt es keine Theoriefragen." };
      }
      if (kz.theorie >= kz.maxTheorie) {
        return {
          ok: false,
          hinweis: "Zu den gewählten Themen gibt es höchstens " + kz.maxTheorie + (kz.maxTheorie === 1 ? " Theoriefrage." : " Theoriefragen.")
        };
      }
      const hatPlatz = function (t) {
        const f = faehigkeiten(t, pool);
        if (!f.theorie || !f.einheit) return false;
        return (kz.einhTfUsed[f.einheit] || 0) < (pool[f.einheit] || 0);
      };
      const bewerteTf = function (t) {
        const f = faehigkeiten(t, pool);
        const obStrafe = f.ob ? 10 : 0;
        const rest = (pool[f.einheit] || 0) - (kz.einhTfUsed[f.einheit] || 0);
        return obStrafe - rest;
      };
      const quellen = kz.gesamt < kz.themenAnz ? ["aus", "beleg"] : ["beleg", "ob"];
      for (let q = 0; q < quellen.length; q++) {
        const von = quellen[q];
        const kand = sel.filter(function (t) {
          if (!hatPlatz(t)) return false;
          return von === "ob" ? istObArt(aw[t.id]) : aw[t.id] === von;
        }).sort(function (a, b) { return bewerteTf(a) - bewerteTf(b); });
        if (kand.length) {
          aw[kand[0].id] = "theorie";
          markieren();
          syncAbgeleitet(st, alleThemen);
          return { ok: true, hinweis: "" };
        }
      }
      const obMitTf = sel.find(function (t) { return istObArt(aw[t.id]) && hatPlatz(t); });
      if (obMitTf) {
        const ersatzOb = sel.find(function (t) {
          return (aw[t.id] === "aus" || aw[t.id] === "beleg") && faehigkeiten(t, pool).ob;
        });
        if (ersatzOb) {
          aw[ersatzOb.id] = faehigkeiten(ersatzOb, pool).obStandard;
          aw[obMitTf.id] = "theorie";
          markieren();
          syncAbgeleitet(st, alleThemen);
          return { ok: true, hinweis: "" };
        }
      }
      return {
        ok: false,
        hinweis: "Zu den gewählten Themen gibt es höchstens " + kz.maxTheorie + (kz.maxTheorie === 1 ? " Theoriefrage." : " Theoriefragen.")
      };
    }
    return { ok: false, hinweis: "" };
  }

  function themenNachArt(st, alleThemen) {
    init(st, alleThemen);
    const sel = gewaehlteThemen(st, alleThemen);
    const aw = st.auswahl || {};
    const out = { alle: sel, beleg: [], obRechnen: [], obEinfach: [], theorie: [] };
    sel.forEach(function (t) {
      const art = aw[t.id];
      if (art === "beleg") out.beleg.push(t);
      else if (art === "ob_rechnen") out.obRechnen.push(Object.assign({}, t, { obTyp: obRechnenTyp(t.id) }));
      else if (art === "ob_einfach") out.obEinfach.push(t);
      else if (art === "theorie") out.theorie.push(Object.assign({}, t, { einheit: theorieEinheitFuerThema(t.id) }));
    });
    return out;
  }


  const MIX_KATS = ["beleg", "ob", "theorie"];
  const MIX_NAMEN = ["Belege", "ohne Beleg", "Theorie"];

  function mixWerte(st) {
    const m = st && st.mischung;
    if (Array.isArray(m) && m.length === 3 && m.every(function (x) { return Number.isFinite(Number(x)) && Number(x) >= 0; }) &&
        Number(m[0]) + Number(m[1]) + Number(m[2]) === 100) return m.map(Number);
    return [70, 20, 10];
  }

  function groessterRest(n, anteile) {
    const genau = anteile.map(function (p) { return n * p / 100; });
    const ganz = genau.map(function (x) { return Math.floor(x + 1e-9); });
    let rest = n - ganz.reduce(function (a, b) { return a + b; }, 0);
    const reihe = [0, 1, 2].sort(function (a, b) {
      const d = (genau[b] - ganz[b]) - (genau[a] - ganz[a]);
      return Math.abs(d) < 1e-8 ? a - b : d;
    });
    for (let i = 0; i < rest; i++) ganz[reihe[i]]++;
    return ganz;
  }

  function mixVerteilen(st, alleThemen) {
    const sel = gewaehlteThemen(st, alleThemen);
    const pool = theoriePoolProEinheit();
    const anteile = mixWerte(st);
    st.mischung = anteile.slice();
    const n = sel.length;
    const ziel = groessterRest(n, anteile);
    const graph = [];
    function node() { graph.push([]); return graph.length - 1; }
    function edge(u, v, cap, cost) {
      const a = { to: v, rev: graph[v].length, cap: cap, cost: cost || 0 };
      const b = { to: u, rev: graph[u].length + 0, cap: 0, cost: -(cost || 0) };
      b.rev = graph[u].length;
      graph[u].push(a);
      graph[v].push(b);
      return a;
    }
    const source = node(), sink = node();
    const kats = [node(), node(), node()];
    const einheiten = {};
    const verbindungen = [];
    sel.forEach(function (t) {
      const f = faehigkeiten(t, pool);
      const tn = node();
      edge(source, tn, 1, 0);
      // Bevorzugt Themen mit wenigen Alternativen für Aufgaben ohne Beleg oder Theorie nutzen.
      if (f.beleg) verbindungen.push({ t: t, art: "beleg", e: edge(tn, kats[0], 1, 0) });
      if (f.ob) verbindungen.push({ t: t, art: f.obStandard, e: edge(tn, kats[1], 1, f.arten.length * 0.001) });
      if (f.theorie) {
        if (einheiten[f.einheit] === undefined) {
          einheiten[f.einheit] = node();
          edge(einheiten[f.einheit], kats[2], pool[f.einheit] || 0, 0);
        }
        verbindungen.push({ t: t, art: "theorie", e: edge(tn, einheiten[f.einheit], 1, f.arten.length * 0.001) });
      }
    });

    // Kosten jeder Aufgabenart: quadratische Abweichung von der gerundeten Zielzahl.
    // Die Kosten können negativ sein; deshalb wird jede Kategorie schrittweise aufgebaut.
    const kosten = [];
    for (let k = 0; k < 3; k++) {
      kosten[k] = [];
      for (let c = 0; c < n; c++) {
        let w = 2 * (c - ziel[k]) + 1;
        if (anteile[k] === 0) w += 2 * n + 1;
        kosten[k].push(w);
      }
    }
    // Gleicher Aufschlag für alle Wege ermöglicht Dijkstra mit nichtnegativen Kosten.
    let minimum = 0;
    kosten.forEach(function (arr) { arr.forEach(function (w) { if (w < minimum) minimum = w; }); });
    for (let k = 0; k < 3; k++) {
      for (let c = 0; c < n; c++) edge(kats[k], sink, 1, kosten[k][c] - minimum);
    }

    // Successive shortest paths mit Potentialen.
    const potential = new Array(graph.length).fill(0);
    // Anfangspotentiale: nur Kanten über die Kategorien sind relevant.
    // Da alle Themenkanten nichtnegative Kosten haben, genügt ein Start ohne negative Kanten.
    for (let flow = 0; flow < n; flow++) {
      const dist = new Array(graph.length).fill(Infinity);
      const prevN = new Array(graph.length).fill(-1);
      const prevE = new Array(graph.length).fill(-1);
      const done = new Array(graph.length).fill(false);
      dist[source] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < graph.length; i++) {
          if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
        }
        if (u < 0) break;
        done[u] = true;

        graph[u].forEach(function (e, idx) {
          if (e.cap <= 0) return;
          const d = dist[u] + e.cost + potential[u] - potential[e.to];
          if (d < dist[e.to] - 1e-9) {
            dist[e.to] = d; prevN[e.to] = u; prevE[e.to] = idx;
          }
        });
      }
      if (prevN[sink] < 0) break;
      for (let i = 0; i < graph.length; i++) {
        if (dist[i] < Infinity) potential[i] += dist[i];
        else potential[i] += dist[sink];
      }
      for (let v = sink; v !== source; v = prevN[v]) {
        const e = graph[prevN[v]][prevE[v]];
        e.cap--;
        graph[v][e.rev].cap++;
      }
    }
    sel.forEach(function (t) { st.auswahl[t.id] = "aus"; });
    verbindungen.forEach(function (v) { if (v.e.cap === 0) st.auswahl[v.t.id] = v.art; });
    syncAbgeleitet(st, alleThemen);
  }

  function mixVorlageLaden(st, v) {
    st.mischung = mixWerte(v || {});
    st.mischungAngepasst = !(v && Array.isArray(v.mischung) && v.mischungAngepasst === false);
    if (!st.mischungAngepasst && v.mischung.length !== 3) st.mischungAngepasst = true;
  }

  function mixProzentText(m) {
    return "Belege " + m[0] + " %, ohne Beleg " + m[1] + " %, Theorie " + m[2] + " %";
  }

  function mixErgebnis(kz) {
    return kz.beleg + (kz.beleg === 1 ? " Beleg · " : " Belege · ") + kz.ob + " ohne Beleg · " + kz.theorie + " Theorie";
  }

  function mixHtml(prefix) {
    return '<p class="bt-mix-info" id="' + prefix + '-mix-info">Verschiebe die beiden Griffe, um die Aufgabenarten zu mischen.</p>' +
      '<div class="bt-mix" id="' + prefix + '-mix">' +
        '<div class="bt-mix-leiste" aria-hidden="true"><span class="bt-mix-teil bt-mix-beleg"></span><span class="bt-mix-teil bt-mix-ob"></span><span class="bt-mix-teil bt-mix-theorie"></span></div>' +
        [0, 1].map(function (i) {
          return '<div class="bt-mix-griff bt-mix-griff-' + i + '" role="slider" tabindex="0" data-mix-griff="' + i + '" aria-orientation="horizontal" aria-label="' +
            (i === 0 ? "Erster Griff: Grenze zwischen Belegen und Aufgaben ohne Beleg" : "Zweiter Griff: Grenze zwischen Aufgaben ohne Beleg und Theoriefragen") +
            '" aria-describedby="' + prefix + '-mix-info" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + (i === 0 ? 70 : 90) + '"><span aria-hidden="true">' + (i + 1) + '</span></div>';
        }).join("") +
      '</div>' +
      '<div class="bt-mix-legende" id="' + prefix + '-mix-legende"></div>' +
      '<p class="bt-mix-ergebnis" id="' + prefix + '-mix-ergebnis" aria-live="polite"></p>' +
      '<div class="bt-mix-aktion" id="' + prefix + '-mix-aktion" hidden><span id="' + prefix + '-mix-status"></span>' +
        '<button type="button" class="btn bt-mix-reset" data-mix-reset>Auf 70 : 20 : 10 zurücksetzen</button></div>';
  }

  function mixRender(prefix, st, kz) {
    const box = document.getElementById(prefix + "-mix");
    if (!box) return;
    const m = mixWerte(st);
    const grenzen = [m[0], m[0] + m[1]];
    box.querySelectorAll(".bt-mix-teil").forEach(function (el, i) { el.style.width = m[i] + "%"; });
    box.querySelectorAll("[data-mix-griff]").forEach(function (el, i) {
      const v = grenzen[i];
      el.style.left = "calc(22px + (100% - 44px) * " + (v / 100) + " - 22px)";
      el.setAttribute("aria-valuemin", String(i === 0 ? 0 : grenzen[0]));
      el.setAttribute("aria-valuemax", String(i === 0 ? grenzen[1] : 100));
      el.setAttribute("aria-valuenow", String(v));
      el.setAttribute("aria-valuetext", mixProzentText(m) + (st.mischungAngepasst ? "; im Detail angepasst" : ""));
    });
    document.getElementById(prefix + "-mix-legende").innerHTML = m.map(function (p, i) {
      return '<span><i class="bt-mix-' + MIX_KATS[i] + '" aria-hidden="true"></i>' + (i === 1 ? "Ohne Beleg" : MIX_NAMEN[i]) + " " + p + " %</span>";
    }).join("");
    const erg = document.getElementById(prefix + "-mix-ergebnis");
    erg.textContent = kz.themenAnz ? mixErgebnis(kz) : "Wähle zuerst Themen aus.";

    let abweichung = false;
    if (kz.themenAnz && !st.mischungAngepasst) {
      const ziel = groessterRest(kz.themenAnz, m);
      abweichung = ziel[0] !== kz.beleg || ziel[1] !== kz.ob || ziel[2] !== kz.theorie;
    }
    const aktion = document.getElementById(prefix + "-mix-aktion");
    const standard = m[0] === 70 && m[1] === 20 && m[2] === 10;
    aktion.hidden = !st.mischungAngepasst && standard;
    document.getElementById(prefix + "-mix-status").textContent = st.mischungAngepasst ? "angepasst" : "";
    const info = document.getElementById(prefix + "-mix-info");
    info.textContent = st.mischungAngepasst
      ? "Deine Auswahl unter „Im Detail festlegen“ gilt. Wenn du den Regler verschiebst, wird neu verteilt."
      : abweichung
        ? "Die Verteilung wurde an die verfügbaren Aufgabenarten angepasst."
        : "Verschiebe die beiden Griffe, um die Aufgabenarten zu mischen.";
  }

  function mixBinden(prefix, st, alleThemen, onChange) {
    const panel = document.getElementById(prefix + "-aw-panel");
    const box = document.getElementById(prefix + "-mix");
    if (!panel || !box) return;
    let drag = null;

    function setzen(i, wert) {
      const m = mixWerte(st);
      const old = [m[0], m[0] + m[1]];
      const min = i === 0 ? 0 : old[0];
      const max = i === 0 ? old[1] : 100;
      const v = Math.max(min, Math.min(max, Math.round(wert)));
      if (v === old[i] && !st.mischungAngepasst) return;
      old[i] = v;
      st.mischung = [old[0], old[1] - old[0], 100 - old[1]];
      st.mischungAngepasst = false;
      st.manuellGeaendert = true;
      mixVerteilen(st, alleThemen);
      onChange("");
    }

    box.addEventListener("pointerdown", function (ev) {
      const h = ev.target.closest("[data-mix-griff]");
      if (!h || (ev.pointerType === "mouse" && ev.button !== 0)) return;
      ev.preventDefault();
      h.focus({ preventScroll: true });
      drag = {
        id: ev.pointerId, i: Number(h.dataset.mixGriff), x: ev.clientX,
        start: Number(h.getAttribute("aria-valuenow")),
        width: box.querySelector(".bt-mix-leiste").getBoundingClientRect().width
      };
      box.setPointerCapture(ev.pointerId);
    });
    box.addEventListener("pointermove", function (ev) {
      if (!drag || ev.pointerId !== drag.id || !drag.width) return;
      const delta = (ev.clientX - drag.x) / drag.width * 100;
      if (Math.abs(ev.clientX - drag.x) < 2) return;
      setzen(drag.i, Math.round((drag.start + delta) / 5) * 5);
    });
    function ende(ev) {
      if (drag && ev.pointerId === drag.id) drag = null;
    }
    box.addEventListener("pointerup", ende);
    box.addEventListener("pointercancel", ende);
    box.addEventListener("lostpointercapture", ende);

    box.addEventListener("keydown", function (ev) {
      const h = ev.target.closest("[data-mix-griff]");
      if (!h) return;
      const i = Number(h.dataset.mixGriff);
      const v = Number(h.getAttribute("aria-valuenow"));
      let neu;
      switch (ev.key) {
        case "ArrowRight": case "ArrowUp": neu = v + 5; break;
        case "ArrowLeft": case "ArrowDown": neu = v - 5; break;
        case "PageUp": neu = v + 10; break;
        case "PageDown": neu = v - 10; break;
        case "Home": neu = Number(h.getAttribute("aria-valuemin")); break;
        case "End": neu = Number(h.getAttribute("aria-valuemax")); break;
        default: return;
      }
      ev.preventDefault();
      setzen(i, neu);
    });

    panel.addEventListener("click", function (ev) {
      if (!ev.target.closest("[data-mix-reset]")) return;
      st.mischung = [70, 20, 10];
      st.mischungAngepasst = false;
      st.manuellGeaendert = true;
      mixVerteilen(st, alleThemen);
      onChange("");
      box.querySelector("[data-mix-griff]").focus({ preventScroll: true });
    });
  }

  function zaehlerKarteHtml(prefix, kat, label) {
    return (
      '<div class="bt-aw-karte" data-aw-kat="' + kat + '">' +
        '<div class="bt-aw-ktext">' +
          '<span class="bt-aw-klbl" id="' + prefix + '-aw-lbl-' + kat + '">' + label + '</span>' +
          '<span class="bt-aw-kmax" id="' + prefix + '-aw-max-' + kat + '"></span>' +
        '</div>' +
        '<div class="bt-aw-ctrl">' +
          '<button type="button" class="bt-aw-btn" data-aw-act="' + kat + '" data-aw-d="-1" aria-label="' + label + ': eins weniger">−</button>' +
          '<output class="bt-aw-zahl" id="' + prefix + '-aw-n-' + kat + '" aria-labelledby="' + prefix + '-aw-lbl-' + kat + '">0</output>' +
          '<button type="button" class="bt-aw-btn" data-aw-act="' + kat + '" data-aw-d="1" aria-label="' + label + ': eins mehr">+</button>' +
        '</div>' +
      '</div>'
    );
  }

  function blockHtml(prefix) {
    return (
      '<div class="bt-aw-panel" id="' + prefix + '-aw-panel">' +
        '<div class="bt-aw-kopf">' +
          '<h3 class="bt-aw-titel">Mischung der Aufgaben</h3>' +
          '<span class="bt-aw-stand" id="' + prefix + '-aw-stand"></span>' +
        '</div>' + mixHtml(prefix) +
        '<p class="bt-aw-hinweis" id="' + prefix + '-aw-hinweis" role="status" aria-live="polite" hidden></p>' +
        '<details class="bt-aw-detail" id="' + prefix + '-aw-detail">' +
          '<summary class="bt-aw-detail-sum"><span class="bt-aw-detail-titel">Im Detail festlegen</span></summary>' +
          '<div class="bt-aw-detail-body" id="' + prefix + '-aw-detail-body"><p class="bt-aw-detail-meta" id="' + prefix + '-aw-detail-meta"></p><div id="' + prefix + '-aw-detail-liste"></div></div>' +
        '</details>' +
      '</div>'
    );
  }

  function renderBlock(prefix, st, alleThemen, hinweis) {
    init(st, alleThemen);
    const kz = kennzahlen(st, alleThemen);
    themenKlappenAktualisieren(prefix, kz);
    startLeisteSynchronisieren(); untereLeisteAktualisieren(prefix, st, kz);
    const sel = gewaehlteThemen(st, alleThemen);
    const $i = function (id) { return document.getElementById(id); };
    const panel = $i(prefix + "-aw-panel");
    if (!panel) return kz;

    const stand = $i(prefix + "-aw-stand");
    if (stand) {
      if (!kz.themenAnz) stand.textContent = "Noch keine Themen gewählt";
      else if (kz.gesamt === kz.themenAnz) stand.textContent = kz.themenAnz + (kz.themenAnz === 1 ? " Thema gewählt" : " Themen gewählt") + " · höchstens 1 Aufgabe je Thema";
      else stand.textContent = kz.gesamt + " von " + kz.themenAnz + " gewählten Themen belegt";
    }

    mixRender(prefix, st, kz);
    const werte = { beleg: kz.beleg, ob: kz.ob, theorie: kz.theorie };
    const maxWerte = { beleg: kz.maxBeleg, ob: kz.maxOb, theorie: kz.maxTheorie };
    ["beleg", "ob", "theorie"].forEach(function (kat) {
      const nEl = $i(prefix + "-aw-n-" + kat);
      const mEl = $i(prefix + "-aw-max-" + kat);
      if (nEl) nEl.textContent = String(werte[kat]);
      if (mEl) {
        if (!kz.themenAnz) mEl.textContent = "Erst oben Themen wählen";
        else if (maxWerte[kat] === 0) mEl.textContent = "Bei diesen Themen nicht verfügbar";
        else mEl.textContent = "höchstens " + maxWerte[kat];
      }
      const minus = panel.querySelector('[data-aw-act="' + kat + '"][data-aw-d="-1"]');
      const plus = panel.querySelector('[data-aw-act="' + kat + '"][data-aw-d="1"]');
      if (minus) minus.disabled = werte[kat] <= 0;
      if (plus) plus.classList.toggle("is-grenze", !kz.themenAnz || maxWerte[kat] === 0 || (kat !== "beleg" && werte[kat] >= maxWerte[kat]) || (kat === "beleg" && kz.gesamt >= kz.themenAnz));
    });

    const hEl = $i(prefix + "-aw-hinweis");
    if (hEl) {
      const txt = hinweis || "";
      hEl.hidden = !txt;
      hEl.textContent = txt;
    }

    const meta = $i(prefix + "-aw-detail-meta");
    if (meta) {
      if (!kz.themenAnz) {
        meta.textContent = "Wähle zuerst Themen";
      } else {
        const teile = [];
        if (kz.beleg) teile.push(kz.beleg + (kz.beleg === 1 ? " Beleg" : " Belege"));
        if (kz.ob) teile.push(kz.ob + " ohne Beleg");
        if (kz.theorie) teile.push(kz.theorie + " Theorie");
        meta.textContent = teile.length ? teile.join(" · ") : "Keine Aufgabe aktiv";
      }
    }

    const body = $i(prefix + "-aw-detail-liste");
    if (body) {
      if (!sel.length) {
        body.innerHTML = '<p class="bt-aw-leer">Wähle oben mindestens ein Thema aus. Dann kannst du hier für jedes Thema die Aufgabenart festlegen.</p>';
      } else {
        const pool = kz.pool;
        body.innerHTML = '<div class="bt-aw-dliste">' + sel.map(function (t) {
          const f = faehigkeiten(t, pool);
          const akt = st.auswahl[t.id] || "aus";
          const optionen = f.arten.slice();
          if (akt === "aus") optionen.push("aus");
          const btns = optionen.map(function (art) {
            const aktiv = akt === art;
            return '<button type="button" class="bt-aw-pill' + (aktiv ? " is-aktiv" : "") + '" data-aw-tid="' + esc(t.id) + '" data-aw-art="' + esc(art) + '" aria-pressed="' + (aktiv ? "true" : "false") + '" title="' + esc(ART_LABEL[art] || art) + '">' + esc(ART_KURZ[art] || art) + '</button>';
          }).join("");
          return '<div class="bt-aw-dzeile" data-aw-row="' + esc(t.id) + '">' +
            '<span class="bt-aw-dname">' + esc(t.titel) + '</span>' +
            '<div class="bt-aw-dpills" role="group" aria-label="Aufgabenart für ' + esc(t.titel) + '">' + btns + '</div>' +
          '</div>';
        }).join("") + '</div>';
      }
    }
    return kz;
  }


  const MONATE = ["Jänner","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
  let untereBeobachter = null;

  function untereLeisteErstellen(prefix) {
    const card = document.getElementById(prefix + "-karte");
    const host = document.getElementById("lehrerstart");
    const start = document.getElementById(prefix === "dp" ? "dp-start" : "sa-los");
    if (!card || !host || !start) return;
    let bar = document.getElementById(prefix + "-aw-unten");
    if (bar) return;
    bar = document.createElement("div");
    bar.className = "bt-aw-unten";
    bar.id = prefix + "-aw-unten";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", prefix === "dp" ? "Lernzielkontrolle starten" : "Schularbeit erstellen");
    bar.innerHTML = '<div class="bt-aw-unten-innen"><div class="bt-aw-unten-text"><span class="bt-aw-unten-summe" aria-live="polite"></span>' +
      '<span class="bt-aw-unten-meldung" role="status" hidden></span></div></div>';
    const inside = bar.firstChild;
    const text = inside.querySelector(".bt-aw-unten-text");
    if (prefix === "dp") {
      const h = document.getElementById("dp-start-hinweis");
      if (h) text.appendChild(h);
    } else {
      const h = document.createElement("span");
      h.id = "sa-start-hinweis";
      h.className = "bt-aw-start-hinweis";
      h.hidden = true;
      text.appendChild(h);
      start.setAttribute("aria-describedby", h.id);
      start.addEventListener("click", function (ev) {
        if (start.disabled) { ev.preventDefault(); ev.stopImmediatePropagation(); }
      }, true);
    }
    inside.appendChild(start);
    host.appendChild(bar);

    const meldung = bar.querySelector(".bt-aw-unten-meldung");
    const error = document.getElementById(prefix === "dp" ? "dp-err" : "sa-msg");
    const status = prefix === "sa" ? document.getElementById("sa-status") : null;
    const feedback = function () {
      const errText = error && !error.hidden ? error.textContent.trim() : "";
      const statusText = status ? status.textContent.trim() : "";
      const t = errText || statusText;
      if (meldung.textContent !== t) meldung.textContent = t;
      meldung.hidden = !t;
      meldung.classList.toggle("ist-fehler", !!errText);
    };
    if (untereBeobachter) {
      untereBeobachter.forEach(function (o) { o.disconnect(); });
    }
    untereBeobachter = [];
    const mo = new MutationObserver(feedback);
    [error, status].forEach(function (el) {
      if (el) mo.observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    });
    untereBeobachter.push(mo);
    function abstand() {
      const h = Math.ceil(bar.getBoundingClientRect().height);
      host.style.setProperty("--bt-aw-unten-hoehe", (h + 20) + "px");
      document.documentElement.style.setProperty("--bt-aw-scroll", (h + 12) + "px");
    }
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(abstand);
      ro.observe(bar);
      untereBeobachter.push(ro);
    }
    abstand();
  }

  function untereLeisteAktualisieren(prefix, st, kz) {
    const disabled = !kz.themenAnz || !kz.gesamt;
    if (prefix === "sa") {
      const start = document.getElementById("sa-los");
      if (start) start.disabled = disabled;
    }
    const bar = document.getElementById(prefix + "-aw-unten");
    if (!bar) return;
    const m = document.getElementById(prefix + "-monat-sel");
    const y = document.getElementById(prefix + "-jahr-sel");
    const monat = Number(st.monat || (m && m.value));
    const jahr = st.jahr || (y && y.value);
    const teile = [
      kz.themenAnz + (kz.themenAnz === 1 ? " Thema" : " Themen"),
      kz.beleg + (kz.beleg === 1 ? " Beleg" : " Belege"),
      kz.ob + " ohne Beleg",
      kz.theorie + " Theorie"
    ];
    if (monat >= 1 && monat <= 12) teile.push(MONATE[monat - 1] + " " + jahr);
    const sum = bar.querySelector(".bt-aw-unten-summe");
    const text = teile.join(" · ");
    if (sum.textContent !== text) sum.textContent = text;
    if (prefix === "sa") {
      const h = document.getElementById("sa-start-hinweis");
      h.textContent = !kz.themenAnz ? "Wähle mindestens ein Thema." : !kz.gesamt ? "Wähle mindestens eine Aufgabe." : "";
      h.hidden = !disabled;
    }
  }

  function binden(prefix, st, alleThemen, onChange) {
    const panel = document.getElementById(prefix + "-aw-panel");
    if (!panel) return;
    mixBinden(prefix, st, alleThemen, onChange);
    panel.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-aw-act]");
      if (btn) {
        const res = zaehlerAendern(st, alleThemen, btn.dataset.awAct, Number(btn.dataset.awD));
        onChange(res.hinweis || "");
        return;
      }
      const pill = ev.target.closest("[data-aw-tid][data-aw-art]");
      if (pill) {
        const tid = pill.dataset.awTid, art = pill.dataset.awArt;
        const res = detailSetzen(st, alleThemen, tid, art);
        onChange(res.hinweis || "");
        const wieder = Array.from(panel.querySelectorAll("[data-aw-tid]")).find(function (el) {
          return el.dataset.awTid === tid && el.dataset.awArt === art;
        });
        if (wieder) wieder.focus({ preventScroll: true });
      }
    });
  }

  global.BT_AUSWAHL = {
    OB_RECHNEN_MAP: OB_RECHNEN_MAP,
    OB_EINFACH_TOPICS: OB_EINFACH_TOPICS,
    aktuellerZeitraum: aktuellerZeitraum,
    jahreListe: jahreListe,
    obRechnenTyp: obRechnenTyp,
    hatObEinfach: hatObEinfach,
    theorieEinheitFuerThema: theorieEinheitFuerThema,
    theoriePoolProEinheit: theoriePoolProEinheit,
    faehigkeiten: faehigkeiten,
    init: init,
    vorauswahlAnwenden: vorauswahlAnwenden,
    vorauswahlText: vorauswahlText,
    vorauswahlMitMarkierung: vorauswahlMitMarkierung,
    vorauswahlHinweisHtml: vorauswahlHinweisHtml,
    themenKlappenHtml: themenKlappenHtml,
    themenZuruecksetzen: themenZuruecksetzen,
    untereLeisteErstellen: untereLeisteErstellen, startLeisteSynchronisieren: startLeisteSynchronisieren,
    ausAlterVorlage: ausAlterVorlage,
    mixVerteilen: mixVerteilen,
    mixVorlageLaden: mixVorlageLaden,
    groessterRest: groessterRest,
    kennzahlen: kennzahlen,
    syncAbgeleitet: syncAbgeleitet,
    themaUmschalten: themaUmschalten,
    detailSetzen: detailSetzen,
    zaehlerAendern: zaehlerAendern,
    themenNachArt: themenNachArt,
    blockHtml: blockHtml,
    renderBlock: renderBlock,
    binden: binden
  };
})(typeof window !== "undefined" ? window : globalThis);
