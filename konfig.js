/* =====================================================================
   KONFIGURATION – die EINZIGE Stelle mit Server-Adressen.
   Wird von index.html, beamer.html und lehrkraft.html eingebunden (relativer Pfad).
   Umzug auf einen anderen Hoster: nur diese Datei anpassen (siehe docs/UMZUG.md).
   ===================================================================== */
window.BT_KONFIG = {
  // Lizenzserver (Ordner mit api/activate.php, api/klasse.php, api/lehrer.php …)
  lizenzServer: "https://profmasar.at/lizenz",
  // Öffentlicher Ed25519-Schlüssel des Lizenzservers (Verwaltung → „Öffentlicher Schlüssel“). Nur zum Prüfen, nicht geheim.
  lizenzSchluessel: "hPIe9Y7wg5qx37fb3G+RdsA+BcdGa4Sx/+KOrFzhvjU=",
  // Live-Klasse und anonymes Feedback (Ordner mit sitzung.php, fall.php, versuch.php, feedback.php, konto.php)
  liveServer: "https://profmasar.at/live",
  // Rechtstexte (Link im Fuß der Lizenzseite). Beim Umzug hier ändern.
  impressum: "https://profmasar.at/impressum.html",
  datenschutz: "https://profmasar.at/datenschutz.html",
  // Testmodus: true = KEIN Server. Lizenzen, Klassen und Plätze werden in diesem Browser nachgestellt (lizenz-test.js),
  // gut sichtbar beschriftet, nur mit Testschlüsseln BT-TEST-…. Für den echten Betrieb: false.
  testmodus: true
};
