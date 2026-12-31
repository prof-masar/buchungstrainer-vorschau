/* Nur für die Vorschau (bt-beamer-vorteil-2026-12-30): öffnet jede geänderte Ansicht direkt mit Beispieldaten. */
(function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const demo = (params.get("demo") || "").toLowerCase();
  if (!demo) return;

  function ersteBelegAufgabe() {
    if (typeof DATA !== "object" || !DATA || !Array.isArray(DATA.aufgaben)) return null;
    return DATA.aufgaben.find(a => a && a.beleg && Array.isArray(a.loesung) && a.loesung.length >= 3) || DATA.aufgaben[0];
  }

  // Mock fetch nur für ?demo=live-auswertung (kein Server-Kontakt in der Vorschau)
  if (demo === "live-auswertung") {
    const origFetch = window.fetch.bind(window);
    window.fetch = function (url, opts) {
      const u = String(url || "");
      if (u.indexOf("klasse.php") >= 0 || u.indexOf("sitzung.php") >= 0) {
        const a = ersteBelegAufgabe();
        const fid = a ? a.id : "E1-01";
        const f2 = (typeof DATA === "object" && DATA && DATA.aufgaben && DATA.aufgaben[1]) ? DATA.aufgaben[1].id : fid;
        const payload = {
          ok: true,
          code: "LIVE-DEMO",
          offen: true,
          phase: "abschluss",
          aktuell: fid,
          dabei: 18,
          teilnehmer: 18,
          zu_wenige: false,
          faelle: [fid, f2],
          reihe: [fid, f2],
          statistik: {
            [fid]: {
              abgegeben: 18,
              erster: 11,
              spaeter: 3,
              falsch: 4,
              von: 18,
              fehler: { konto: 5, seite: 3 }
            }
          },
          stats: {
            [fid]: {
              abgegeben: 18,
              erster: 11,
              spaeter: 3,
              falsch: 4,
              von: 18,
              fehler: { konto: 5, seite: 3 }
            }
          }
        };
        return Promise.resolve(new Response(JSON.stringify(payload), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }));
      }
      return origFetch(url, opts);
    };
  }

  function starteDemo() {
    if (demo === "lzk-halbe-punkte" || demo === "lzk-ohne-punkte") {
      if (!window.BEMA || typeof lsDigitalePruefungOeffnen !== "function") return setTimeout(starteDemo, 80);
      const modus = demo === "lzk-ohne-punkte" ? "ohne" : "eigen";
      S.lsDP = null;
      lsDigitalePruefungOeffnen();
      Object.assign(S.lsDP, { punkte: modus, n: { "qs-01": 2 }, obCount: 1, obEinfach: 1, theorie: 1,
        eigenPunkte: { beleg2: "2,5", beleg3: "3,5", beleg4: "4,5", obRechnen: "5", obEinfach: "2,5", theorie: "1,5" } });
      renderDigitalePruefung();
      // Nur das selbstständige Testen erzeugt hier die Beispielaufgaben; kein Serverzugriff.
      const hub = LS_HUB.status;
      LS_HUB.status = "";
      renderDigitalePruefung();
      document.getElementById("dp-selbst").click();
      LS_HUB.status = hub;
      if (!S.dp) return;
      const payload = dpKlassePayloadBauen({ code: "2AHW-DEMO", klasseId: 999, klasseName: "2AHW (Beispiel)",
        titel: "Lernzielkontrolle · 2AHW (Beispiel)", firmaInfo: S.dp.firmaInfo, items: S.dp.items, punkteModus: modus });
      S.dp = null;
      const stats = { abgaben: 10, gesperrt: false, zuWenige: false, schnittPunkte: 12.5, schnittProzent: 78,
        aufgaben: payload.items.map((it, i) => ({ idx: i, richtig: i === 1 ? 0 : 10, abgaben: 10, punkteSumme: i === 1 ? 0 : 10 * it.punkte })) };
      S.dpKlasse = { payload, apiAktiv: true, pruefungId: 999, apiToken: null,
        ablauf: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
        aufbewahrungBis: new Date(Date.now() + 23 * 3600 * 1000).toISOString(),
        beendet: true, beendetAm: new Date().toISOString(), sortModus: "nummer", hinweis: "", stats };
      S.lehrerScreen = "dp-klasse";
      renderDpKlasseLive();
      return;
    }
    if (demo === "lzk-zusammenstellen" || demo === "lzk-punkte" || demo === "schularbeit-zusammenstellen") {
      if (demo === "schularbeit-zusammenstellen") lsSchularbeitOeffnen();
      else lsDigitalePruefungOeffnen();
      if (demo === "lzk-punkte" || demo === "schularbeit-zusammenstellen") {
        const sel = demo === "lzk-punkte" ? '[data-dp-t="qs-36"]' : '[data-sa="qs-36"]';
        const t = document.querySelector(sel);
        if (t) t.click();
        if (demo === "lzk-punkte") {
          const setze = (id, wert) => { const e = document.getElementById(id); e.value = wert; e.dispatchEvent(new Event("change", { bubbles: true })); };
          setze("dp-ob-sel", "1"); setze("dp-ob-einfach-sel", "1"); setze("dp-tf-sel", "1");
          setze("dp-punkte-sel", "eigen");
        }
        const h = document.getElementById(demo === "lzk-punkte" ? "dp-punkte-sel" : "sa-punkte");
        if (h) setTimeout(() => h.scrollIntoView({ block: "center" }), 200);
      }
      return;
    }
    if (demo === "beleg") {
      if (typeof DATA !== "object" || !DATA || !DATA.aufgaben || typeof starte !== "function") {
        return setTimeout(starteDemo, 80);
      }
      const liste = DATA.aufgaben.filter(a => a && a.beleg && Array.isArray(a.loesung) && a.loesung.length >= 3).slice(0, 5);
      if (!liste.length) return;
      S.lehrerModus = "solo";
      S.lehrerScreen = "klasse";
      starte(liste.map(a => a.id));
      return;
    }

    if (demo === "duell") {
      if (!window.BT_THEORIEFRAGEN || !window.BT_LKD_API || !window.BT_LKD_API.start) {
        return setTimeout(starteDemo, 80);
      }
      BT_LKD_API.start("1");
      // Deterministische Single-Choice-Frage für reproduzierbare Vorher-Nachher-Vergleiche
      const d = BT_LKD_API.state && BT_LKD_API.state();
      if (d && Array.isArray(d.liste)) {
        const sc = d.liste.filter(q => q && q.typ === "sc").sort((a, b) => String(a.id || a.frage).localeCompare(String(b.id || b.frage)));
        if (sc.length) {
          d.liste = sc.concat(d.liste.filter(q => !q || q.typ !== "sc"));
          d.i = 0;
          d.geloest = false;
          d.aufgedeckt = false;
          // Neu rendern durch 0-Schritt-Aufruf oder direkten Start
          const nxt = document.getElementById("lkd-ov");
          if (nxt) {
            d.i = d.liste.length - 1;
            BT_LKD_API.naechsteFrage();
          }
        }
      }
      return;
    }

    if (demo === "live-auswertung") {
      if (!window.LIVE || typeof DATA !== "object" || !DATA || !DATA.aufgaben) {
        return setTimeout(starteDemo, 80);
      }
      const a = ersteBelegAufgabe();
      if (!a) return;
      const f2 = DATA.aufgaben[1] ? DATA.aufgaben[1].id : a.id;
      LIVE.uebernehmen({
        code: "LIVE-DEMO",
        token: "demo-token",
        plan: [a.id, f2],
        modus: "live",
        titel: "Gemeinsam üben · Wareneinkauf",
        klasse: { id: 999, name: "2AHW (Beispiel)", status: "gebunden" },
        start: new Date().toISOString(),
        begonnen: true
      });
      LIVE.direktLos().then(() => {
        setTimeout(() => {
          const b = document.getElementById("lkabschl");
          if (b) b.click(); else LIVE.oeffnen();
        }, 120);
      });
      return;
    }


    if (demo === "ohne-beleg") {
      if (typeof DATA !== "object" || !DATA || !DATA.aufgaben || typeof starte !== "function") return setTimeout(starteDemo, 80);
      const liste = DATA.aufgaben.filter(a => a && !(a.beleg || a.zusatzbeleg) && a.typ !== "qs0" && Array.isArray(a.loesung) && a.loesung.length >= 2).slice(0, 4);
      if (!liste.length) return;
      S.bmModus = "ohne";
      S.lehrerModus = "solo";
      S.lehrerScreen = "klasse";
      starte(liste.map(a => a.id));
      return;
    }

    if (demo === "lzk-ohne-beleg") {
      if (!window.BEMA || typeof dpKlassePayloadBauen !== "function" || typeof renderDpKlasseLive !== "function" || typeof dpAufgabeBeamerOeffnen !== "function") return setTimeout(starteDemo, 80);
      const obs = (BEMA.OHNE_BELEG_THEMEN || []).slice(0, 2).map(t => ({ id: t.id, titel: t.titel, n: 1 }));
      const pack = BEMA.schularbeitErzeugen({ punkteModus: "jefall", punkteJeFall: 3, themen: [], ohneBeleg: obs, theorieAnzahl: 0, schwierigkeit: "mittel", sprache: "einfach", seed: 20261230 });
      const grp = (pack && pack.gruppen && pack.gruppen[0]) || pack || {};
      const items = (grp.ohneBeleg || []).map((ob, idx) => ({
        art: "ob", titel: "Ohne Beleg " + (idx + 1), punkte: 3, text: ob.text || ob.angabe || "",
        konten: dpKontenListe(ob.loesung || [], ob.ablenker || [], ob.einheit, ob),
        loesung: (ob.loesung || []).map(l => ({ seite: l.seite, konto: String(l.konto), betrag: Number(l.betrag) })),
        ans: { Soll: [{ konto: "", betrag: "" }], Haben: [{ konto: "", betrag: "" }] }
      }));
      if (!items.length) return;
      const payload = dpKlassePayloadBauen({ code: "2AHW-DEMO", klasseId: 999, klasseName: "2AHW (Beispiel)", titel: "Lernzielkontrolle · 2AHW (Beispiel)", firmaInfo: grp.firmaInfo || pack.firmaInfo || null, items });
      const abgaben = 18;
      S.dpKlasse = { payload, apiAktiv: true, pruefungId: 999, apiToken: null, ablauf: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
        aufbewahrungBis: new Date(Date.now() + 23 * 3600 * 1000).toISOString(), beendet: true, beendetAm: new Date().toISOString(), sortModus: "schwer", hinweis: "",
        stats: { abgaben, gesperrt: false, zuWenige: false, schnittPunkte: 4.1, schnittProzent: 68, aufgaben: payload.items.map((it, i) => ({ idx: i, richtig: 10, abgaben, punkteSumme: 36 })) } };
      S.lehrerScreen = "dp-klasse";
      renderDpKlasseLive();
      setTimeout(() => dpAufgabeBeamerOeffnen(0), 120);
      return;
    }

    if (demo === "lzk-beleg" || demo === "lzk-theorie") {
      if (!window.BEMA || typeof dpKlassePayloadBauen !== "function" || typeof renderDpKlasseLive !== "function" || typeof dpAufgabeBeamerOeffnen !== "function") {
        return setTimeout(starteDemo, 80);
      }
      const alle = typeof lsSaThemen === "function" ? lsSaThemen().filter(t => t.typIds && t.typIds.length) : [];
      const gewaehlt = alle.slice(0, 2).map(t => ({ id: t.id, titel: t.titel, n: 1, typIds: t.typIds }));
      const pack = BEMA.schularbeitErzeugen({
        punkteModus: "jefall",
        punkteJeFall: 3,
        themen: gewaehlt,
        ohneBeleg: [],
        theorieAnzahl: 1,
        schwierigkeit: "mittel",
        sprache: "einfach",
        theorieSprache: "einfach",
        seed: 20261230
      });
      const grp = (pack && pack.gruppen && pack.gruppen[0]) || pack || { faelle: [], fragen: [] };
      const items = [];
      (grp.faelle || []).forEach((f, idx) => {
        const fall = f.fall || f, auf = f.aufgabe || fall;
        items.push({
          art: "beleg", titel: "Beleg " + (idx + 1), punkte: 3,
          fall, aufgabe: auf, typId: fall.geschaeftstyp_id || auf.id || "",
          beleg: auf.beleg || fall.beleg || null, zusatzbeleg: auf.zusatzbeleg || null,
          text: auf.text || fall.angabe || "",
          konten: dpKontenListe(fall.loesung || auf.loesung || [], auf.ablenker || [], auf.einheit != null ? auf.einheit : fall.einheit, fall),
          loesung: (auf.loesung || fall.loesung || []).map(l => ({ seite: l.seite, konto: String(l.konto), betrag: Number(l.betrag) })),
          ans: { Soll: [{ konto: "", betrag: "" }], Haben: [{ konto: "", betrag: "" }], ak: { afa: "", bw: "" } }
        });
      });
      (grp.fragen || []).forEach((q, idx) => {
        items.push({ art: "theorie", titel: "Theoriefrage " + (idx + 1), punkte: 1, q, ans: { val: "", map: {} } });
      });
      const payload = dpKlassePayloadBauen({
        code: "2AHW-DEMO",
        klasseId: 999,
        klasseName: "2AHW (Beispiel)",
        titel: "Lernzielkontrolle · 2AHW (Beispiel)",
        firmaInfo: grp.firmaInfo || pack.firmaInfo || null,
        items
      });
      const abgaben = 18;
      const aufgabenStats = payload.items.map((it, i) => ({
        idx: i, richtig: i === 0 ? 11 : 14, abgaben, punkteSumme: (it.punkte || 3) * (i === 0 ? 12 : 14)
      }));
      S.dpKlasse = {
        payload,
        apiAktiv: true,
        pruefungId: 999,
        apiToken: null,
        ablauf: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
        aufbewahrungBis: new Date(Date.now() + 23 * 3600 * 1000).toISOString(),
        beendet: true,
        beendetAm: new Date().toISOString(),
        sortModus: "schwer",
        hinweis: "",
        stats: { abgaben, gesperrt: false, zuWenige: false, schnittPunkte: 5.2, schnittProzent: 74, aufgaben: aufgabenStats }
      };
      S.lehrerScreen = "dp-klasse";
      renderDpKlasseLive();
      const zielIdx = demo === "lzk-theorie"
        ? Math.max(0, payload.items.findIndex(x => x.art === "theorie"))
        : 0;
      setTimeout(() => dpAufgabeBeamerOeffnen(zielIdx), 120);
      return;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(starteDemo, 150));
  else setTimeout(starteDemo, 150);
})();
