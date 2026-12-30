/* Nur für die Vorschau (bt-lernzielkontrolle-2026-12-30): erzeugt eine realistische Beispiel-Auswertung mit echten Belegen aus BEMA. */
(function () {
  const params = new URLSearchParams(location.search);
  const demo = (params.get("demo") || "").toLowerCase();
  if (!demo) return;

  function demoBauen() {
    if (!window.BEMA || typeof dpKlassePayloadBauen !== "function" || typeof renderDpKlasseLive !== "function") {
      return setTimeout(demoBauen, 80);
    }
    const alle = typeof lsSaThemen === "function" ? lsSaThemen().filter(t => t.typIds && t.typIds.length) : [];
    const gewaehlt = alle.slice(0, 4).map(t => ({ id: t.id, titel: t.titel, n: 1, typIds: t.typIds }));
    const obList = (BEMA.OHNE_BELEG_THEMEN || []).slice(0, 1).map(t => ({ id: t.id, titel: t.titel, n: 1 }));
    const pack = BEMA.schularbeitErzeugen({
      punkteModus: "jefall",
      punkteJeFall: 3,
      themen: gewaehlt,
      ohneBeleg: obList,
      theorieAnzahl: 1,
      schwierigkeit: "mittel",
      sprache: "einfach",
      theorieSprache: "einfach",
      seed: 20261230
    });
    const grp = (pack && pack.gruppen && pack.gruppen[0]) || pack || { faelle: [], ohneBeleg: [], fragen: [] };
    const items = [];
    (grp.faelle || []).forEach((f, idx) => {
      const fall = f.fall || f;
      const auf = f.aufgabe || fall;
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
    (grp.ohneBeleg || []).forEach((ob, idx) => {
      items.push({
        art: "ob", titel: "Ohne Beleg " + (idx + 1), punkte: 3,
        text: ob.text || ob.angabe || "",
        konten: dpKontenListe(ob.loesung || [], ob.ablenker || [], ob.einheit, ob),
        loesung: (ob.loesung || []).map(l => ({ seite: l.seite, konto: String(l.konto), betrag: Number(l.betrag) })),
        ans: { Soll: [{ konto: "", betrag: "" }], Haben: [{ konto: "", betrag: "" }] }
      });
    });
    (grp.fragen || []).forEach((q, idx) => {
      items.push({ art: "theorie", titel: "Theoriefrage " + (idx + 1), punkte: 1, q, ans: { val: "", map: {} } });
    });

    const info = {
      code: "2AHW-DEMO",
      klasseId: 999,
      klasseName: "2AHW (Beispiel)",
      titel: "Lernzielkontrolle · 2AHW (Beispiel)",
      firmaInfo: grp.firmaInfo || pack.firmaInfo || null,
      items
    };
    const payload = dpKlassePayloadBauen(info);
    const abgaben = 18;
    const profil = [
      { richtig: 16, punkteSumme: 49.5 },
      { richtig: 12, punkteSumme: 39.0 },
      { richtig: 6, punkteSumme: 21.6 },
      { richtig: 15, punkteSumme: 46.8 },
      { richtig: 9, punkteSumme: 28.8 },
      { richtig: 14, punkteSumme: 14.0 }
    ];
    const aufgabenStats = payload.items.map((it, i) => {
      const p = profil[i] || { richtig: 12, punkteSumme: (it.punkte || 3) * 12 };
      const maxS = abgaben * (it.punkte || 1);
      return { idx: i, richtig: p.richtig, abgaben, punkteSumme: Math.min(maxS, p.punkteSumme) };
    });
    const sumP = aufgabenStats.reduce((s, a) => s + a.punkteSumme, 0);
    const schnittPunkte = +(sumP / abgaben).toFixed(1);
    const schnittProzent = Math.round((schnittPunkte / (payload.maxPunkte || 1)) * 100);
    const aufbewBis = new Date(Date.now() + 23 * 3600 * 1000).toISOString();

    if (demo === "hub") {
      LS_HUB.status = "ok";
      LS_HUB.klassen = [{ id: 999, name: "2AHW (Beispiel)", hinweis: "2AHW-DEMO", themen: null }];
      LS_HUB.wahl = 999;
      S.lehrerScreen = "hub";
      renderLehrerHub();
      return;
    }

    const istLaufend = demo === "laufend";
    S.dpKlasse = {
      payload,
      apiAktiv: true,
      pruefungId: 999,
      apiToken: null,
      ablauf: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
      aufbewahrungBis: aufbewBis,
      beendet: !istLaufend,
      beendetAm: istLaufend ? null : new Date().toISOString(),
      sortModus: "schwer",
      hinweis: "",
      stats: istLaufend
        ? { abgaben: 11, gesperrt: true, zuWenige: false, aufgaben: [] }
        : { abgaben, gesperrt: false, zuWenige: false, schnittPunkte, schnittProzent, aufgaben: aufgabenStats }
    };
    dpSpeichern(S.dpKlasse);
    S.lehrerScreen = "dp-klasse";
    renderDpKlasseLive();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(demoBauen, 150));
  else setTimeout(demoBauen, 150);
})();
