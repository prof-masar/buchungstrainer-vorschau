/* BW-Praxis · Chefsessel – Inhaltsdaten (Österreichischer Lehrplan HAK/HLW/FW) */
window.BW_DATA = {
  startKpis: {
    cash: 10000,
    trust: 3.5,
    legal: 100
  },

  branches: [
    {
      id: "velobite",
      defaultName: "VeloBite",
      tag: "Streetfood-Bike · Wien",
      shortDesc: "Frische Wraps, Bowls und Limonaden direkt vom Lastenrad.",
      image: "assets/velobite.webp",
      imageAlt: "3D-Illustration des Streetfood-Lastenrad-Cafés VeloBite",
      flyerVendor: "GastroMarkt Wien Süd",
      flyerItem: "Eröffnungs-Paket: 500 Bio-Wrap-Boxen + Profi-Thermotasche",
      flyerOldPrice: "€ 690",
      suppliers: [
        { key: "A", name: "AlpenPack GmbH", goods: "2.000 Bio-Schalen & Besteck-Sets" },
        { key: "B", name: "DonauGastro KG", goods: "2.000 Bio-Schalen & Besteck-Sets" },
        { key: "C", name: "WienDirekt OG", goods: "2.000 Bio-Schalen & Besteck-Sets" }
      ],
      chatProduct: "VeloBite Isolier-Lunchbox & Stofftasche (Merch-Set)",
      deliverySupplier: "FrischeLogistik Ost GmbH",
      deliveryItem: "Bio-Becher & Kraftpapier-Servietten (Kartons à 250 Stk.)",
      showdownEvent: "Wiener Nachbarschaftsfest im 7. Bezirk (300 Gäste, Wrap- & Bowl-Catering)"
    },
    {
      id: "kickswien",
      defaultName: "KicksWien",
      tag: "Sneaker & Vintage · Wien",
      shortDesc: "Ausgewählte Retro-Sneaker, Pflege-Sets und Vintage-Mode.",
      image: "assets/kickswien.webp",
      imageAlt: "3D-Illustration der Sneaker- und Vintage-Boutique KicksWien",
      flyerVendor: "UrbanStock Großhandel",
      flyerItem: "Eröffnungs-Paket: 10 Display-Ständer + 20 Sneaker-Pflegeboxen",
      flyerOldPrice: "€ 690",
      suppliers: [
        { key: "A", name: "TrendDepot GmbH", goods: "25 Paar Retro-Sneaker (Basis-Größen)" },
        { key: "B", name: "DonauShoes KG", goods: "25 Paar Retro-Sneaker (Basis-Größen)" },
        { key: "C", name: "WienStyle OG", goods: "25 Paar Retro-Sneaker (Basis-Größen)" }
      ],
      chatProduct: "Retro-Sneaker-Pflegeset & Schnürsenkel-Box",
      deliverySupplier: "KartonExpress Austria GmbH",
      deliveryItem: "Sneaker-Sammelboxen & Schutzbeutel (Kartons à 20 Stk.)",
      showdownEvent: "Wiener Streetwear-Pop-up im 7. Bezirk (300 Besucher, Team-Ausstattung)"
    },
    {
      id: "kaffeekiez",
      defaultName: "KaffeeKiez",
      tag: "Pop-up-Specialty-Café · Wien",
      shortDesc: "Handgerösteter Espresso, Matcha und frische Croissants.",
      image: "assets/kaffeekiez.webp",
      imageAlt: "3D-Illustration des Pop-up-Specialty-Cafés KaffeeKiez",
      flyerVendor: "BaristaWelt Großhandel",
      flyerItem: "Eröffnungs-Paket: 20 kg Hausröstung + Edelstahl-Tamper-Set",
      flyerOldPrice: "€ 690",
      suppliers: [
        { key: "A", name: "AlpenRöst GmbH", goods: "45 kg Specialty-Espressobohnen" },
        { key: "B", name: "DonauBohne KG", goods: "45 kg Specialty-Espressobohnen" },
        { key: "C", name: "WienKaffee OG", goods: "45 kg Specialty-Espressobohnen" }
      ],
      chatProduct: "KaffeeKiez Keramik-Becher & Handmühle (Geschenk-Set)",
      deliverySupplier: "Tassen & Mehr Logistik GmbH",
      deliveryItem: "Keramik-Cappuccinotassen & Untertassen (Kartons à 12 Stk.)",
      showdownEvent: "Wiener Kreativ-Frühstück im 7. Bezirk (300 Gäste, mobile Espressobar)"
    }
  ],

  buildCases(branch, firmName) {
    return [
      {
        id: "mo-anpreisung",
        day: "Montag",
        stepLabel: "Fall 1 von 5 · Montag",
        topic: "Anpreisung vs. Anbot",
        title: "Das vergriffene Prospekt-Schnäppchen",
        intro: "In deinem Postfach lag ein bunter Prospekt von " + branch.flyerVendor + ". Du fährst sofort hin – doch dort heißt es: „Leider schon ausverkauft.“",
        docType: "flyer",
        docData: {
          vendor: branch.flyerVendor,
          ribbon: "ERÖFFNUNGS-AKTION",
          item: branch.flyerItem,
          price: "€ 490",
          oldPrice: branch.flyerOldPrice,
          fineprint: "Unverbindliches Werbeprospekt · Solange der Vorrat reicht · Satz- und Druckfehler vorbehalten.",
          situation: "An der Kassa sagt dir der Mitarbeiter: „Alle Aktionspakete sind seit 8 Uhr weg. Wir können dir aber gerne ein schriftliches Anbot für die Lieferung am Freitag machen.“"
        },
        explainTitle: "Kurz erklärt: Was ist eine Anpreisung?",
        explainText: "Werbung, Prospekte, Flugblätter oder Schaufenster-Auslagen richten sich an viele Menschen gleichzeitig. Sie haben rechtlich noch keinen Bindungswillen – man nennt das eine <strong>Anpreisung</strong> (Einladung zur Anbotstellung), kein verbindliches Anbot.",
        explainExample: "<strong>Praxisbeispiel:</strong> Ein <strong>Billa-Flugblatt</strong> oder ein <strong>McDonald’s-Plakat</strong> ist eine Anpreisung. Erst wenn du an der Kassa sagst „Ich möchte das kaufen“ und der Verkäufer zustimmt, kommt der Kaufvertrag zustande.",
        question: "Wie reagierst du als Chefin oder Chef von " + firmName + "?",
        options: [
          {
            key: "A",
            title: "Ruhig bleiben & schriftliches Anbot anfordern",
            sub: "Der Prospekt ist nur eine Anpreisung. Du bittest um ein konkretes, verbindliches Anbot für Freitag und vergleichst in Ruhe.",
            quality: "ok",
            delta: { cash: 0, trust: 0.2, legal: 0 },
            feedback: "Stark entschieden! Du kennst den Unterschied genau: Ein Prospekt mit „solange der Vorrat reicht“ ist eine <strong>Anpreisung</strong>, kein verbindliches Anbot. Mit einem schriftlichen Anbot für Freitag sicherst du dir echte Verbindlichkeit – ohne Geld zu verschenken.",
            profiNote: "<strong>Profi-Vertiefung (§ 861 ABGB):</strong> Ein verbindliches Anbot muss inhaltlich ausreichend bestimmt sein und einen klaren Bindungswillen erkennen lassen. Massenwerbung erfüllt das im Regelfall nicht."
          },
          {
            key: "B",
            title: "Mit dem Anwalt auf sofortige Lieferung bestehen",
            sub: "Du drohst mit einer Klage, weil der gedruckte Preis im Prospekt deiner Meinung nach verbindlich ist.",
            quality: "bad",
            delta: { cash: -180, trust: -0.2, legal: -12 },
            feedback: "Das geht leider schief: Ein Werbeprospekt ist rechtlich nur eine <strong>Anpreisung</strong>. Deine Klage hätte keine Chance, du zahlst € 180 für eine unnötige Erstberatung und verdirbst dir die Beziehung zum Großhändler.",
            profiNote: "<strong>Profi-Vertiefung (§ 861 ABGB):</strong> Mangels Bindungswillen entsteht durch ein Flugblatt noch kein Vertrag. Ein Lieferanspruch besteht erst nach Annahme eines verbindlichen Anbots."
          },
          {
            key: "C",
            title: "Aus Ärger sofort das teure Not-Paket um € 790 kaufen",
            sub: "Ohne Preisvergleich nimmst du einfach ein viel teureres Paket mit, damit die Sache erledigt ist.",
            quality: "warn",
            delta: { cash: -300, trust: 0, legal: -5 },
            feedback: "Verständlicher Frust, aber teuer bezahlt: Du hast € 300 mehr ausgegeben als nötig, statt dir zuerst ein verbindliches Anbot einzuholen und kurz Alternativen zu prüfen.",
            profiNote: "<strong>Praxis-Tipp:</strong> Gerade beim Start mit € 10.000 Kapital lohnt sich bei Einkäufen immer ein ruhiger Angebotsvergleich (siehe Dienstag!)."
          }
        ]
      },

      {
        id: "di-angebote",
        day: "Dienstag",
        stepLabel: "Fall 2 von 5 · Dienstag",
        topic: "Angebotsvergleich & Skonto",
        title: "Drei Lieferanten – wer hat den besten Deal?",
        intro: "Für deine erste Woche brauchst du dringend Nachschub (" + branch.suppliers[0].goods + "). Drei Lieferanten haben dir geantwortet. Rechne genau nach!",
        docType: "offers",
        docData: {
          offers: [
            {
              key: "A",
              supplier: branch.suppliers[0].name,
              price: "€ 960",
              binding: "freibleibend",
              bindingTone: "warn",
              delivery: "ab Werk (+ € 90 Versand)",
              deliveryTone: "warn",
              payment: "14 Tage netto (kein Skonto)"
            },
            {
              key: "B",
              supplier: branch.suppliers[1].name,
              price: "€ 1.000",
              binding: "verbindlich bis Freitag",
              bindingTone: "ok",
              delivery: "frei Haus (€ 0 Versand)",
              deliveryTone: "ok",
              payment: "2 % Skonto binnen 10 Tagen"
            },
            {
              key: "C",
              supplier: branch.suppliers[2].name,
              price: "€ 1.040",
              binding: "verbindlich bis Freitag",
              bindingTone: "ok",
              delivery: "frei Haus (€ 0 Versand)",
              deliveryTone: "ok",
              payment: "30 Tage netto (kein Skonto)"
            }
          ]
        },
        explainTitle: "Kurz erklärt: Freibleibend, Lieferklausel & Skonto",
        explainText: "<strong>Freibleibend</strong> heißt: Der Lieferant bindet sich nicht fix an Preis oder Menge. Bei <strong>ab Werk</strong> zahlst du den Transport selbst, bei <strong>frei Haus</strong> trägt ihn der Verkäufer. <strong>Skonto</strong> ist ein Preisabzug, wenn du rasch zahlst (hier 2 % von € 1.000 = € 20 Ersparnis).",
        explainExample: "<strong>Praxisbeispiel:</strong> Genau wie auf <strong>Willhaben</strong> oder im Onlineshop: Ein scheinbar billiger Artikel um € 960 kann durch hohe Versandkosten am Ende teurer sein als ein Angebot um € 1.000 mit Versand inklusive.",
        question: "Bei welchem Lieferanten bestellst du für " + firmName + "?",
        options: [
          {
            key: "A",
            title: "Angebot A (" + branch.suppliers[0].name + ") bestellen",
            sub: "Der Listenpreis von € 960 wirkt auf den ersten Blick am niedrigsten.",
            quality: "bad",
            delta: { cash: -1050, trust: 0, legal: -10 },
            feedback: "Achtung, Lockpreis-Falle! Durch <strong>ab Werk (+ € 90 Versand)</strong> zahlst du in Wahrheit <strong>€ 1.050</strong> – also € 70 mehr als bei Angebot B. Außerdem war das Angebot <strong>freibleibend</strong>, der Lieferant hätte den Preis sogar noch erhöhen dürfen.",
            profiNote: "<strong>Rechenweg:</strong> A = € 960 + € 90 = <strong>€ 1.050</strong> | B = € 1.000 − 2 % (€ 20) = <strong>€ 980</strong> | C = <strong>€ 1.040</strong>."
          },
          {
            key: "B",
            title: "Angebot B (" + branch.suppliers[1].name + ") mit Skonto nutzen",
            sub: "Verbindlich, frei Haus geliefert und mit 2 % Skonto binnen 10 Tagen bezahlt.",
            quality: "ok",
            delta: { cash: -980, trust: 0.2, legal: 0 },
            feedback: "Volltreffer! Angebot B ist <strong>verbindlich</strong>, kommt <strong>frei Haus</strong> (€ 0 Versand) und durch <strong>2 % Skonto</strong> (€ 20 Abzug) zahlst du effektiv nur <strong>€ 980</strong>. Du sparst € 70 gegenüber A und € 60 gegenüber C!",
            profiNote: "<strong>Profi-Vertiefung:</strong> 2 % Skonto auf 10 Tage statt 30 Tage Ziel entspricht einem enormen Jahreszins (über 36 % p. a.). Solange genug Geld am Konto liegt, lohnt sich Skonto fast immer."
          },
          {
            key: "C",
            title: "Angebot C (" + branch.suppliers[2].name + ") auf 30 Tage Ziel",
            sub: "Verbindlich und frei Haus, allerdings ohne Skonto-Abzug.",
            quality: "warn",
            delta: { cash: -1040, trust: 0.1, legal: 0 },
            feedback: "Rechtlich sauber (verbindlich & frei Haus), aber wirtschaftlich nicht die beste Wahl: Mit <strong>€ 1.040</strong> zahlst du € 60 mehr als bei Angebot B (€ 980). Da dein Konto gut gefüllt ist, hättest du dir das Skonto holen können.",
            profiNote: "<strong>Rechenweg:</strong> Angebot B effektiv € 980 vs. Angebot C € 1.040 → € 60 verschenkter Gewinn."
          }
        ]
      },

      {
        id: "mi-fagg",
        day: "Mittwoch",
        stepLabel: "Fall 3 von 5 · Mittwoch",
        topic: "FAGG · Rücktrittsrecht",
        title: "Nachricht im Onlineshop-Chat",
        intro: "Dein kleiner Onlineshop läuft an! Gerade ploppt eine Nachricht von Kundin Miriam K. auf deinem Smartphone auf.",
        docType: "chat",
        docData: {
          customer: "Miriam K.",
          initials: "MK",
          time: "Heute, 10:14",
          product: branch.chatProduct,
          price: "€ 48",
          daysAgo: "Vor 11 Tagen zugestellt",
          message: "Hallo! Ich habe vor 11 Tagen euer Set („" + branch.chatProduct + "“, € 48) online bestellt und erhalten. Es gefällt mir live doch nicht so gut – ich möchte vom Kauf zurücktreten. Einen besonderen Grund habe ich nicht. Geht das?"
        },
        explainTitle: "Kurz erklärt: Rücktrittsrecht im Fernabsatz (FAGG)",
        explainText: "Bei Online-Käufen (Fernabsatz) zwischen Unternehmen und Konsumenten gilt in Österreich das <strong>FAGG</strong>: Kundinnen und Kunden dürfen binnen <strong>14 Tagen ab Erhalt</strong> der Ware <strong>ohne Angabe von Gründen zurücktreten</strong>. Der Kaufpreis muss binnen 14 Tagen über dasselbe Zahlungsmittel erstattet werden.",
        explainExample: "<strong>Praxisbeispiel:</strong> Bei <strong>Zalando</strong> oder jedem österreichischen Onlineshop kannst du unbenutzte Standardware binnen 14 Tagen ohne Begründung zurückschicken und bekommst dein Geld zurück.",
        question: "Was antwortest du Miriam K. im Chat?",
        options: [
          {
            key: "A",
            title: "Rücktritt freundlich bestätigen & € 48 erstatten",
            sub: "Du schickst die Rücksendeadresse und zahlst die € 48 nach Einlangen binnen 14 Tagen auf demselben Weg zurück.",
            quality: "ok",
            delta: { cash: -48, trust: 0.4, legal: 0 },
            feedback: "Perfekt gelöst – rechtssicher und kundenfreundlich! Da 11 Tage innerhalb der <strong>14-tägigen FAGG-Frist</strong> liegen und es sich um ein normales Standard-Set handelt, hat Miriam K. das volle <strong>Rücktrittsrecht</strong>. Ihre Top-Bewertung bringt dir neue Kundschaft!",
            profiNote: "<strong>Profi-Vertiefung (§ 11 &amp; § 14 FAGG):</strong> Die Frist läuft ab dem Tag der Warenübernahme. Ausnahmen (§ 18 FAGG) gelten z. B. für schnell verderbliche Waren oder Sonderanfertigungen – hier liegt aber ein normales Standardprodukt vor."
          },
          {
            key: "B",
            title: "Nur einen Shop-Gutschein statt Geld anbieten",
            sub: "Du sagst, Geld zurück sei nicht vorgesehen, sie bekomme aber einen Gutschein über € 48.",
            quality: "warn",
            delta: { cash: -48, trust: -0.3, legal: -10 },
            feedback: "Das reicht nach dem FAGG nicht: Konsumenten haben Anspruch auf Rückzahlung über <strong>dasselbe Zahlungsmittel</strong> – einen Gutschein musst du nur ausstellen, wenn die Kundin ausdrücklich zustimmt. Am Ende zahlst du trotzdem € 48 und verlierst Vertrauen.",
            profiNote: "<strong>Profi-Vertiefung (§ 14 Abs. 1 FAGG):</strong> Die Rückzahlung hat unverzüglich, spätestens binnen 14 Tagen ab Zugang der Rücktrittserklärung, mit demselben Zahlungsmittel zu erfolgen."
          },
          {
            key: "C",
            title: "Rücktritt ablehnen („Ohne Grund geht das nicht!“)",
            sub: "Du verweigerst die Rücknahme, weil die Ware ja völlig in Ordnung ist.",
            quality: "bad",
            delta: { cash: -120, trust: -0.7, legal: -20 },
            feedback: "Klarer Verstoß gegen das österreichische <strong>FAGG</strong>! Im Onlinehandel brauchen Konsumenten binnen 14 Tagen <strong>keinen Grund</strong> für den Rücktritt. Miriam K. meldet den Fall beim Konsumentenschutz und hinterlässt eine 1-Stern-Bewertung – inklusive Bearbeitungskosten verlierst du € 120.",
            profiNote: "<strong>Merke für Österreich:</strong> Im Fernabsatzrecht sprechen wir in Österreich immer vom <strong>Rücktritt</strong> (FAGG), und im stationären Geschäft vor Ort gibt es kein allgemeines gesetzliches Rücktrittsrecht – dort wäre Umtausch reine Kulanz."
          }
        ]
      },

      {
        id: "do-maengelruege",
        day: "Donnerstag",
        stepLabel: "Fall 4 von 5 · Donnerstag",
        topic: "Mängelrüge (§ 377 UGB)",
        title: "Nasse Kartons an der Lieferrampe",
        intro: "Der Lieferwagen von " + branch.deliverySupplier + " fährt vor und lädt 20 Kartons ab. Beim kurzen Blick auf die Palette fällt dir sofort etwas auf.",
        docType: "delivery",
        docData: {
          docNo: "LS-2026-0418",
          supplier: branch.deliverySupplier,
          recipient: firmName,
          item: branch.deliveryItem,
          okQty: "16 Kartons",
          dmgQty: "4 Kartons",
          dmgValue: "€ 240",
          dmgNote: "Sichtbar eingedrückt & durch Regenwasser aufgeweicht"
        },
        explainTitle: "Kurz erklärt: Die Mängelrüge unter Unternehmern (§ 377 UGB)",
        explainText: "Kauft ein Unternehmen bei einem anderen Unternehmen (<strong>beiderseitiges Unternehmergeschäft / B2B</strong>), gilt das <strong>UGB</strong>: Du musst gelieferte Ware rasch prüfen und <strong>offene Mängel unverzüglich rügen</strong> (melden). Tust du das nicht, gilt die Ware als genehmigt und du verlierst deine Ansprüche!",
        explainExample: "<strong>Praxisbeispiel:</strong> Wenn eine <strong>Billa-Filiale</strong> oder ein Wiener Lokal morgens Paletten geliefert bekommt, werden kaputte Kisten sofort direkt am Lieferschein vermerkt – nicht erst Tage später.",
        question: "Wie gehst du mit den 4 beschädigten Kartons um?",
        options: [
          {
            key: "A",
            title: "Sofort am Lieferschein vermerken & heute schriftlich rügen",
            sub: "Du trägst „4 Kartons eingedrückt/durchnässt“ am Lieferschein ein, machst ein Foto und mailst noch heute die Mängelrüge.",
            quality: "ok",
            delta: { cash: 0, trust: 0.2, legal: 0 },
            feedback: "Vorbildlich nach <strong>§ 377 UGB</strong>! Weil du den offenen Mangel sofort festgehalten und unverzüglich schriftlich gerügt hast, liefert " + branch.deliverySupplier + " umgehend Ersatz ohne Aufpreis. Null Schaden für dein Unternehmen!",
            profiNote: "<strong>Profi-Vertiefung (§ 377 UGB):</strong> Die Rügepflicht gilt bei beiderseitigen unternehmensbezogenen Geschäften. Bei offenen Mängeln heißt „unverzüglich“ meist binnen weniger Werktage – am besten sofort mit Beweisfoto."
          },
          {
            key: "B",
            title: "Erstmal normal unterschreiben & nächste Woche anrufen",
            sub: "Heute ist viel los – du kümmerst dich einfach am Dienstag nächster Woche darum.",
            quality: "warn",
            delta: { cash: -240, trust: -0.1, legal: -15 },
            feedback: "Zu spät! Bei einem <strong>offenen Mangel</strong> im Unternehmergeschäft ist „nächste Woche“ nicht mehr unverzüglich (§ 377 UGB). Der Lieferant weist deine Reklamation ab – du bleibst auf dem Schaden von <strong>€ 240</strong> sitzen.",
            profiNote: "<strong>Wichtig:</strong> Ohne rechtzeitige Mängelrüge verlierst du Gewährleistung, Schadenersatz wegen des Mangels und Irrtumsanfechtung."
          },
          {
            key: "C",
            title: "Nichts melden und die beschädigte Ware trotzdem ausgeben",
            sub: "Du hoffst, dass es niemand merkt, und sparst dir den Papierkram.",
            quality: "bad",
            delta: { cash: -310, trust: -0.6, legal: -18 },
            feedback: "Schlechte Idee: Deine Kundinnen und Kunden bemerken die aufgeweichte Ware sofort! Neben dem Warenverlust folgen Reklamationen, Ersatzkosten (€ 310) und ein deutlicher Knick beim Vertrauen.",
            profiNote: "<strong>Unternehmer-Grundsatz:</strong> Wareneingangskontrolle schützt nicht nur dein Recht nach § 377 UGB, sondern auch deine Qualität und deinen Ruf."
          }
        ]
      },

      {
        id: "fr-showdown",
        day: "Freitag",
        stepLabel: "Fall 5 von 5 · Praxis-Showdown",
        topic: "Großauftrag · 3-Züge-Verhandlung",
        title: "Dein erster Großauftrag (€ 2.400)",
        intro: "Event-Organisator Martin H. will " + firmName + " für das " + branch.showdownEvent + " buchen! Auftragswert: € 2.400 (Kosten € 1.250 → bis zu +€ 1.150 Reingewinn). Baue in 3 Zügen einen wasserdichten Vertrag!",
        docType: "showdown",
        rounds: [
          {
            roundNo: 1,
            label: "Zug 1 · Anbot & Bindung",
            brief: "Martin H. ruft an: „Klingt super! Schick mir bitte eure Konditionen – ich muss das noch kurz mit dem Team abstimmen.“ Wie stellst du dein Anbot?",
            explainTitle: "Kurz erklärt: Bindungsfrist im Anbot",
            explainText: "Mit einer <strong>Bindungsfrist</strong> (z. B. „gültig bis Dienstag, 18 Uhr“) legst du fest, wie lange du an dein Anbot gebunden bist. Danach kannst du deine Termine und Ware wieder frei vergeben.",
            explainExample: "<strong>Praxisbeispiel:</strong> Handwerker, Catering-Firmen oder Event-Locations schreiben fast immer „Anbot verbindlich bis …“ unter ihren Kostenvoranschlag.",
            options: [
              {
                key: "A",
                title: "Schriftliches, verbindliches Anbot mit 5 Tagen Bindungsfrist",
                sub: "Klare Leistung, fixer Gesamtpreis € 2.400 und Gültigkeit bis Mittwoch 18 Uhr.",
                quality: "ok",
                delta: { cash: 350, trust: 0.2, legal: 0 },
                contractTag: "Anbot verbindlich (5 Tage Frist)",
                feedback: "Top Start! Alles steht schwarz auf weiß, der Preis ist fix und du blockierst dein Wochenende nicht endlos. Erste Gewinn-Tranche gesichert (+€ 350)."
              },
              {
                key: "B",
                title: "Nur mündlich: „Passt schon, Preis schauen wir dann“",
                sub: "Schnell am Telefon zusagen, ohne Preis und Leistung schriftlich festzuhalten.",
                quality: "bad",
                delta: { cash: 100, trust: -0.2, legal: -10 },
                contractTag: "Mündlich & unklar (Streitrisiko)",
                feedback: "Riskant! Ohne klaren Preis und schriftliche Bestätigung gibt es später Diskussionen über Zusatzwünsche – das schmälert deinen Gewinn deutlich."
              },
              {
                key: "C",
                title: "Unbefristetes Anbot ohne Extras-Regelung",
                sub: "Du schreibst € 2.400, aber vergisst Bindungsfrist und Obergrenze für Sonderwünsche.",
                quality: "warn",
                delta: { cash: 200, trust: 0, legal: -5 },
                contractTag: "Anbot ohne Frist (Zusatzaufwand)",
                feedback: "Besser als mündlich, aber ohne Bindungsfrist meldet sich Martin H. erst sehr spät – der kurzfristige Einkauf drückt deine Marge."
              }
            ]
          },
          {
            roundNo: 2,
            label: "Zug 2 · Zahlung & Skonto",
            brief: "Martin H. nimmt an! Für Wareneinkauf und Vorbereitung musst du € 1.250 vorfinanzieren. Welche Zahlungsbedingung vereinbarst du?",
            explainTitle: "Kurz erklärt: Anzahlung & Liquidität",
            explainText: "Gerade bei jungen Unternehmen schützt eine <strong>Anzahlung</strong> (z. B. 30 %) deine <strong>Liquidität</strong> (Zahlungsfähigkeit): Du musst nicht den gesamten Wareneinkauf aus eigener Tasche vorstrecken.",
            explainExample: "<strong>Praxisbeispiel:</strong> Bei großen Catering-Aufträgen, Hochzeiten oder Maßmöbeln sind 30 % Anzahlung bei Auftragserteilung absolut üblich.",
            options: [
              {
                key: "A",
                title: "30 % Anzahlung bei Buchung + Rest 14 Tage (2 % Skonto bei rascher Zahlung)",
                sub: "Deckt deinen Start-Einkauf ab und wirkt professionell und fair.",
                quality: "ok",
                delta: { cash: 450, trust: 0.2, legal: 0 },
                contractTag: "30 % Anzahlung + 14 T. / 2 % Skonto",
                feedback: "Genau so machen es Profis! Die Anzahlung deckt deine Vorkosten, Martin H. findet die Konditionen fair, und dein Konto bleibt entspannt flüssig (+€ 450)."
              },
              {
                key: "B",
                title: "100 % erst 60 Tage nach dem Event",
                sub: "Du streckst alle € 1.250 zwei Monate lang vor, ohne jede Sicherheit.",
                quality: "warn",
                delta: { cash: 250, trust: 0.1, legal: -5 },
                contractTag: "60 Tage Zahlungsziel (Liquiditätsdruck)",
                feedback: "Für Martin H. bequem, für dich als Jungunternehmen aber riskant: Du wartest zwei Monate auf dein Geld und trägst das volle Ausfallrisiko."
              },
              {
                key: "C",
                title: "Sofort 100 % bar auf die Hand vor Vertragsabschluss",
                sub: "Du misstraust allem und verlangst sofort den gesamten Betrag in bar.",
                quality: "bad",
                delta: { cash: 180, trust: -0.3, legal: 0 },
                contractTag: "100 % Vorkasse bar (Preisabschlag)",
                feedback: "Das wirkt unprofessionell – Martin H. akzeptiert nur mit saftigem Preisnachlass und zögert bei einer Weiterempfehlung."
              }
            ]
          },
          {
            roundNo: 3,
            label: "Zug 3 · Liefertermin & Verzug",
            brief: "Letzter Punkt im Vertrag: Das Fest öffnet am Samstag punkt 11:00 Uhr. Wie regelt ihr Lieferzeit und möglichen Lieferverzug?",
            explainTitle: "Kurz erklärt: Lieferverzug & Fixgeschäft (§ 918 / § 919 ABGB)",
            explainText: "Bei einem normalen Kaufvertrag setzt man bei Verspätung eine angemessene <strong>Nachfrist</strong> (§ 918 ABGB). Bei einem zeitkritischen Event mit fixem Termin („genau bis Samstag 10:30 Uhr“) vereinbart man oft ein <strong>Fixgeschäft</strong> (§ 919 ABGB) – dann muss klar sein, wann aufgebaut ist.",
            explainExample: "<strong>Praxisbeispiel:</strong> Eine Hochzeitstorte oder das Catering für ein Stadtfest nützt am Montag danach niemandem mehr – klare Zeiten schützen beide Seiten.",
            options: [
              {
                key: "A",
                title: "Fixer Aufbau-Termin (Sa 10:00) + klare Notfall- & Nachfrist-Regel",
                sub: "Beide Seiten wissen genau, wann geliefert wird, inklusive 30-Minuten-Puffer vor Start.",
                quality: "ok",
                delta: { cash: 350, trust: 0.2, legal: 0 },
                contractTag: "Fixer Termin Sa 10:00 + Puffer",
                feedback: "Vertrag perfekt abgeschlossen! Das Event am Samstag wird ein voller Erfolg, Martin H. empfiehlt " + firmName + " weiter und der volle Reingewinn landet am Konto (+€ 350)!"
              },
              {
                key: "B",
                title: "Gar keinen Termin hineinschreiben („irgendwann Samstag“)",
                sub: "Du willst dich nicht festlegen und lässt die Uhrzeit offen.",
                quality: "bad",
                delta: { cash: 120, trust: -0.3, legal: -10 },
                contractTag: "Kein Liefertermin (Chaos beim Aufbau)",
                feedback: "Beim Aufbau kommt es zu Missverständnissen, Gäste warten – Martin H. kürzt die Rechnung. Ein klarer Termin im Vertrag hätte das leicht verhindert."
              },
              {
                key: "C",
                title: "Überzogene € 5.000 Vertragsstrafe zu deinen Lasten unterschreiben",
                sub: "Um schnell fertig zu werden, unterschreibst du eine extreme Pönale bei 5 Minuten Verspätung.",
                quality: "warn",
                delta: { cash: 150, trust: 0, legal: -12 },
                contractTag: "Riskante € 5.000 Pönale",
                feedback: "Vorsicht bei unfairen Vertragsstrafen! Eine Pönale, die mehr als doppelt so hoch ist wie der gesamte Auftrag, kann ein junges Unternehmen ernsthaft gefährden."
              }
            ]
          }
        ]
      }
    ];
  },

  competencies: [
    { title: "Anpreisung vs. Anbot", desc: "Unverbindliche Werbung von verbindlichen Anboten unterscheiden (§ 861 ABGB)." },
    { title: "Angebotsvergleich & Skonto", desc: "Freibleibend, ab Werk/frei Haus und Skonto-Vorteile sicher berechnen." },
    { title: "FAGG-Rücktrittsrecht", desc: "14-tägigen Rücktritt im österreichischen Onlinehandel korrekt abwickeln." },
    { title: "Mängelrüge nach § 377 UGB", desc: "Offene Mängel im Unternehmergeschäft sofort festhalten und unverzüglich rügen." },
    { title: "Vertragsverhandlung", desc: "Bindungsfrist, Anzahlung und Lieferverzug (§ 918/919 ABGB) sauber regeln." }
  ],

  roadmap: [
    { chapter: "Kapitel 2 · Bald", title: "Marketing, 4P & USP", desc: "Zielgruppe schärfen, Preis- & Kommunikationsmix planen und dein Alleinstellungsmerkmal aufbauen." },
    { chapter: "Kapitel 3 · Bald", title: "Preis & Kalkulation", desc: "Bezugskalkulation, Handelsspanne, Break-even-Point und echte Gewinn-Rechnungen meistern." },
    { chapter: "Kapitel 4 · Bald", title: "Rechtsformen & Gründung", desc: "Einzelunternehmen, OG, KG oder GmbH? Haftung, Steuern und Gewerbeanmeldung in Österreich." }
  ]
};
