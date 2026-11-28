#!/usr/bin/env python3
"""Fügt Links, KI-Hinweis und Menü in index.html und beamer.html ein.
Kleine, in sich geschlossene Änderungen, keine Lizenz- oder Barrierefreiheits-Logik."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KI = "Die Stimme in diesem Erklärvideo ist computergenerierte (KI-)Sprache, es spricht keine reale Person."

CSS = """
/* Rechtstexte: Menü, Fuß, Hinweis zur Computerstimme */
.top-zeile{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:8px 16px}
.top-titel{min-width:0;flex:1 1 200px}
.app-menu{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:center;font-size:.88rem}
.app-menu a{color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;min-height:44px;display:inline-flex;align-items:center}
.unit-foot{flex-wrap:wrap}
.ki-stimme{flex:1 0 100%;margin:4px 0 8px 0;font-size:.82rem;line-height:1.4;color:var(--muted);font-weight:500}
.vidbox .ki-stimme{color:#d7dde3;font-size:.9rem;margin:0 0 8px;flex:none}
"""

HEADER_ALT = '<header class="top"><div class="wrap"><h1 id="titel">Buchungstrainer Rechnungswesen</h1><div class="sub" id="untertitel"></div></div></header>'
HEADER_NEU = (
    '<header class="top"><div class="wrap"><div class="top-zeile"><div class="top-titel">'
    '<h1 id="titel">Buchungstrainer Rechnungswesen</h1><div class="sub" id="untertitel"></div></div>'
    '<nav class="app-menu" aria-label="Menü">'
    '<a href="impressum.html">Impressum</a>'
    '<a href="datenschutz.html">Datenschutz</a>'
    '<a href="mailto:kontakt@profmasar.at">Support</a>'
    "</nav></div></div></header>"
)

HELPERS = f"""
const KI_STIMME_SATZ = {KI!r};
function kiStimmeHtml() {{
  return `<p class="ki-stimme">${{KI_STIMME_SATZ}}</p>`;
}}
function rechtFooterHtml() {{
  return ` · <a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a><br>Support: <a href="mailto:kontakt@profmasar.at">kontakt@profmasar.at</a>`;
}}
"""

VIDTHUMBS_ALT = """function videoThumbsHtml(nr) {
  const vs = videosVor(nr);
  if (!vs.length) return "";
  const inner = vs.map((V, i) => videoThumbHtml(V, i)).join("");
  return vs.length > 1 ? `<div class="vidthumbs">${inner}</div>` : inner;
}"""

VIDTHUMBS_NEU = """function videoThumbsHtml(nr) {
  const vs = videosVor(nr);
  if (!vs.length) return "";
  const inner = vs.map((V, i) => videoThumbHtml(V, i)).join("");
  const thumbs = vs.length > 1 ? `<div class="vidthumbs">${inner}</div>` : inner;
  return thumbs + kiStimmeHtml();
}"""

# Insert KI notice between vidkopf and vidbuehne in both player templates
KOPF_ZU_BUEHNE = "</button></div>\n    <div class=\"vidbuehne\"><video"
KOPF_ZU_BUEHNE_NEU = "</button></div>\n    ${kiStimmeHtml()}\n    <div class=\"vidbuehne\"><video"

FOOT_CLOSE = "</footer>"
FOOT_NEU_CLOSE = "${rechtFooterHtml()}</footer>"


def einmal(text: str, alt: str, neu: str, name: str) -> str:
    n = text.count(alt)
    if n != 1:
        raise SystemExit(f"{name}: erwartet 1 Treffer, gefunden {n}\n--- suche ---\n{alt[:200]}")
    return text.replace(alt, neu, 1)


def mehrmals(text: str, alt: str, neu: str, name: str, mindestens: int = 1) -> str:
    n = text.count(alt)
    if n < mindestens:
        raise SystemExit(f"{name}: erwartet mindestens {mindestens} Treffer, gefunden {n}")
    return text.replace(alt, neu)


def patch(pfad: Path) -> None:
    text = pfad.read_text(encoding="utf-8")
    # CSS nach footer.foot a-Regel
    css_anker = "footer.foot a{color:inherit;text-decoration:underline}\n"
    text = einmal(text, css_anker, css_anker + CSS, f"{pfad.name} CSS")

    text = einmal(text, HEADER_ALT, HEADER_NEU, f"{pfad.name} Header")

    # Helper-Funktionen direkt nach der esc-Zeile
    lines = text.splitlines(keepends=True)
    treffer = [i for i, l in enumerate(lines) if l.startswith("const esc = s =>") and "&#39;" in l]
    if len(treffer) != 1:
        raise SystemExit(f"{pfad.name} Helpers: {len(treffer)} esc-Zeilen")
    i = treffer[0]
    if "kiStimmeHtml" in "".join(lines[i:i+12]):
        raise SystemExit(f"{pfad.name} Helpers schon vorhanden")
    lines.insert(i + 1, HELPERS if HELPERS.endswith("\n") else HELPERS + "\n")
    text = "".join(lines)

    text = einmal(text, VIDTHUMBS_ALT, VIDTHUMBS_NEU, f"{pfad.name} videoThumbsHtml")

    n_player = text.count(KOPF_ZU_BUEHNE)
    if n_player < 1:
        raise SystemExit(f"{pfad.name}: Player-Übergang nicht gefunden")
    text = text.replace(KOPF_ZU_BUEHNE, KOPF_ZU_BUEHNE_NEU)

    # Footer: Zusatz vor </footer> in den Template-Literals, aber nicht in CSS
    # Nur die echten Footer-Templates enthalten class="foot"
    count = 0
    out = []
    i = 0
    needle = '<footer class="foot">'
    while True:
        j = text.find(needle, i)
        if j < 0:
            out.append(text[i:])
            break
        k = text.find("</footer>", j)
        if k < 0:
            raise SystemExit(f"{pfad.name}: Footer ohne Ende")
        stuck = text[j:k]
        if "rechtFooterHtml()" in stuck:
            out.append(text[i:k])
        else:
            out.append(text[i:k])
            out.append("${rechtFooterHtml()}")
            count += 1
        i = k
    text = "".join(out)
    if count < 1:
        raise SystemExit(f"{pfad.name}: keinen Footer ergänzt")

    pfad.write_text(text, encoding="utf-8")
    print(f"{pfad.name}: Player-Hinweise {n_player}, Footer {count}")


def main() -> None:
    for name in ("index.html", "beamer.html"):
        patch(ROOT / name)


if __name__ == "__main__":
    main()
