/* Themenauswahl Lehrkraft + Beamer. Nur Darstellung. Speichern und Server bleiben unverändert. */
(function () {
  "use strict";
  var BIOME = [
    { name: "Markt", bg: "#eef8e8", kopf: "#d7efc8", rand: "#4f8a3a", monster: "beleg-kobold", ids: ["qs-01", "qs-02", "qs-03", "qs-04"] },
    { name: "Hafen", bg: "#e8f3fb", kopf: "#cfe6f6", rand: "#2d6f9e", monster: "rabatt-rabe", ids: ["qs-05", "qs-06", "qs-07", "qs-08", "qs-09", "qs-10", "qs-11"] },
    { name: "Bank", bg: "#fff6df", kopf: "#f6e4ad", rand: "#a67c1a", monster: "karten-krake", ids: ["qs-12", "qs-13", "qs-14", "qs-15", "qs-16"] },
    { name: "Mahnung", bg: "#fdeee6", kopf: "#f6d3c2", rand: "#b85a32", monster: "skonto-drache", ids: ["qs-17", "qs-18", "qs-19", "qs-20"] },
    { name: "Amt", bg: "#f3eefb", kopf: "#e0d4f4", rand: "#6d4ea0", monster: "kassa-golem", ids: ["qs-22", "qs-23", "qs-24", "qs-25", "qs-26", "qs-27", "qs-28"] },
    { name: "Lager", bg: "#f6efe4", kopf: "#e8d7bc", rand: "#8a6232", monster: "bilanz-boss", ids: ["qs-29", "qs-30", "qs-31", "qs-32", "qs-33", "qs-34", "qs-35"] },
    { name: "Zitadelle", bg: "#eef4f4", kopf: "#d5e4e3", rand: "#2f6f73", monster: "bilanz-koloss", ids: ["qs-36"] }
  ];
  var biomVon = {};
  BIOME.forEach(function (b, i) { b.ids.forEach(function (id) { biomVon[id] = i; }); });

  var fgBasis = null;
  var fgSchmutzig = false;

  function text(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }

  function freigabeStand() {
    var ids = [];
    document.querySelectorAll('#lsfg-liste input[name="lsfg"]').forEach(function (c) { if (c.checked) ids.push(c.value); });
    var ord = [];
    try { ord = (window.LS_THEMEN_ORD && LS_THEMEN_ORD.holen) ? LS_THEMEN_ORD.holen() : []; } catch (e) { ord = []; }
    return JSON.stringify({ ids: ids, ord: ord });
  }

  function dirtyZeigen() {
    var d = document.getElementById("ta-dirty");
    if (d) d.hidden = !fgSchmutzig;
    document.querySelectorAll("#lehrerstart .ta-speichern").forEach(function (b) {
      b.classList.toggle("ta-offen", fgSchmutzig);
    });
  }

  function freigabePruefen() {
    if (fgBasis === null) return;
    fgSchmutzig = freigabeStand() !== fgBasis;
    dirtyZeigen();
  }

  function markerText(zeile) {
    var nameEl = zeile.querySelector(".ls-th-boss-name");
    var name = text(nameEl);
    var lab = zeile.querySelector(".ls-th-boss-lab");
    if (!lab) return;
    var img = lab.querySelector("img");
    var art = zeile.classList.contains("ls-th-tfzeile") ? "Theorie" : "Boss";
    var satz = art === "Theorie"
      ? " öffnet sich nach den Themen darüber"
      : " prüft die Themen darüber";
    if (!name || name === "entfällt") satz = " entfällt";
    lab.textContent = "";
    if (img) { img.width = 28; img.height = 28; lab.appendChild(img); }
    var t = document.createElement("span");
    t.textContent = art + ": " + (name || "entfällt") + satz;
    lab.appendChild(t);
    zeile.setAttribute("aria-hidden", "false");
  }

  function freigabe() {
    var liste = document.getElementById("lsfg-liste");
    if (!liste || liste.dataset.ta === "1") return;
    liste.dataset.ta = "1";
    liste.classList.add("ta-liste");
    var nr = 0;
    [].slice.call(liste.children).forEach(function (z) {
      if (!z.classList || !z.classList.contains("ls-th-zeile")) return;
      if (z.classList.contains("ls-th-tfzeile") || z.classList.contains("ls-th-bosszeile")) {
        markerText(z);
        z.querySelectorAll("[data-th-grip],[data-th-move]").forEach(function (el) { el.setAttribute("tabindex", "-1"); });
        return;
      }
      nr++;
      var lab = z.querySelector(".ls-th-lab");
      if (lab && !z.querySelector(".ta-nr")) {
        var n = document.createElement("span");
        n.className = "ta-nr";
        n.setAttribute("aria-hidden", "true");
        n.textContent = String(nr);
        var inp = lab.querySelector("input");
        if (inp) inp.insertAdjacentElement("afterend", n); else lab.insertBefore(n, lab.firstChild);
      }
      var griff = z.querySelector(".ls-th-griff");
      if (griff) {
        griff.setAttribute("aria-hidden", "false");
        griff.setAttribute("role", "button");
        griff.setAttribute("tabindex", "0");
        var titel = text(lab && lab.querySelector("span:not(.ta-nr)"));
        griff.setAttribute("aria-label", titel + " verschieben. Pfeiltasten nach oben oder unten.");
        griff.addEventListener("keydown", function (ev) {
          if (ev.key !== "ArrowUp" && ev.key !== "ArrowDown") return;
          ev.preventDefault();
          var dir = ev.key === "ArrowUp" ? "-1" : "1";
          var btn = z.querySelector('[data-th-move="' + dir + '"]');
          if (btn && !btn.disabled) btn.click();
          setTimeout(function () {
            var g2 = document.querySelector('#lsfg-liste [data-th-grip="' + griff.dataset.thGrip + '"]');
            if (g2) g2.focus();
          }, 0);
        });
      }
    });

    var hinweis = document.querySelector("#lsfg-form .ls-th-ord-hinweis");
    if (hinweis) {
      hinweis.textContent = "Häkchen = freigegeben. Ziehen ändert die Reihenfolge.";
      hinweis.classList.add("ta-erklaerung");
    }
    var werk = document.querySelector("#lsfg-form .lsfg-schnell");
    if (werk && !document.getElementById("ta-dirty")) {
      var d = document.createElement("span");
      d.id = "ta-dirty";
      d.className = "ta-dirty";
      d.setAttribute("role", "status");
      d.textContent = "Ungespeicherte Änderungen";
      d.hidden = true;
      werk.appendChild(d);
    }
    document.querySelectorAll("#lsfg-ok, #lsfg-ok-oben").forEach(function (b) {
      b.classList.add("ta-speichern");
      if (b.id === "lsfg-ok-oben") b.textContent = "Speichern";
    });
    if (fgBasis === null) fgBasis = freigabeStand();
    dirtyZeigen();
  }

  function themaId(li) {
    if (li.dataset.lwId) return li.dataset.lwId;
    var b = li.querySelector("[data-thema]");
    if (b) return b.dataset.thema;
    if (li.dataset.dpT) return li.dataset.dpT;
    if (li.dataset.sa) return li.dataset.sa;
    return "";
  }

  function istAn(li) {
    if (li.classList.contains("sa-zeile")) return li.classList.contains("sa-aktiv") || li.getAttribute("aria-pressed") === "true";
    return li.classList.contains("an") || li.getAttribute("aria-pressed") === "true";
  }

  function klickThema(li) {
    var b = li.querySelector(".ls-lw-wahl");
    if (b) { b.click(); return; }
    li.click();
  }

  function gewaehltZahl(wurzel) {
    var n = 0;
    wurzel.querySelectorAll(".ls-lw-stn").forEach(function (li) { if (istAn(li)) n++; });
    return n;
  }

  function zahlAktualisieren(karte) {
    var z = gewaehltZahl(karte);
    var t = z + (z === 1 ? " Thema gewählt" : " Themen gewählt");
    karte.querySelectorAll(".ta-anzahl, .ta-weiter-zahl").forEach(function (el) { el.textContent = t; });
    karte.querySelectorAll(".ta-gebiet").forEach(function (g) {
      var alle = [].slice.call(g.querySelectorAll(".ls-lw-stn"));
      var an = alle.filter(istAn).length;
      var zz = g.querySelector(".ta-gebiet-zahl");
      if (zz) zz.textContent = an + "/" + alle.length;
      var kopf = g.querySelector(".ta-gebiet-kopf");
      if (kopf) kopf.setAttribute("aria-pressed", an === alle.length && alle.length ? "true" : "false");
    });
  }

  function weiterKnopf() {
    return document.getElementById("ls-los")
      || document.getElementById("leb-hue-klasse")
      || document.getElementById("dp-start")
      || document.querySelector("#lehrerstart .btn.primary");
  }

  function weiterLeiste(karte) {
    if (karte.querySelector(".ta-weiter")) return;
    var btn = weiterKnopf();
    var leiste = document.createElement("div");
    leiste.className = "ta-weiter";
    var z = document.createElement("span");
    z.className = "ta-weiter-zahl";
    leiste.appendChild(z);
    if (btn) {
      var klon = btn.cloneNode(true);
      klon.removeAttribute("id");
      klon.classList.add("ta-weiter-knopf");
      klon.addEventListener("click", function () { btn.click(); });
      leiste.appendChild(klon);
      if (window.BT_AUSWAHL && BT_AUSWAHL.untereLeisteErstellen && karte.closest("#dp-karte, #sa-karte")) klon.remove();
    }
    karte.appendChild(leiste);
  }

  function leiste(karte) {
    if (karte.querySelector(".ta-leiste")) return;
    var l = document.createElement("div");
    l.className = "ta-leiste";
    var alle = document.createElement("button");
    alle.type = "button"; alle.className = "btn"; alle.textContent = "Alle";
    var keine = document.createElement("button");
    keine.type = "button"; keine.className = "btn"; keine.textContent = "Keine";
    var zahl = document.createElement("span");
    zahl.className = "ta-anzahl"; zahl.setAttribute("role", "status");
    alle.addEventListener("click", function () {
      [].slice.call(karte.querySelectorAll(".ls-lw-stn")).forEach(function (li) { if (!istAn(li)) klickThema(li); });
      setTimeout(function () { zahlAktualisieren(karte); }, 0);
    });
    keine.addEventListener("click", function () {
      [].slice.call(karte.querySelectorAll(".ls-lw-stn")).forEach(function (li) { if (istAn(li)) klickThema(li); });
      setTimeout(function () { zahlAktualisieren(karte); }, 0);
    });
    l.appendChild(alle); l.appendChild(keine); l.appendChild(zahl);
    var prev = karte.querySelector(".ls-lw-preview") || karte;
    prev.insertBefore(l, prev.firstChild);
  }

  function raster(karte) {
    var bahn = karte.querySelector(".ls-lw-bahn");
    if (!bahn || bahn.dataset.ta === "1") return;
    bahn.dataset.ta = "1";
    karte.classList.add("ta-wahl");
    var kinder = [].slice.call(bahn.children);
    var gruppen = [];
    var aktuell = null;
    var rest = [];
    kinder.forEach(function (li) {
      if (li.classList.contains("ls-lw-stn")) {
        var id = themaId(li);
        var bi = biomVon.hasOwnProperty(id) ? biomVon[id] : 6;
        if (!aktuell || aktuell.bi !== bi) {
          aktuell = { bi: bi, themen: [], extra: [] };
          gruppen.push(aktuell);
        }
        aktuell.themen.push(li);
      } else if (aktuell) {
        aktuell.extra.push(li);
      } else {
        rest.push(li);
      }
    });
    var rasterEl = document.createElement("div");
    rasterEl.className = "ta-raster";
    gruppen.forEach(function (g) {
      var b = BIOME[g.bi] || BIOME[6];
      var box = document.createElement("section");
      box.className = "ta-gebiet";
      box.style.setProperty("--ta-bg", b.bg);
      box.style.setProperty("--ta-kopf", b.kopf);
      box.style.setProperty("--ta-rand", b.rand);
      var kopf = document.createElement("button");
      kopf.type = "button";
      kopf.className = "ta-gebiet-kopf";
      kopf.setAttribute("aria-pressed", "false");
      var img = document.createElement("img");
      img.src = "monster/" + b.monster + ".webp";
      img.alt = "";
      img.width = 32; img.height = 32;
      var nm = document.createElement("span");
      nm.textContent = b.name;
      var zz = document.createElement("span");
      zz.className = "ta-gebiet-zahl";
      kopf.appendChild(img); kopf.appendChild(nm); kopf.appendChild(zz);
      kopf.setAttribute("aria-label", b.name + ": alle Themen dieses Gebiets wählen oder abwählen");
      kopf.addEventListener("click", function () {
        var lis = [].slice.call(box.querySelectorAll(".ls-lw-stn"));
        var alleAn = lis.length && lis.every(istAn);
        lis.forEach(function (li) { if (alleAn ? istAn(li) : !istAn(li)) klickThema(li); });
        setTimeout(function () { zahlAktualisieren(karte); }, 0);
      });
      var chips = document.createElement("div");
      chips.className = "ta-chips";
      g.themen.forEach(function (li) { chips.appendChild(li); });
      g.extra.forEach(function (li) { chips.appendChild(li); });
      box.appendChild(kopf);
      box.appendChild(chips);
      rasterEl.appendChild(box);
    });
    if (karte.classList.contains("ta-einzeln")) {
      // Nur die Themen selbst; Bereiche bleiben für Screenreader benannt.
      [].slice.call(rasterEl.querySelectorAll(".ta-gebiet")).forEach(function (box) {
        var bName = box.querySelector(".ta-gebiet-kopf > span");
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", bName ? text(bName) : "");
        box.querySelectorAll(".ta-gebiet-kopf").forEach(function (k) { k.remove(); });
        [].slice.call(box.querySelector(".ta-chips").children).forEach(function (li) {
          if (!li.classList.contains("ls-lw-stn")) li.remove();
        });
      });
      rest.length = 0;
    }
    rest.forEach(function (li) { rasterEl.appendChild(li); });
    bahn.appendChild(rasterEl);
    leiste(karte);
    const seite=document.getElementById("ls-themen-seite");
    const leisteEl=karte.querySelector(".ta-leiste");
    if (seite && leisteEl && !leisteEl.contains(seite)) leisteEl.appendChild(seite);
    else if (!seite) weiterLeiste(karte);
    zahlAktualisieren(karte);
    karte.addEventListener("click", function () { setTimeout(function () { zahlAktualisieren(karte); }, 0); });
    if (karte.classList.contains("ta-einzeln")) {
      karte.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") setTimeout(function () { zahlAktualisieren(karte); }, 0);
      });
    }
  }

  function auswahl() {
    document.querySelectorAll("#lehrerstart .ls-lw-wahlkarte").forEach(function (karte) {
      if (!karte.querySelector(".ls-lw-wahlweg")) return;
      raster(karte);
    });
  }

  function lauf() {
    if (document.getElementById("lsfg-liste")) freigabe();
    else if (!document.getElementById("lsfg-form")) { fgBasis = null; fgSchmutzig = false; }
    auswahl();
  }

  document.addEventListener("change", function (ev) {
    if (ev.target && ev.target.name === "lsfg") setTimeout(freigabePruefen, 0);
  }, true);
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest("#lsfg-alle,#lsfg-keine,[data-th-sort-reset],[data-th-move],[data-th-grip]");
    if (t) setTimeout(freigabePruefen, 30);
    if (ev.target && ev.target.closest && ev.target.closest("#lsfg-ok,#lsfg-ok-oben")) {
      setTimeout(function () { fgBasis = null; fgSchmutzig = false; }, 0);
    }
  }, true);

  var geplant = false;
  var mo = new MutationObserver(function () {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(function () { geplant = false; lauf(); });
  });
  function start() {
    mo.observe(document.body, { childList: true, subtree: true });
    lauf();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
