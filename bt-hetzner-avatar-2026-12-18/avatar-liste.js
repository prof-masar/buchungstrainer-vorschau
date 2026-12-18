/* =====================================================================
   FESTE AVATAR-PSEUDONYME (OeAD-/DSGVO-konform, keine freie Texteingabe)
   Gemeinsam genutzt von index.html (Schülerseite) und beamer.html (Lehreransicht).
   Jede Kennung passt zu /^[a-z0-9][a-z0-9_-]{1,31}$/.
   ===================================================================== */
window.BT_AVATARE = (function () {
  "use strict";
  const LISTE = [
    { id: "flinker-fuchs", name: "Flinker Fuchs", icon: "🦊" },
    { id: "schlaue-eule", name: "Schlaue Eule", icon: "🦉" },
    { id: "mutiger-otter", name: "Mutiger Otter", icon: "🦦" },
    { id: "ruhiger-baer", name: "Ruhiger Bär", icon: "🐻" },
    { id: "wacher-falke", name: "Wacher Falke", icon: "🦅" },
    { id: "sonniger-igel", name: "Sonniger Igel", icon: "🦔" },
    { id: "flotter-dachs", name: "Flotter Dachs", icon: "🦡" },
    { id: "kluger-luchs", name: "Kluger Luchs", icon: "🐱" },
    { id: "treuer-wolf", name: "Treuer Wolf", icon: "🐺" },
    { id: "froher-specht", name: "Froher Specht", icon: "🐦" },
    { id: "sanfter-hirsch", name: "Sanfter Hirsch", icon: "🦌" },
    { id: "bunter-eisvogel", name: "Bunter Eisvogel", icon: "🦜" },
    { id: "flinkes-eichhoernchen", name: "Flinkes Eichhörnchen", icon: "🐿️" },
    { id: "starker-biber", name: "Starker Biber", icon: "🦫" },
    { id: "munterer-delfin", name: "Munterer Delfin", icon: "🐬" },
    { id: "heller-schwan", name: "Heller Schwan", icon: "🦢" },
    { id: "stiller-koala", name: "Stiller Koala", icon: "🐨" },
    { id: "rascher-gepard", name: "Rascher Gepard", icon: "🐆" },
    { id: "klare-gams", name: "Klare Gams", icon: "🐐" },
    { id: "tapferer-pinguin", name: "Tapferer Pinguin", icon: "🐧" },
    { id: "fleissige-biene", name: "Fleißige Biene", icon: "🐝" },
    { id: "freier-adler", name: "Freier Adler", icon: "🪶" },
    { id: "milde-schildkroete", name: "Milde Schildkröte", icon: "🐢" },
    { id: "heiterer-panda", name: "Heiterer Panda", icon: "🐼" }
  ];
  const MAP = Object.create(null);
  LISTE.forEach(a => { MAP[a.id] = a; });
  function gueltig(id) { return typeof id === "string" && !!MAP[id]; }
  function nachId(id) { return (typeof id === "string" && MAP[id]) || { id: String(id || ""), name: String(id || "Avatar"), icon: "✨" }; }
  function stufeText(s) { return s === "leicht" ? "Leicht" : s === "schwer" ? "Schwer" : "Mittel"; }
  return { LISTE, gueltig, nachId, stufeText };
})();
