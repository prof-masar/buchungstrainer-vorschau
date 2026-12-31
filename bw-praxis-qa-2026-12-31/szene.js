/* Wiener Grätzl-Café & Greißlerei Lindenhof – Inline-SVG (Stufen 0–6) + Stations-Icons */
window.GraetzlSzene = window.BW_SZENE = (function () {
  const STUFEN = [
    { nr: 0, titel: "Leeres Lokal", text: "Lindengasse 42 wartet auf die Eröffnung. Hilf Miriam bei den ersten Einkäufen!" },
    { nr: 1, titel: "Markise & Schild", text: "Das Messingschild hängt und die Wiener Markise leuchtet – die Angebote sind geprüft." },
    { nr: 2, titel: "Espressomaschine", text: "Frischer Bio-Espresso dampft im Schaufenster – das beste Angebot ist bestellt!" },
    { nr: 3, titel: "Gebäckvitrine & Tresen", text: "Rechnung geprüft, Skonto genützt: Kipferl und Gugelhupf füllen die Vitrine." },
    { nr: 4, titel: "Wiener Schanigarten", text: "Tischchen, grüne Stühle und Olivenbäumchen laden im Grätzl zum Verweilen ein." },
    { nr: 5, titel: "Qualitätssiegel & Gäste", text: "Bio & Fair geprüft, die Kreidetafel steht draußen – die ersten Stammgäste sitzen schon." },
    { nr: 6, titel: "Volles Grätzl-Café", text: "Lichterkette, Blumenkästen und Online-Abholung: Der Lindenhof blüht auf!" }
  ];


  const NEU = {
    1: { badge: "Neu im Lindenhof: Messingschild & Wiener Markise!", text: "Neu im Lindenhof: das Messingschild „Lindenhof“ und die Wiener Markise." },
    2: { badge: "Neu im Lindenhof: Espressomaschine & Kaffeesäcke!", text: "Neu im Lindenhof: die Espressomaschine und die Kaffeesäcke im Schaufenster." },
    3: { badge: "Neu im Lindenhof: Kassa & Tresen!", text: "Neu im Lindenhof: die Kassa und der Tresen." },
    4: { badge: "Neu im Lindenhof: Brioches-Vitrine & Schanigarten!", text: "Neu im Lindenhof: die Brioches-Vitrine und die Wiener Schanigarten-Tischchen." },
    5: { badge: "Neu im Lindenhof: Profi-Kaffeemühle & Qualitätssiegel!", text: "Neu im Lindenhof: die neue Profi-Kaffeemühle, das Qualitätssiegel und die ersten Stammgäste." },
    6: { badge: "Neu im Lindenhof: Online-Abholung, Blumenkästen & Lichterkette!", text: "Neu im Lindenhof: das Online-Abholschild, die Blumenkästen und die Lichterkette." }
  };

  const ICONS = {
    logo: '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true" fill="none">' +
      '<path d="M6 12h15v7a7.5 7.5 0 0 1-15 0v-7z" fill="#f7ead6" stroke="#e2b96f" stroke-width="1.8"/>' +
      '<path d="M21 14h2.5a3 3 0 0 1 0 6H21" stroke="#e2b96f" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M10.5 8.5c0-1.5 1.5-1.8 1.5-3.2M15 8.5c0-1.5 1.5-1.8 1.5-3.2" stroke="#e2b96f" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M4.5 27.5h18" stroke="#e2b96f" stroke-width="1.8" stroke-linecap="round"/></svg>',
    1: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<rect x="9" y="6" width="24" height="32" rx="4" fill="#fffaf2" stroke="#235b41" stroke-width="2.2"/>' +
      '<path d="M15 15h12M15 21h12M15 27h7" stroke="#7a5c47" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="33" cy="33" r="8" fill="#e8c88a" stroke="#8c5811" stroke-width="2"/>' +
      '<path d="M29.8 33.2l2.1 2.2 4.3-4.6" stroke="#2b1d14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    2: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<path d="M24 9v28M14 37h20" stroke="#2b1d14" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M10 17l28-4" stroke="#8c5811" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M10 17l-4 10h8l-4-10z" fill="#e8c88a" stroke="#8c5811" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M38 13l-4 10h8l-4-10z" fill="#cde3d6" stroke="#235b41" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<circle cx="24" cy="15" r="3" fill="#235b41"/></svg>',
    3: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<path d="M10 8h22v32l-3.5-2.5L25 40l-3.5-2.5L18 40l-3.5-2.5L10 40V8z" fill="#fffaf2" stroke="#235b41" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M15 15h12M15 21h9M15 27h12" stroke="#7a5c47" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="24" y="25" width="16" height="11" rx="2.5" fill="#235b41"/>' +
      '<path d="M27 30.5h10M27 33.5h5" stroke="#fffaf2" stroke-width="1.6" stroke-linecap="round"/></svg>',
    4: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<circle cx="21" cy="23" r="13" fill="#fffaf2" stroke="#a05425" stroke-width="2.2"/>' +
      '<path d="M21 15v8.5l5.5 3.2" stroke="#2b1d14" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="27" y="27" width="15" height="11" rx="2" fill="#f7e2d4" stroke="#a05425" stroke-width="1.8"/>' +
      '<path d="M28 28.5l6.5 4.8 6.5-4.8" stroke="#a05425" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    5: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<path d="M24 7l13 5v11c0 8.5-5.5 14.2-13 17-7.5-2.8-13-8.5-13-17V12l13-5z" fill="#e2f0e8" stroke="#235b41" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="23" cy="22" r="5.5" fill="#fffaf2" stroke="#8c5811" stroke-width="2"/>' +
      '<path d="M27.2 26.2l4 4" stroke="#8c5811" stroke-width="2.4" stroke-linecap="round"/></svg>',
    6: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" fill="none">' +
      '<path d="M10 17l14-7 14 7v16l-14 7-14-7V17z" fill="#f6e6cf" stroke="#8c5811" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M10 17l14 7 14-7M24 24v16" stroke="#8c5811" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M17 13.5l14 7" stroke="#235b41" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="36" cy="34" r="7" fill="#235b41"/>' +
      '<path d="M33.5 34h5m-5 0l2-2m-2 2l2 2" stroke="#fffaf2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function bistroTisch(x, y, gast) {
    return '<g>' +
      (gast ? '<g transform="translate(' + (x - 24) + ' ' + (y - 26) + ')"><circle cx="0" cy="6" r="7" fill="#f1c5a4"/><path d="M-7 5Q-6-3 0-3Q6-3 7 5Q3 0 0 0Q-3 0-7 5Z" fill="#4c3123"/><rect x="-8" y="14" width="16" height="18" rx="6" fill="' + gast + '"/></g>' : '') +
      '<g stroke="#2a5740" stroke-width="2.2" fill="none">' +
      '<path d="M' + (x - 32) + ' ' + (y + 3) + 'q0-14 7-14q7 0 7 14"/>' +
      '<line x1="' + (x - 31) + '" y1="' + (y + 3) + '" x2="' + (x - 33) + '" y2="' + (y + 19) + '"/>' +
      '<line x1="' + (x - 19) + '" y1="' + (y + 3) + '" x2="' + (x - 17) + '" y2="' + (y + 19) + '"/>' +
      '<path d="M' + (x + 18) + ' ' + (y + 3) + 'q0-14 7-14q7 0 7 14"/>' +
      '<line x1="' + (x + 19) + '" y1="' + (y + 3) + '" x2="' + (x + 17) + '" y2="' + (y + 19) + '"/>' +
      '<line x1="' + (x + 31) + '" y1="' + (y + 3) + '" x2="' + (x + 33) + '" y2="' + (y + 19) + '"/>' +
      '</g>' +
      '<ellipse cx="' + (x - 25) + '" cy="' + (y + 3) + '" rx="8" ry="2.6" fill="#5e8a71"/>' +
      '<ellipse cx="' + (x + 25) + '" cy="' + (y + 3) + '" rx="8" ry="2.6" fill="#5e8a71"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="23" ry="5.5" fill="#fffaf2" stroke="#9d7748" stroke-width="1.8"/>' +
      '<line x1="' + x + '" y1="' + (y + 4) + '" x2="' + x + '" y2="' + (y + 24) + '" stroke="#4a382b" stroke-width="2.6"/>' +
      '<ellipse cx="' + x + '" cy="' + (y + 25) + '" rx="11" ry="2.8" fill="#4a382b"/>' +
      '<rect x="' + (x - 8) + '" y="' + (y - 8) + '" width="7" height="6" rx="1.5" fill="#fff" stroke="#8c5811" stroke-width="1.2"/>' +
      '<rect x="' + (x + 2) + '" y="' + (y - 8) + '" width="7" height="6" rx="1.5" fill="#fff" stroke="#8c5811" stroke-width="1.2"/>' +
      '<path class="sz-dampf" d="M' + (x - 4.5) + ' ' + (y - 10) + 'q-2-4 1-7M' + (x + 5.5) + ' ' + (y - 10) + 'q2-4-1-7" stroke="#b98a52" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }

  function pflanze(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-11 0h22l-3 18h-16z" fill="#b46238" stroke="#7d3f20" stroke-width="1.4"/>' +
      '<rect x="-13" y="-4" width="26" height="5" rx="2" fill="#c77246" stroke="#7d3f20" stroke-width="1.2"/>' +
      '<circle cx="0" cy="-18" r="14" fill="#3a7555"/>' +
      '<circle cx="-9" cy="-12" r="9" fill="#4f8f6b"/>' +
      '<circle cx="9" cy="-13" r="9" fill="#2c5e44"/>' +
      '<circle cx="2" cy="-26" r="8" fill="#5da17a"/>' +
      '</g>';
  }

  function altbauFenster(x, y, blumen) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="-4" y="-6" width="56" height="5" rx="1.5" fill="#e5d3b5"/>' +
      '<rect x="0" y="0" width="48" height="56" rx="2" fill="#fffdf8" stroke="#b89f7c" stroke-width="1.6"/>' +
      '<rect x="4" y="4" width="18" height="22" fill="#d3e3ea"/>' +
      '<rect x="26" y="4" width="18" height="22" fill="#d3e3ea"/>' +
      '<rect x="4" y="30" width="18" height="22" fill="#c4d9e2"/>' +
      '<rect x="26" y="30" width="18" height="22" fill="#c4d9e2"/>' +
      '<rect x="-3" y="55" width="54" height="5" rx="1.5" fill="#dfcaa8"/>' +
      (blumen ? '<rect x="1" y="48" width="46" height="9" rx="2" fill="#a85a32"/><circle cx="10" cy="46" r="4.5" fill="#3e7d5a"/><circle cx="20" cy="45" r="5" fill="#4f946e"/><circle cx="31" cy="46" r="4.5" fill="#3e7d5a"/><circle cx="39" cy="46" r="4" fill="#4f946e"/><circle cx="14" cy="44" r="2.6" fill="#e2674a"/><circle cx="26" cy="43" r="2.6" fill="#f2b84b"/><circle cx="35" cy="44" r="2.5" fill="#e2674a"/>' : '') +
      '</g>';
  }

  function alsListe(erledigt) {
    if (Array.isArray(erledigt)) return erledigt.map(Number).filter(n => n >= 1 && n <= 6);
    const n = Math.max(0, Math.min(6, Number(erledigt) || 0));
    const liste = [];
    for (let i = 1; i <= n; i++) liste.push(i);
    return liste;
  }

  function render(erledigt, neuId) {
    const liste = alsListe(erledigt);
    const an = n => liste.indexOf(n) !== -1;
    const neu = Number(neuId) || 0;
    const warmLicht = liste.length > 0;
    const teil = (id, inhalt) => '<g class="sz-teil' + (neu === id ? " sz-neu" : "") + '" data-auftrag="' + id + '">' + inhalt + "</g>";
    const fensterBg = warmLicht ? "url(#innen-warm)" : "#4c392d";

    let svg = '<svg viewBox="0 0 800 310" role="img" aria-label="Grätzl-Café &amp; Greißlerei Lindenhof, ' + liste.length + ' von 6 Ausbauten" xmlns="http://www.w3.org/2000/svg">';
    svg += '<defs>' +
      '<linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fdf1db"/><stop offset="100%" stop-color="#f6dec0"/></linearGradient>' +
      '<linearGradient id="innen-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffecc2"/><stop offset="100%" stop-color="#f0c884"/></linearGradient>' +
      '<linearGradient id="fassade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f5e7cf"/><stop offset="100%" stop-color="#ead4b2"/></linearGradient>' +
      '</defs>';

    /* Himmel, Sonne & sanfte Wolken */
    svg += '<rect width="800" height="310" fill="url(#himmel)"/>';
    svg += '<circle cx="718" cy="46" r="26" fill="#fbd793" opacity="0.72"/>';
    svg += '<g fill="#fffaf0" opacity="0.75"><ellipse cx="148" cy="36" rx="44" ry="11"/><ellipse cx="176" cy="31" rx="26" ry="9"/><ellipse cx="592" cy="42" rx="38" ry="9"/></g>';

    /* Nachbarhäuser (Wiener Gründerzeit) */
    svg += '<rect x="0" y="34" width="106" height="240" fill="#e6d3b7"/>';
    svg += '<rect x="694" y="42" width="106" height="232" fill="#e2cdb0"/>';
    svg += '<g fill="#cdb695"><rect x="18" y="64" width="24" height="34" rx="2"/><rect x="58" y="64" width="24" height="34" rx="2"/><rect x="18" y="122" width="24" height="34" rx="2"/><rect x="58" y="122" width="24" height="34" rx="2"/><rect x="716" y="72" width="24" height="34" rx="2"/><rect x="756" y="72" width="24" height="34" rx="2"/><rect x="716" y="130" width="24" height="34" rx="2"/><rect x="756" y="130" width="24" height="34" rx="2"/></g>';

    /* Haupthaus Lindengasse 42 */
    svg += '<rect x="96" y="16" width="608" height="258" fill="url(#fassade)" stroke="#cbb28f" stroke-width="1.5"/>';
    /* Stuckgesims */
    svg += '<rect x="88" y="10" width="624" height="12" rx="2" fill="#e3cca8" stroke="#bfa27a" stroke-width="1.2"/>';
    svg += '<rect x="96" y="104" width="608" height="7" fill="#dfcaa7"/>';
    /* Obergeschoss-Fenster (Blumenkästen ab Stufe 6) */
    [130, 224, 318, 434, 528, 622].forEach(x => { svg += an(6) ? teil(6, altbauFenster(x, 36, true)) : altbauFenster(x, 36, false); });

    /* Erdgeschoss-Lokalfront (dunkles Wiener Kaffeehaus-Holz) */
    svg += '<rect x="108" y="114" width="584" height="160" rx="3" fill="#3a241a"/>';
    svg += '<rect x="108" y="114" width="584" height="6" fill="#c79b52"/>';

    /* Linkes & rechtes Schaufenster */
    svg += '<rect x="128" y="142" width="208" height="114" rx="6" fill="' + fensterBg + '" stroke="#235b41" stroke-width="5"/>';
    svg += '<rect x="464" y="142" width="208" height="114" rx="6" fill="' + fensterBg + '" stroke="#235b41" stroke-width="5"/>';

    /* Warme Deckenlampen im Schaufenster ab Stufe 1 */
    if (warmLicht) {
      svg += '<g fill="#f6c667" opacity="0.9">' +
        '<line x1="196" y1="145" x2="196" y2="158" stroke="#8c5811" stroke-width="2"/><path d="M184 158h24l-4 9h-16z" fill="#c8933f"/>' +
        '<line x1="274" y1="145" x2="274" y2="158" stroke="#8c5811" stroke-width="2"/><path d="M262 158h24l-4 9h-16z" fill="#c8933f"/>' +
        '<line x1="532" y1="145" x2="532" y2="158" stroke="#8c5811" stroke-width="2"/><path d="M520 158h24l-4 9h-16z" fill="#c8933f"/>' +
        '<line x1="606" y1="145" x2="606" y2="158" stroke="#8c5811" stroke-width="2"/><path d="M594 158h24l-4 9h-16z" fill="#c8933f"/>' +
        '</g>';
    }

    /* Stufe 0: Umzugskartons & "Bald eröffnet!" Zettel */
    if (!an(2)) {
      svg += '<g fill="#c99c68" stroke="#8a6239" stroke-width="1.4">' +
        '<rect x="148" y="214" width="44" height="36" rx="2"/><line x1="170" y1="214" x2="170" y2="250"/>' +
        '<rect x="196" y="226" width="34" height="24" rx="2"/>' +
        '<rect x="160" y="188" width="32" height="26" rx="2"/></g>';
    }
    if (!an(1)) {
      svg += '<g><rect x="524" y="176" width="90" height="44" rx="3" fill="#fffaf2" stroke="#8a6239" stroke-width="1.4"/>' +
        '<text x="569" y="196" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="700" fill="#4a2f23">Bald eröffnet!</text>' +
        '<text x="569" y="211" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9.5" fill="#7a5c47">Lindengasse 42</text></g>';
    }

    /* Auftrag 2: Espressomaschine & Bio-Kaffeesäcke links */
    if (an(2)) {
      svg += teil(2, '<rect x="136" y="224" width="192" height="28" fill="#6b452d"/>' +
        '<rect x="150" y="188" width="70" height="36" rx="4" fill="#d9d2c5" stroke="#5d4b3f" stroke-width="1.6"/>' +
        '<rect x="156" y="194" width="58" height="10" rx="2" fill="#8c5811"/>' +
        '<rect x="164" y="210" width="14" height="12" rx="2" fill="#fff" stroke="#5d4b3f" stroke-width="1.2"/>' +
        '<rect x="192" y="210" width="14" height="12" rx="2" fill="#fff" stroke="#5d4b3f" stroke-width="1.2"/>' +
        '<path class="sz-dampf" d="M171 206q-2-6 2-11M199 206q2-6-2-11" stroke="#fffaf2" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<path d="M266 224c0-18 6-28 24-28s24 10 24 28z" fill="#caa472" stroke="#8a6239" stroke-width="1.5"/>' +
        '<text x="290" y="216" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9.5" font-weight="800" fill="#3a241a">BIO</text>');
    }
    /* Auftrag 5: neue Profi-Kaffeemühle */
    if (an(5)) {
      svg += teil(5, '<rect x="228" y="196" width="28" height="28" rx="3" fill="#1f1814" stroke="#d8ab5b" stroke-width="1.4"/>' +
        '<path d="M231 196l-5-16h30l-5 16z" fill="#8c5811" stroke="#5a3a12" stroke-width="1.2"/>' +
        '<rect x="234" y="204" width="16" height="6" rx="1.5" fill="#e2b96f"/>');
    }

    /* Auftrag 3: Kassa & Tresen rechts */
    if (an(3)) {
      svg += teil(3, '<rect x="472" y="224" width="192" height="28" fill="#6b452d"/>' +
        '<rect x="610" y="196" width="42" height="28" rx="3" fill="#235b41"/>' +
        '<rect x="616" y="201" width="30" height="9" rx="1.5" fill="#d8efe3"/>' +
        '<rect x="618" y="214" width="8" height="5" rx="1" fill="#e2b96f"/>' +
        '<rect x="630" y="214" width="8" height="5" rx="1" fill="#e2b96f"/>');
    }
    /* Auftrag 4: Brioches-Vitrine */
    if (an(4)) {
      svg += teil(4, '<rect x="486" y="184" width="114" height="40" rx="5" fill="#fffdf8" fill-opacity="0.72" stroke="#9d7748" stroke-width="1.8"/>' +
        '<line x1="488" y1="204" x2="598" y2="204" stroke="#9d7748" stroke-width="1.4"/>' +
        '<path d="M500 198q8-9 16 0" stroke="#c88232" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M524 198q8-9 16 0" stroke="#c88232" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M558 200c0-10 8-13 15-13s15 3 15 13z" fill="#7c4728"/>' +
        '<ellipse cx="514" cy="217" rx="12" ry="5" fill="#d99444"/>' +
        '<ellipse cx="548" cy="217" rx="12" ry="5" fill="#b45a3c"/>' +
        '<ellipse cx="580" cy="217" rx="11" ry="5" fill="#e4b45c"/>');
    }

    /* Stufe 6: Click & Collect Abholschild im rechten Fenster */
    if (an(6)) {
      svg += teil(6, '<rect x="614" y="154" width="50" height="32" rx="4" fill="#235b41" stroke="#e2b96f" stroke-width="1.5"/>' +
        '<text x="639" y="168" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8" font-weight="800" fill="#fffaf2">ONLINE</text>' +
        '<text x="639" y="179" text-anchor="middle" font-family="system-ui,sans-serif" font-size="7.5" fill="#f5deb0">ABHOLUNG</text>');
    }

    /* Eingangstür */
    svg += '<rect x="352" y="142" width="96" height="132" rx="4" fill="#235b41" stroke="#18402d" stroke-width="2"/>';
    svg += '<rect x="362" y="152" width="34" height="68" rx="2" fill="' + (warmLicht ? "#fbe5b5" : "#89a5b2") + '"/>';
    svg += '<rect x="404" y="152" width="34" height="68" rx="2" fill="' + (warmLicht ? "#fbe5b5" : "#89a5b2") + '"/>';
    svg += '<rect x="362" y="228" width="34" height="36" rx="2" fill="#1c4a35"/>';
    svg += '<rect x="404" y="228" width="34" height="36" rx="2" fill="#1c4a35"/>';
    svg += '<circle cx="393" cy="216" r="3" fill="#e2b96f"/><circle cx="407" cy="216" r="3" fill="#e2b96f"/>';

    /* Stufe 6: Miriam winkend in der Tür mit Papiertüte */
    if (an(6)) {
      svg += teil(6, '<g transform="translate(400 184)">' +
        '<circle cx="0" cy="8" r="9" fill="#f1c5a4"/>' +
        '<path d="M-9 7Q-8-4 0-4Q8-4 9 7Q5 1 0 1Q-5 1-9 7Z" fill="#5b3421"/>' +
        '<rect x="-10" y="18" width="20" height="26" rx="7" fill="#a05425"/>' +
        '<rect x="9" y="24" width="12" height="15" rx="2" fill="#f5e6cc" stroke="#8c5811" stroke-width="1.2"/>' +
        '</g>');
    }

    /* Stufe 1: Wiener Markise & Messing-Schild "Lindenhof" */
    if (an(1)) {
      let markise = "";
      /* Gestreifte Markise über beiden Fenstern */
      for (let i = 0; i < 10; i++) {
        const col = i % 2 === 0 ? "#235b41" : "#faf3e6";
        markise += '<rect x="' + (122 + i * 22) + '" y="124" width="22" height="20" fill="' + col + '"/>';
        markise += '<path d="M' + (122 + i * 22) + ' 144q11 9 22 0z" fill="' + col + '"/>';
        markise += '<rect x="' + (458 + i * 22) + '" y="124" width="22" height="20" fill="' + col + '"/>';
        markise += '<path d="M' + (458 + i * 22) + ' 144q11 9 22 0z" fill="' + col + '"/>';
      }
      /* Messingschild */
      markise += '<rect x="292" y="102" width="216" height="32" rx="6" fill="#2b1d14" stroke="#d8ab5b" stroke-width="2.2"/>' +
        '<text x="400" y="120" text-anchor="middle" font-family="Georgia,serif" font-size="14.5" font-weight="700" fill="#f9e6be">Grätzl-Café Lindenhof</text>' +
        '<text x="400" y="130" text-anchor="middle" font-family="system-ui,sans-serif" font-size="7.5" letter-spacing="1.4" fill="#d8ab5b">KAFFEE · GREISSLEREI · 1070 WIEN</text>';
      svg += teil(1, markise);
    }

    /* Stufe 6: Warme Lichterkette unter der Markise */
    if (an(6)) {
      let lichter = '<path d="M126 146q106 12 212 0M462 146q106 12 212 0" stroke="#5a402e" stroke-width="1.2" fill="none"/>';
      [148, 184, 220, 256, 292, 326, 482, 518, 554, 590, 626, 660].forEach(x => {
        lichter += '<circle class="sz-licht" cx="' + x + '" cy="151" r="3.6" fill="#ffe184" stroke="#d8972c" stroke-width="1"/>';
      });
      svg += teil(6, lichter);
    }

    /* Gehsteig & Pflaster */
    svg += '<rect x="0" y="274" width="800" height="36" fill="#dfd2be"/>';
    svg += '<rect x="0" y="274" width="800" height="4" fill="#c7b59a"/>';
    svg += '<rect x="0" y="298" width="800" height="12" fill="#a59a8d"/>';

    /* Lindenbaum links & Wiener Straßenlaterne rechts */
    svg += '<g><rect x="52" y="220" width="12" height="58" rx="3" fill="#6f4c35"/>' +
      '<circle cx="58" cy="196" r="30" fill="#4f8865"/><circle cx="40" cy="208" r="21" fill="#3c7051"/><circle cx="76" cy="208" r="20" fill="#5e9b76"/></g>';
    svg += '<g><rect x="744" y="168" width="6" height="108" fill="#3c332e"/><rect x="738" y="268" width="18" height="8" rx="2" fill="#3c332e"/>' +
      '<path d="M736 168l4-20h14l4 20z" fill="' + (an(6) ? "#ffe596" : "#d9e3e8") + '" stroke="#3c332e" stroke-width="1.8"/>' +
      '<path d="M734 148h26l-13-10z" fill="#3c332e"/></g>';

    /* Stufe 4: Schanigarten (Tische, Stühle & Topfpflanzen) */
    if (an(4)) {
      svg += teil(4, pflanze(122, 260) + pflanze(678, 260) + bistroTisch(218, 256, "") + bistroTisch(582, 256, ""));
    }
    if (an(5)) {
      const gy = an(4) ? 230 : 248;
      svg += teil(5,
        '<g transform="translate(194 ' + gy + ')"><circle cx="0" cy="6" r="7" fill="#f1c5a4"/><path d="M-7 5Q-6-3 0-3Q6-3 7 5Q3 0 0 0Q-3 0-7 5Z" fill="#4c3123"/><rect x="-8" y="14" width="16" height="18" rx="6" fill="#235b41"/></g>' +
        '<g transform="translate(558 ' + gy + ')"><circle cx="0" cy="6" r="7" fill="#f1c5a4"/><path d="M-7 5Q-6-3 0-3Q6-3 7 5Q3 0 0 0Q-3 0-7 5Z" fill="#4c3123"/><rect x="-8" y="14" width="16" height="18" rx="6" fill="#a05425"/></g>');
    }

    /* Stufe 5: Qualitäts-Plakette & Kreidetafel */
    if (an(5)) {
      svg += teil(5, '<g transform="translate(318 242)">' +
        '<path d="M-16 32L-10 0h20l6 32" fill="#5d3f2b" stroke="#3a241a" stroke-width="1.6"/>' +
        '<rect x="-11" y="4" width="22" height="22" rx="1.5" fill="#2b2d2b"/>' +
        '<line x1="-7" y1="10" x2="7" y2="10" stroke="#f5e6cc" stroke-width="1.5"/>' +
        '<line x1="-7" y1="15" x2="5" y2="15" stroke="#e2b96f" stroke-width="1.4"/>' +
        '<line x1="-7" y1="20" x2="6" y2="20" stroke="#f5e6cc" stroke-width="1.4"/>' +
        '</g>' +
        '<g transform="translate(454 198)">' +
        '<circle cx="0" cy="0" r="14" fill="#235b41" stroke="#e2b96f" stroke-width="2"/>' +
        '<path d="M-5 0.5l3.5 3.5 6.5-7" stroke="#fffaf2" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</g>');
    }

    svg += '</svg>';
    return svg;
  }

  function svg() { return render([]); }
  function setzen(erledigt, neuId) { const el = document.getElementById("szene-bild"); if (el) el.innerHTML = render(erledigt, neuId); }
  return { STUFEN, NEU, ICONS, render, svg, setzen };
})();
