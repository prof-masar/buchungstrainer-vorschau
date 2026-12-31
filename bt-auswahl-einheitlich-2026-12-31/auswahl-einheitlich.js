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
      syncAbgeleitet(st, alleThemen);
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

  function themaUmschalten(st, alleThemen, topicId, maxGesamt) {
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

  function detailSetzen(st, alleThemen, topicId, neueArt) {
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
          '<h3 class="bt-aw-titel">Anzahl der Aufgaben</h3>' +
          '<span class="bt-aw-stand" id="' + prefix + '-aw-stand" aria-live="polite"></span>' +
        '</div>' +
        '<div class="bt-aw-grid" role="group" aria-label="Anzahl nach Aufgabenart">' +
          zaehlerKarteHtml(prefix, "beleg", "Belege") +
          zaehlerKarteHtml(prefix, "ob", "Aufgaben ohne Beleg") +
          zaehlerKarteHtml(prefix, "theorie", "Theoriefragen") +
        '</div>' +
        '<p class="bt-aw-hinweis" id="' + prefix + '-aw-hinweis" role="status" aria-live="polite" hidden></p>' +
        '<details class="bt-aw-detail" id="' + prefix + '-aw-detail">' +
          '<summary class="bt-aw-detail-sum">' +
            '<span class="bt-aw-detail-titel">Im Detail festlegen</span>' +
            '<span class="bt-aw-detail-meta" id="' + prefix + '-aw-detail-meta"></span>' +
          '</summary>' +
          '<div class="bt-aw-detail-body" id="' + prefix + '-aw-detail-body"></div>' +
        '</details>' +
      '</div>'
    );
  }

  function renderBlock(prefix, st, alleThemen, hinweis) {
    init(st, alleThemen);
    const kz = kennzahlen(st, alleThemen);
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

    const body = $i(prefix + "-aw-detail-body");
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

  function binden(prefix, st, alleThemen, onChange) {
    const panel = document.getElementById(prefix + "-aw-panel");
    if (!panel) return;
    panel.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-aw-act]");
      if (btn) {
        const res = zaehlerAendern(st, alleThemen, btn.dataset.awAct, Number(btn.dataset.awD));
        onChange(res.hinweis || "");
        return;
      }
      const pill = ev.target.closest("[data-aw-tid][data-aw-art]");
      if (pill) {
        const res = detailSetzen(st, alleThemen, pill.dataset.awTid, pill.dataset.awArt);
        onChange(res.hinweis || "");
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
    ausAlterVorlage: ausAlterVorlage,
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
