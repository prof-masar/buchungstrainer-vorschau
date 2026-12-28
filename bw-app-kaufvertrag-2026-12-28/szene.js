/* Grätzl-Szene: Wiener Ecklokal „Café & Greißlerei Lindenhof“, Ausbaustufen 0–6 */
(function () {
  const STUFEN = [
    { titel: "Stufe 0", text: "Willkommen im Lindenhof! Hilf Miriam bei den ersten Einkäufen für die Eröffnung." },
    { titel: "Stufe 1", text: "Stark! Die ersten Angebote sind sortiert – das Schild hängt schon über dem Eingang." },
    { titel: "Stufe 2", text: "Der beste Lieferant ist gewählt – die Kaffeebar im Lindenhof steht!" },
    { titel: "Stufe 3", text: "Belege sauber geprüft und richtig bezahlt – die Regale sind gut gefüllt." },
    { titel: "Stufe 4", text: "Verzug souverän gelöst – der Schanigarten vor dem Lindenhof ist bereit!" },
    { titel: "Stufe 5", text: "Mangel professionell geklärt – drinnen läuft jetzt alles wie am Schnürchen." },
    { titel: "Stufe 6", text: "Geschafft! Das Grätzl-Café Lindenhof blüht auf – du hast Bereich 2 komplett gemeistert." }
  ];

  function fensterOben(x, y) {
    return '<g>' +
      '<rect x="' + (x - 5) + '" y="' + (y - 8) + '" width="50" height="8" rx="2" fill="#efe2cc" stroke="#b89a72"/>' +
      '<rect x="' + x + '" y="' + y + '" width="40" height="64" rx="3" fill="#f7f0e2" stroke="#b89a72" stroke-width="2"/>' +
      '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="32" height="56" fill="#9fb8c9"/>' +
      '<rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="14" height="56" fill="#b7ccda"/>' +
      '<line x1="' + (x + 20) + '" y1="' + (y + 4) + '" x2="' + (x + 20) + '" y2="' + (y + 60) + '" stroke="#f7f0e2" stroke-width="2"/>' +
      '<line x1="' + (x + 4) + '" y1="' + (y + 32) + '" x2="' + (x + 36) + '" y2="' + (y + 32) + '" stroke="#f7f0e2" stroke-width="2"/>' +
      '<rect x="' + (x - 4) + '" y="' + (y + 64) + '" width="48" height="5" fill="#efe2cc" stroke="#b89a72"/>' +
      '</g>';
  }

  function person(x, y, farbe, haut, haar, skala) {
    const s = skala || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="62" rx="16" ry="4" fill="rgba(60,40,20,.18)"/>' +
      '<rect x="-11" y="26" width="22" height="34" rx="8" fill="' + farbe + '"/>' +
      '<rect x="-8" y="56" width="6" height="8" rx="2" fill="#3b2a22"/>' +
      '<rect x="2" y="56" width="6" height="8" rx="2" fill="#3b2a22"/>' +
      '<circle cx="0" cy="14" r="11" fill="' + haut + '"/>' +
      '<path d="M-11 13 Q-10 -1 0 -1 Q10 -1 11 13 Q6 6 0 6 Q-6 6 -11 13Z" fill="' + haar + '"/>' +
      '</g>';
  }

  function sitzendePerson(x, y, farbe, haut, haar) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="-10" y="18" width="20" height="22" rx="7" fill="' + farbe + '"/>' +
      '<rect x="-10" y="36" width="22" height="6" rx="3" fill="#3b2a22"/>' +
      '<circle cx="0" cy="8" r="9" fill="' + haut + '"/>' +
      '<path d="M-9 7 Q-8 -4 0 -4 Q8 -4 9 7 Q5 1 0 1 Q-5 1 -9 7Z" fill="' + haar + '"/>' +
      '</g>';
  }

  function bistroStuhl(x, y) {
    return '<g stroke="#3f5a3b" stroke-width="2.5" fill="none">' +
      '<path d="M' + x + ' ' + y + ' q0 -16 8 -16 q8 0 8 16"/>' +
      '<line x1="' + (x + 1) + '" y1="' + y + '" x2="' + (x - 1) + '" y2="' + (y + 18) + '"/>' +
      '<line x1="' + (x + 15) + '" y1="' + y + '" x2="' + (x + 17) + '" y2="' + (y + 18) + '"/>' +
      '<line x1="' + x + '" y1="' + (y + 8) + '" x2="' + (x + 16) + '" y2="' + (y + 8) + '"/>' +
      '</g><ellipse cx="' + (x + 8) + '" cy="' + y + '" rx="9" ry="3" fill="#6f8a66" stroke="#3f5a3b" stroke-width="1.5"/>';
  }

  function bistroTisch(x, y) {
    return '<g>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="26" ry="6" fill="#f4ead8" stroke="#8a6a45" stroke-width="2"/>' +
      '<line x1="' + x + '" y1="' + (y + 4) + '" x2="' + x + '" y2="' + (y + 34) + '" stroke="#5a4636" stroke-width="3"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 35) + '" rx="12" ry="3" fill="#5a4636"/>' +
      '<rect x="' + (x - 5) + '" y="' + (y - 10) + '" width="8" height="7" rx="2" fill="#fff" stroke="#8a6a45"/>' +
      '</g>';
  }

  function blumenkasten(x, y, w) {
    let blumen = "";
    for (let i = 8; i < w - 4; i += 12) {
      blumen += '<circle cx="' + (x + i) + '" cy="' + (y - 4) + '" r="6" fill="#6f8f5f"/>' +
        '<circle cx="' + (x + i + 3) + '" cy="' + (y - 9) + '" r="3.5" fill="' + (i % 24 === 8 ? "#d9667a" : "#f0b84a") + '"/>';
    }
    return '<g>' + blumen + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="14" rx="2" fill="#9a6a3e" stroke="#6e4726" stroke-width="1.5"/></g>';
  }

  function svg() {
    let o = "";
    o += '<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="szene-svg-titel" id="szene-svg">';
    o += '<title id="szene-svg-titel">Straßenansicht des Grätzl-Cafés und der Greißlerei Lindenhof in der Lindengasse, 1070 Wien</title>';
    o += '<defs>' +
      '<linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9cf"/><stop offset="1" stop-color="#f6d9b0"/></linearGradient>' +
      '<linearGradient id="fassade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dcb8"/><stop offset="1" stop-color="#e6c99c"/></linearGradient>' +
      '<linearGradient id="innen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a36"/><stop offset="1" stop-color="#4a3124"/></linearGradient>' +
      '<linearGradient id="innenHell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dcb2"/><stop offset="1" stop-color="#d9b585"/></linearGradient>' +
      '<pattern id="markise" width="28" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#5f7a5a"/><rect x="14" width="14" height="10" fill="#fbf5ea"/></pattern>' +
      '<clipPath id="schaufensterLinks"><rect x="118" y="262" width="196" height="128" rx="3"/></clipPath>' +
      '<clipPath id="schaufensterRechts"><rect x="486" y="262" width="196" height="128" rx="3"/></clipPath>' +
      '</defs>';

    // Himmel, Nachbarhäuser
    o += '<rect width="800" height="520" fill="url(#himmel)"/>';
    o += '<circle cx="720" cy="60" r="30" fill="#f7cf7a" opacity=".8"/>';
    o += '<g fill="#e9d3b3" opacity=".9"><rect x="0" y="70" width="80" height="360"/><rect x="720" y="50" width="80" height="380"/></g>';
    o += '<g fill="#cdb38c">' +
      '<rect x="14" y="100" width="22" height="40"/><rect x="46" y="100" width="22" height="40"/><rect x="14" y="170" width="22" height="40"/><rect x="46" y="170" width="22" height="40"/>' +
      '<rect x="734" y="84" width="22" height="40"/><rect x="766" y="84" width="22" height="40"/><rect x="734" y="154" width="22" height="40"/><rect x="766" y="154" width="22" height="40"/></g>';

    // Altbau-Fassade
    o += '<rect x="80" y="34" width="640" height="396" fill="url(#fassade)" stroke="#b08d5e" stroke-width="2"/>';
    o += '<rect x="70" y="22" width="660" height="20" rx="3" fill="#efe0c4" stroke="#b08d5e" stroke-width="2"/>';
    o += '<rect x="76" y="42" width="648" height="6" fill="#d9bb8c"/>';
    // Gesimse
    o += '<rect x="80" y="128" width="640" height="7" fill="#e0c294"/>';
    o += '<rect x="80" y="222" width="640" height="9" fill="#dcbd8e"/>';
    // Fenster 1. und 2. Stock
    [120, 220, 320, 440, 540, 640].forEach(function (x) { o += fensterOben(x, 56); o += fensterOben(x, 146); });
    // Fassaden-Ornamente
    o += '<g fill="#d8b888" opacity=".7"><circle cx="400" cy="92" r="9"/><circle cx="400" cy="182" r="9"/></g>';

    // Erdgeschoß-Sockel
    o += '<rect x="80" y="231" width="640" height="199" fill="#5a3b2a"/>';
    o += '<rect x="86" y="236" width="628" height="8" fill="#6e4a35"/>';

    // Schaufenster-Rahmen
    o += '<rect x="110" y="254" width="212" height="144" rx="4" fill="#3e6b5a" stroke="#2c4d40" stroke-width="2"/>';
    o += '<rect x="478" y="254" width="212" height="144" rx="4" fill="#3e6b5a" stroke="#2c4d40" stroke-width="2"/>';
    // Innenraum (Grundzustand dunkel-warm)
    o += '<rect x="118" y="262" width="196" height="128" fill="url(#innen)"/>';
    o += '<rect x="486" y="262" width="196" height="128" fill="url(#innen)"/>';

    // Stufe 5: warmes Licht im Innenraum
    o += '<g class="ebene" data-ab="5"><rect x="118" y="262" width="196" height="128" fill="url(#innenHell)"/><rect x="486" y="262" width="196" height="128" fill="url(#innenHell)"/></g>';

    // Boden innen
    o += '<rect x="118" y="370" width="196" height="20" fill="#7a5436"/>';
    o += '<rect x="486" y="370" width="196" height="20" fill="#7a5436"/>';

    // Stufe 0: Umzugskartons
    o += '<g class="ebene nur0" data-nur="0" clip-path="url(#schaufensterLinks)">' +
      '<rect x="140" y="330" width="46" height="40" fill="#c69a63" stroke="#8a6536" stroke-width="2"/>' +
      '<line x1="163" y1="330" x2="163" y2="370" stroke="#e8d3a8" stroke-width="4"/>' +
      '<rect x="190" y="342" width="38" height="28" fill="#d2a872" stroke="#8a6536" stroke-width="2"/>' +
      '<rect x="150" y="304" width="34" height="26" fill="#d2a872" stroke="#8a6536" stroke-width="2"/>' +
      '</g>';
    o += '<g class="ebene nur0" data-nur="0" clip-path="url(#schaufensterRechts)">' +
      '<rect x="560" y="326" width="50" height="44" fill="#c69a63" stroke="#8a6536" stroke-width="2"/>' +
      '<line x1="585" y1="326" x2="585" y2="370" stroke="#e8d3a8" stroke-width="4"/>' +
      '<rect x="614" y="344" width="36" height="26" fill="#d2a872" stroke="#8a6536" stroke-width="2"/>' +
      '</g>';

    // Stufe 2: Espressomaschine + Kaffeesäcke (linkes Fenster)
    o += '<g class="ebene" data-ab="2" clip-path="url(#schaufensterLinks)">' +
      '<rect x="126" y="338" width="186" height="12" rx="2" fill="#8a5a34"/>' +
      '<rect x="130" y="350" width="178" height="22" fill="#6e4527"/>' +
      '<g>' +
      '<rect x="150" y="300" width="70" height="38" rx="4" fill="#c9ced3" stroke="#7c858c" stroke-width="2"/>' +
      '<rect x="150" y="296" width="70" height="8" rx="2" fill="#9aa3aa"/>' +
      '<rect x="160" y="312" width="12" height="10" rx="2" fill="#3b2a22"/>' +
      '<rect x="196" y="312" width="12" height="10" rx="2" fill="#3b2a22"/>' +
      '<circle cx="185" cy="308" r="4" fill="#b08a3e"/>' +
      '<rect x="162" y="324" width="9" height="7" fill="#fff"/>' +
      '<rect x="198" y="324" width="9" height="7" fill="#fff"/>' +
      '<circle cx="185" cy="290" r="16" fill="#ffe6a3" opacity=".55"/>' +
      '</g>' +
      '<g class="dampf" stroke="#fff" stroke-width="2" fill="none" opacity=".7"><path d="M166 292 q-3 -6 0 -10"/><path d="M203 292 q3 -6 0 -10"/></g>' +
      // Kaffeesäcke
      '<path d="M236 370 q-4 -30 14 -34 q18 4 14 34Z" fill="#b58a52" stroke="#7a5436" stroke-width="2"/>' +
      '<path d="M266 370 q-4 -26 12 -30 q16 4 12 30Z" fill="#c69a63" stroke="#7a5436" stroke-width="2"/>' +
      '<ellipse cx="250" cy="338" rx="10" ry="4" fill="#8a6536"/>' +
      '<circle cx="250" cy="356" r="5" fill="#5a3b2a"/>' +
      '</g>';

    // Stufe 3: Feinkost-Vitrine & Regale (rechtes Fenster) + erster Gast
    o += '<g class="ebene" data-ab="3" clip-path="url(#schaufensterRechts)">' +
      // Regal
      '<rect x="560" y="272" width="116" height="98" fill="#8a5a34" stroke="#5e3b20" stroke-width="2"/>' +
      '<rect x="564" y="276" width="108" height="90" fill="#a9744a"/>' +
      '<line x1="564" y1="306" x2="672" y2="306" stroke="#5e3b20" stroke-width="3"/>' +
      '<line x1="564" y1="336" x2="672" y2="336" stroke="#5e3b20" stroke-width="3"/>' +
      // Gläser
      '<rect x="570" y="284" width="12" height="20" rx="2" fill="#e8b44a"/><rect x="586" y="286" width="12" height="18" rx="2" fill="#c9533f"/><rect x="602" y="282" width="12" height="22" rx="2" fill="#d98b3a"/>' +
      // Kaffeepackungen
      '<rect x="622" y="282" width="14" height="22" rx="2" fill="#4a2f23"/><rect x="640" y="282" width="14" height="22" rx="2" fill="#5f7a5a"/><rect x="656" y="284" width="12" height="20" rx="2" fill="#b08a3e"/>' +
      '<rect x="570" y="312" width="14" height="22" rx="2" fill="#5f7a5a"/><rect x="588" y="314" width="14" height="20" rx="2" fill="#4a2f23"/><rect x="606" y="312" width="14" height="22" rx="2" fill="#b08a3e"/>' +
      '<rect x="626" y="316" width="12" height="18" rx="2" fill="#c9533f"/><rect x="642" y="312" width="12" height="22" rx="2" fill="#e8b44a"/><rect x="658" y="314" width="12" height="20" rx="2" fill="#fbf5ea"/>' +
      '<rect x="570" y="344" width="14" height="20" rx="2" fill="#b08a3e"/><rect x="588" y="342" width="14" height="22" rx="2" fill="#5f7a5a"/><rect x="606" y="346" width="14" height="18" rx="2" fill="#4a2f23"/>' +
      // Vitrine mit Gebäck
      '<rect x="492" y="326" width="62" height="44" rx="3" fill="#d7ecf0" stroke="#7c9aa3" stroke-width="2" opacity=".95"/>' +
      '<path d="M498 346 q6 -8 12 0Z" fill="#d9a04a"/><path d="M514 346 q6 -8 12 0Z" fill="#c98a3a"/><path d="M530 346 q6 -8 12 0Z" fill="#d9a04a"/>' +
      '<circle cx="506" cy="358" r="5" fill="#e8c27a"/><circle cx="522" cy="358" r="5" fill="#b5651d"/><circle cx="538" cy="358" r="5" fill="#e8c27a"/>' +
      '<line x1="492" y1="350" x2="554" y2="350" stroke="#7c9aa3" stroke-width="1.5"/>' +
      '</g>';
    o += '<g class="ebene" data-ab="3" clip-path="url(#schaufensterLinks)">' + person(290, 306, "#7a5a8a", "#f1c9a5", "#3b2a22", 0.9) + '</g>';

    // Stufe 5: Pendelleuchten, Kreidetafel, Tobias
    o += '<g class="ebene" data-ab="5" clip-path="url(#schaufensterLinks)">' +
      '<line x1="160" y1="262" x2="160" y2="280" stroke="#2e1d15" stroke-width="2"/><path d="M148 280 h24 l-5 10 h-14Z" fill="#b08a3e"/><circle cx="160" cy="294" r="4" fill="#ffe08a"/>' +
      '<line x1="230" y1="262" x2="230" y2="276" stroke="#2e1d15" stroke-width="2"/><path d="M218 276 h24 l-5 10 h-14Z" fill="#b08a3e"/><circle cx="230" cy="290" r="4" fill="#ffe08a"/>' +
      '<circle cx="160" cy="294" r="18" fill="#ffe6a3" opacity=".35"/><circle cx="230" cy="290" r="18" fill="#ffe6a3" opacity=".35"/>' +
      '</g>';
    o += '<g class="ebene" data-ab="5" clip-path="url(#schaufensterRechts)">' +
      '<line x1="520" y1="262" x2="520" y2="276" stroke="#2e1d15" stroke-width="2"/><path d="M508 276 h24 l-5 10 h-14Z" fill="#b08a3e"/><circle cx="520" cy="290" r="4" fill="#ffe08a"/>' +
      '<circle cx="520" cy="290" r="18" fill="#ffe6a3" opacity=".35"/>' +
      // Kreidetafel
      '<rect x="494" y="270" width="58" height="46" rx="2" fill="#2f3b33" stroke="#8a5a34" stroke-width="3"/>' +
      '<text x="523" y="286" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#f7f0e2">Heute</text>' +
      '<line x1="502" y1="294" x2="544" y2="294" stroke="#f7f0e2" stroke-width="1.5"/>' +
      '<line x1="502" y1="301" x2="538" y2="301" stroke="#f7f0e2" stroke-width="1.5"/>' +
      '<line x1="502" y1="308" x2="542" y2="308" stroke="#f7f0e2" stroke-width="1.5"/>' +
      // Tobias hinter der Theke, winkt
      '<g transform="translate(628 300)">' +
      '<rect x="-12" y="22" width="24" height="30" rx="7" fill="#fbf5ea" stroke="#b9a483"/>' +
      '<rect x="-12" y="30" width="24" height="22" rx="4" fill="#5f7a5a"/>' +
      '<circle cx="0" cy="12" r="10" fill="#e8b88f"/>' +
      '<path d="M-10 10 Q-9 -2 0 -2 Q9 -2 10 10 Q5 4 0 4 Q-5 4 -10 10Z" fill="#5a3a22"/>' +
      '<path d="M11 26 Q22 18 20 6" stroke="#e8b88f" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="20" cy="5" r="4" fill="#e8b88f"/>' +
      '<text x="0" y="66" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9" font-weight="700" fill="#3e2a1c">Tobias</text>' +
      '</g>' +
      '</g>';

    // Spiegelungen in den Scheiben
    o += '<g fill="#fff" opacity=".18"><polygon points="124,262 160,262 124,330"/><polygon points="492,262 528,262 492,330"/></g>';

    // Eingangstür
    o += '<rect x="336" y="254" width="128" height="176" rx="4" fill="#3e6b5a" stroke="#2c4d40" stroke-width="2"/>';
    o += '<rect x="346" y="264" width="108" height="166" fill="#2f5547"/>';
    o += '<rect x="354" y="272" width="42" height="92" rx="2" fill="#a9c3cf" stroke="#d9e6ea" stroke-width="2"/>';
    o += '<rect x="404" y="272" width="42" height="92" rx="2" fill="#a9c3cf" stroke="#d9e6ea" stroke-width="2"/>';
    o += '<rect x="354" y="372" width="42" height="50" rx="2" fill="#3e6b5a" stroke="#d9e6ea" stroke-width="1.5"/>';
    o += '<rect x="404" y="372" width="42" height="50" rx="2" fill="#3e6b5a" stroke="#d9e6ea" stroke-width="1.5"/>';
    o += '<circle cx="394" cy="372" r="3" fill="#d8b45a"/><circle cx="406" cy="372" r="3" fill="#d8b45a"/>';
    o += '<rect x="330" y="428" width="140" height="6" fill="#cfc3b0"/>';

    // Stufe 0: Schildfläche leer (angedeutet)
    o += '<g class="ebene nur0" data-nur="0"><rect x="318" y="196" width="164" height="34" rx="3" fill="none" stroke="#b08d5e" stroke-width="2" stroke-dasharray="6 5"/></g>';

    // Stufe 1: Markise + Holzschild
    o += '<g class="ebene" data-ab="1">' +
      '<path d="M100 236 L700 236 L716 262 L84 262 Z" fill="url(#markise)" stroke="#4a6346" stroke-width="2"/>' +
      '<path d="M84 262 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0 q10 14 20 0" fill="#fbf5ea" stroke="#4a6346" stroke-width="1.5"/>' +
      '<rect x="312" y="192" width="176" height="40" rx="4" fill="#8a5a34" stroke="#5e3b20" stroke-width="3"/>' +
      '<rect x="318" y="197" width="164" height="30" rx="2" fill="none" stroke="#c69a63" stroke-width="1.5"/>' +
      '<text x="400" y="209" text-anchor="middle" font-family="Georgia,serif" font-size="12" font-weight="700" fill="#fbe9cf">Café &amp; Greißlerei</text>' +
      '<text x="400" y="224" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#fbe9cf" letter-spacing="1">Lindenhof</text>' +
      '</g>';

    // Stufe 6: Wimpelkette
    o += '<g class="ebene" data-ab="6">';
    o += '<path d="M96 170 Q400 214 704 170" fill="none" stroke="#5a4636" stroke-width="2"/>';
    const farben = ["#d9667a", "#f0b84a", "#5f7a5a", "#fbf5ea", "#b08a3e"];
    for (let i = 0; i < 20; i++) {
      const x = 110 + i * 30;
      const t = (x - 96) / 608;
      const y = 170 + 44 * (1 - Math.pow(2 * t - 1, 2)) * 0.98 + 0;
      o += '<polygon points="' + x + ',' + y.toFixed(1) + ' ' + (x + 20) + ',' + (y + 1).toFixed(1) + ' ' + (x + 10) + ',' + (y + 22).toFixed(1) + '" fill="' + farben[i % farben.length] + '" stroke="#5a4636" stroke-width=".8"/>';
    }
    o += '</g>';

    // Gehsteig und Straße
    o += '<rect x="0" y="430" width="800" height="46" fill="#d8cfc2"/>';
    o += '<g stroke="#c3b8a8" stroke-width="1.5"><line x1="0" y1="452" x2="800" y2="452"/><line x1="60" y1="430" x2="60" y2="452"/><line x1="160" y1="452" x2="160" y2="476"/><line x1="260" y1="430" x2="260" y2="452"/><line x1="360" y1="452" x2="360" y2="476"/><line x1="460" y1="430" x2="460" y2="452"/><line x1="560" y1="452" x2="560" y2="476"/><line x1="660" y1="430" x2="660" y2="452"/><line x1="760" y1="452" x2="760" y2="476"/></g>';
    o += '<rect x="0" y="476" width="800" height="44" fill="#8d8a86"/>';
    o += '<rect x="0" y="476" width="800" height="4" fill="#b5b0a8"/>';
    // Straßenbahnschienen
    o += '<g stroke="#6f6c68" stroke-width="2"><line x1="0" y1="494" x2="800" y2="494"/><line x1="0" y1="506" x2="800" y2="506"/></g>';

    // Linde links
    o += '<g><rect x="40" y="330" width="12" height="104" rx="3" fill="#6e4a2c"/>' +
      '<circle cx="46" cy="300" r="40" fill="#6f8f5f"/><circle cx="22" cy="322" r="26" fill="#7d9c6a"/><circle cx="70" cy="320" r="28" fill="#63824f"/>' +
      '<circle cx="46" cy="280" r="24" fill="#83a370"/></g>';
    // Hausnummer
    o += '<rect x="470" y="262" width="0" height="0"/>';
    o += '<g><rect x="92" y="404" width="0" height="0"/></g>';
    o += '<g transform="translate(326 262)"><rect x="-2" y="0" width="0" height="0"/></g>';
    o += '<g><rect x="338" y="240" width="0" height="0"/></g>';

    // Stufe 4: Schanigarten
    o += '<g class="ebene" data-ab="4">' +
      '<rect x="96" y="436" width="236" height="38" rx="4" fill="#cdbfa6" opacity=".7"/>' +
      '<rect x="470" y="436" width="236" height="38" rx="4" fill="#cdbfa6" opacity=".7"/>' +
      blumenkasten(100, 440, 70) + blumenkasten(262, 440, 66) +
      blumenkasten(474, 440, 66) + blumenkasten(632, 440, 70) +
      bistroStuhl(150, 440) + bistroTisch(196, 446) + bistroStuhl(226, 440) +
      bistroStuhl(524, 440) + bistroTisch(570, 446) + bistroStuhl(600, 440) +
      '</g>';

    // Stufe 6: Gäste im Schanigarten
    o += '<g class="ebene" data-ab="6">' +
      sitzendePerson(158, 420, "#c9533f", "#f1c9a5", "#3b2a22") +
      sitzendePerson(234, 420, "#3f6b8a", "#c68b62", "#1f1a17") +
      sitzendePerson(532, 420, "#d9a04a", "#f1c9a5", "#8a5a2a") +
      sitzendePerson(608, 420, "#6f8f5f", "#8d5a3b", "#2b2118") +
      person(400, 392, "#b08a3e", "#f1c9a5", "#4a2f23", 0.95) +
      '</g>';

    // Stufe 6: Abzeichen
    o += '<g class="ebene" data-ab="6" transform="translate(716 392)">' +
      '<circle r="44" fill="#b08a3e" stroke="#7a5d24" stroke-width="3"/>' +
      '<circle r="36" fill="#f3e6c4" stroke="#7a5d24" stroke-width="1.5" stroke-dasharray="3 3"/>' +
      '<text y="-8" text-anchor="middle" font-family="Georgia,serif" font-size="12" font-weight="700" fill="#4a2f23">Kaufvertrag-</text>' +
      '<text y="8" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#4a2f23">Profi</text>' +
      '<text y="24" text-anchor="middle" font-size="13" fill="#7a5d24">★</text>' +
      '</g>';

    o += '</svg>';
    return o;
  }

  function setzen(stufe) {
    const root = document.getElementById("szene-svg");
    if (!root) return;
    root.querySelectorAll(".ebene").forEach(function (g) {
      let sichtbar;
      if (g.hasAttribute("data-nur")) sichtbar = stufe === 0;
      else sichtbar = stufe >= Number(g.getAttribute("data-ab"));
      g.classList.toggle("aus", !sichtbar);
    });
    root.setAttribute("data-stufe", String(stufe));
  }

  window.GraetzlSzene = { STUFEN: STUFEN, svg: svg, setzen: setzen };
})();
