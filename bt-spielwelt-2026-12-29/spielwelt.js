/* Buchungstrainer Spielwelt-Vorschau: Stil-Umschalter (Variante A / Variante B) */
(function () {
  var KEY = "bt_spielwelt_variante";
  function liesVariante() {
    try {
      var p = new URLSearchParams(location.search).get("variante");
      if (p === "a" || p === "b") return p;
      var s = sessionStorage.getItem(KEY);
      if (s === "a" || s === "b") return s;
    } catch (e) {}
    return "a";
  }
  function setzeVariante(v, pushUrl) {
    v = (v === "b") ? "b" : "a";
    var h = document.documentElement;
    h.classList.remove("sw-a", "sw-b");
    h.classList.add("sw-" + v);
    try { sessionStorage.setItem(KEY, v); } catch (e) {}
    if (pushUrl) {
      try {
        var u = new URL(location.href);
        u.searchParams.set("variante", v);
        history.replaceState(null, "", u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    var btns = document.querySelectorAll(".sw-bar-btn[data-sw]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].dataset.sw === v ? "true" : "false");
    }
    requestAnimationFrame(function () {
      window.dispatchEvent(new Event("resize"));
    });
  }
  function baueLeiste() {
    if (document.getElementById("sw-bar")) return;
    if (new URLSearchParams(location.search).get("ohne_leiste") === "1") return;
    var bar = document.createElement("nav");
    bar.id = "sw-bar";
    bar.className = "sw-bar";
    bar.setAttribute("aria-label", "Vorschau-Stil wählen");
    bar.innerHTML = '<span class="sw-bar-lbl">Vorschau:</span>'
      + '<button type="button" class="sw-bar-btn" data-sw="a" aria-pressed="false">Variante A · Spielwelt-Biome</button>'
      + '<button type="button" class="sw-bar-btn" data-sw="b" aria-pressed="false">Variante B · 3D-Brettspiel</button>';
    bar.addEventListener("click", function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest(".sw-bar-btn[data-sw]") : null;
      if (b) setzeVariante(b.dataset.sw, true);
    });
    document.body.insertBefore(bar, document.body.firstChild);
    setzeVariante(liesVariante(), false);
  }
  setzeVariante(liesVariante(), false);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", baueLeiste);
  else baueLeiste();
})();
