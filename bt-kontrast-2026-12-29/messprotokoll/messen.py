# Kontrastmessung: axe-core + eigene Pixelmessung gegen den tatsaechlich gerenderten Hintergrund.
import io, json, sys, math
import numpy as np
from PIL import Image

AXE = open('/tmp/bt-kontrast/axe.min.js', encoding='utf-8').read()

SAMMELN = r"""
() => {
  const out = [];
  const sichtbar = el => {
    if (!el.getClientRects().length) return false;
    let p = el;
    while (p && p.nodeType === 1) {
      const c = getComputedStyle(p);
      if (c.visibility === 'hidden' || c.display === 'none' || parseFloat(c.opacity) === 0) return false;
      p = p.parentElement;
    }
    return true;
  };
  const deaktiviert = el => !!el.closest('[disabled],[aria-disabled="true"],fieldset[disabled]');
  const pfad = el => {
    const t = [];
    let p = el;
    while (p && p.nodeType === 1 && t.length < 4) {
      let s = p.tagName.toLowerCase();
      if (p.id) s += '#' + p.id;
      else if (p.classList.length) s += '.' + [...p.classList].slice(0, 2).join('.');
      t.unshift(s); p = p.parentElement;
    }
    return t.join(' > ');
  };
  const parse = s => { const m = (s || '').match(/[\d.]+/g); if (!m) return [0,0,0,0]; return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1]; };
  const bildDahinter = el => {
    let p = el;
    while (p && p.nodeType === 1) {
      const c = getComputedStyle(p);
      if (c.backgroundImage && c.backgroundImage !== 'none') return true;
      const bg = parse(c.backgroundColor);
      if (bg[3] >= 0.99) return false;
      p = p.parentElement;
    }
    return false;
  };
  const deckkraft = el => { let o = 1, p = el; while (p && p.nodeType === 1) { o *= parseFloat(getComputedStyle(p).opacity); p = p.parentElement; } return o; };
  const clipGrenzen = el => {
    let top = 0, bottom = innerHeight, p = el.parentElement;
    while (p && p.nodeType === 1) {
      const c = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(c.overflow + c.overflowX + c.overflowY)) {
        const q = p.getBoundingClientRect();
        top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom);
      }
      p = p.parentElement;
    }
    return [top, bottom];
  };
  const imBild = r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  const srOnly = el => {
    let q0 = el;
    while (q0 && q0.nodeType === 1) {
      const c = getComputedStyle(q0);
      if (c.clip === 'rect(0px, 0px, 0px, 0px)' || (c.clipPath && c.clipPath !== 'none' && c.clipPath.indexOf('inset(50%') >= 0)) return true;
      const q = q0.getBoundingClientRect();
      if (q.width <= 2 && q.height <= 2 && /(hidden|clip)/.test(c.overflow + c.overflowX + c.overflowY)) return true;
      q0 = q0.parentElement;
    }
    return false;
  };
  const beschnitten = (el, r) => {
    // von Vorfahren mit overflow hidden abgeschnitten?
    let p = el.parentElement;
    while (p && p.nodeType === 1) {
      const c = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(c.overflow + c.overflowX + c.overflowY)) {
        const q = p.getBoundingClientRect();
        if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1 || r.right <= q.left + 1 || r.left >= q.right - 1) return true;
      }
      p = p.parentElement;
    }
    return false;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const txt = n.textContent.replace(/\s+/g, ' ').trim();
    if (!txt) continue;
    const el = n.parentElement;
    if (!el || /^(script|style|noscript|title|option)$/i.test(el.tagName)) continue;
    if (el.closest('svg') ) continue;
    if (!sichtbar(el)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    const rects = [...rg.getClientRects()].filter(imBild);
    if (!rects.length) continue;
    if (beschnitten(el, rects[0]) || srOnly(el)) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    // verdeckt? Mittelpunkt muss zum Element oder Nachfahren gehoeren
    const r0 = rects[0];
    const cx = Math.min(innerWidth - 1, Math.max(0, r0.left + r0.width / 2)), cy = Math.min(innerHeight - 1, Math.max(0, r0.top + r0.height / 2));
    const top = document.elementFromPoint(cx, cy);
    if (top && !(el.contains(top) || top.contains(el))) continue;
    const c = getComputedStyle(el);
    if (c.webkitTextFillColor && /rgba\(.*,\s*0\)/.test(c.webkitTextFillColor)) continue;
    out.push({ art: 'text', pfad: pfad(el), text: txt.slice(0, 70), farbe: c.color, groesse: parseFloat(c.fontSize), gewicht: parseInt(c.fontWeight) || 400,
      deckkraft: deckkraft(el), bild: bildDahinter(el), aus: deaktiviert(el),
      rects: rects.map(r => { const [ct, cb] = clipGrenzen(el); const t = Math.max(r.top, ct), bo = Math.min(r.bottom, cb); return [r.left, t, r.width, Math.max(0.5, bo - t)]; }) });
  }
  // Formularfelder: Wert bzw. Platzhalter
  for (const el of document.querySelectorAll('input,textarea,select')) {
    if (!sichtbar(el) || !imBild(el.getBoundingClientRect())) continue;
    const typ = (el.type || '').toLowerCase();
    if (/^(checkbox|radio|range|color|file|hidden|submit|button|image)$/.test(typ)) continue;
    const r = el.getBoundingClientRect();
    let farbe, txt;
    if (el.tagName === 'SELECT') { txt = el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : ''; farbe = getComputedStyle(el).color; }
    else if (el.value) { txt = el.value; farbe = getComputedStyle(el).color; }
    else if (el.placeholder) { txt = el.placeholder; farbe = getComputedStyle(el, '::placeholder').color; }
    else continue;
    const tc = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (tc && !(el.contains(tc) || tc.contains(el))) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    const c = getComputedStyle(el);
    out.push({ art: 'feld', pfad: pfad(el), text: String(txt).slice(0, 70), farbe, groesse: parseFloat(c.fontSize), gewicht: parseInt(c.fontWeight) || 400,
      deckkraft: deckkraft(el), bild: bildDahinter(el), aus: deaktiviert(el), innen: true,
      rects: [[r.left + 4, r.top + 3, Math.max(1, r.width - 8), Math.max(1, r.height - 6)]] });
  }
  // UI-Elemente: Rahmen von Bedienelementen gegen Umgebung (WCAG 1.4.11)
  for (const el of document.querySelectorAll('button,input,select,textarea,[role=button]')) {
    if (!sichtbar(el) || deaktiviert(el)) continue;
    const r = el.getBoundingClientRect();
    if (!imBild(r) || r.width < 8 || r.height < 8) continue;
    if (beschnitten(el, r) || srOnly(el)) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    if (el.closest('details:not([open])') && !el.closest('summary')) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const top = document.elementFromPoint(cx, cy);
    if (top && !(el.contains(top) || top.contains(el))) continue;
    const c = getComputedStyle(el);
    if (el.tagName === 'IMG') continue;
    if (el.classList.contains('bm-bhit') || el.classList.contains('bm-hit')) continue;  // Textschaltflaechen im Beleg, durch ihren Text erkennbar
    if (deckkraft(el) < 0.5) continue;
    const bw = Math.max(parseFloat(c.borderTopWidth) || 0, parseFloat(c.borderLeftWidth) || 0);
    const bc = parse(c.borderTopColor);
    if (bw < 1 || bc[3] < 0.5 || c.borderTopStyle === 'none') continue;
    out.push({ art: 'ui', pfad: pfad(el), text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g,' ').slice(0, 50),
      farbe: c.borderTopColor, innenfarbe: c.backgroundColor, bw, schatten: c.boxShadow, bild: bildDahinter(el.parentElement || el),
      rect: [r.left, r.top, r.width, r.height] });
  }
  return out;
}
"""

VERSTECKEN = r"""
() => {
  const s = document.createElement('style'); s.id = 'km-verstecken';
  s.textContent = 'body *:not(svg):not(svg *), body *::before, body *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; caret-color: transparent !important; } input::placeholder, textarea::placeholder { color: transparent !important; -webkit-text-fill-color: transparent !important; }';
  document.head.appendChild(s);
}
"""

def lin(v):
    v = v / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)

def lum(rgb):
    return 0.2126 * lin(rgb[..., 0]) + 0.7152 * lin(rgb[..., 1]) + 0.0722 * lin(rgb[..., 2])

def ratio(l1, l2):
    a, b = np.maximum(l1, l2), np.minimum(l1, l2)
    return (a + 0.05) / (b + 0.05)

def farbe(s):
    import re
    m = re.findall(r'[\d.]+', s or '')
    if not m: return (0, 0, 0, 1.0)
    a = float(m[3]) if len(m) > 3 else 1.0
    return (float(m[0]), float(m[1]), float(m[2]), a)

def messen(pg, ansicht, axe=True):
    pg.wait_for_timeout(250)
    items = pg.evaluate(SAMMELN)
    png_mit = pg.screenshot(full_page=False)
    pg.evaluate(VERSTECKEN)
    pg.wait_for_timeout(120)
    png = pg.screenshot(full_page=False)
    pg.evaluate("() => { const s = document.getElementById('km-verstecken'); if (s) s.remove(); }")
    bg = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(float)
    mit = np.asarray(Image.open(io.BytesIO(png_mit)).convert('RGB')).astype(float)
    H, W = bg.shape[:2]
    dpr = W / pg.viewport_size['width']
    erg = []
    for it in items:
        if it['art'] in ('text', 'feld'):
            px = []
            for (x, y, w, h) in it['rects']:
                x0, y0 = int(max(0, math.floor(x * dpr))), int(max(0, math.floor(y * dpr)))
                x1, y1 = int(min(W, math.ceil((x + w) * dpr))), int(min(H, math.ceil((y + h) * dpr)))
                if x1 <= x0 or y1 <= y0: continue
                teil = bg[y0:y1, x0:x1]
                if it['art'] == 'text':
                    # Nur Pixel, die zur Schrift gehoeren (Vergleich mit und ohne Schrift), plus 1 px Umfeld
                    diff = np.abs(mit[y0:y1, x0:x1] - teil).max(axis=2) > 12
                    if diff.any():
                        erw = diff.copy()
                        erw[1:, :] |= diff[:-1, :]; erw[:-1, :] |= diff[1:, :]
                        erw[:, 1:] |= diff[:, :-1]; erw[:, :-1] |= diff[:, 1:]
                        teil = teil[erw]
                    else:
                        teil = teil.reshape(-1, 3)
                px.append(teil.reshape(-1, 3))
            if not px: continue
            px = np.concatenate(px)
            if px.size == 0: continue
            fr, fg, fb, fa = farbe(it['farbe'])
            alpha = fa * it.get('deckkraft', 1)
            # Textfarbe ueber jeden Hintergrundpixel mischen, falls halbtransparent
            fgp = np.array([fr, fg, fb])
            gemischt = px * (1 - alpha) + fgp * alpha
            lf = lum(gemischt)
            lb = lum(px)
            rr = ratio(lf, lb)
            schlechtester = float(rr.min())
            p5 = float(np.percentile(rr, 5))
            median = float(np.median(rr))
            gross = it['groesse'] >= 24 or (it['groesse'] >= 18.66 and it['gewicht'] >= 700)
            soll = 3.0 if gross else 4.5
            # unguenstigstes Perzentil: 5. Perzentil
            wert = p5
            erg.append({ 'ansicht': ansicht, 'art': it['art'], 'pfad': it['pfad'], 'text': it['text'], 'farbe': it['farbe'],
              'groesse': round(it['groesse'], 1), 'gewicht': it['gewicht'], 'bild': it['bild'], 'aus': it['aus'],
              'soll': soll, 'wert': round(wert, 2), 'min': round(schlechtester, 2), 'median': round(median, 2),
              'hoehe_px': round(max(r[3] for r in it['rects']), 1),
              'miniatur': max(r[3] for r in it['rects']) < 6,
              'verstoss': (not it['aus']) and wert < soll - 0.005 and not (max(r[3] for r in it['rects']) < 6 and median >= soll - 0.005) })
        else:
            x, y, w, h = it['rect']
            bw = max(1, it['bw'])
            def streifen(a, b, c, d):
                x0, y0 = int(max(0, math.floor(a * dpr))), int(max(0, math.floor(b * dpr)))
                x1, y1 = int(min(W, math.ceil(c * dpr))), int(min(H, math.ceil(d * dpr)))
                if x1 <= x0 or y1 <= y0: return None
                return bg[y0:y1, x0:x1].reshape(-1, 3)
            # Rahmenpixel: schmaler Streifen auf der Rahmenlinie; aussen: 3 px ausserhalb
            oben_r = streifen(x + w * 0.25, y + bw * 0.2, x + w * 0.75, y + max(bw * 0.8, bw * 0.2 + 0.5))
            aussen = streifen(x + w * 0.25, y - 4, x + w * 0.75, y - 1.5)
            innen = streifen(x + w * 0.25, y + bw + 1.5, x + w * 0.75, y + bw + 4)
            if oben_r is None or aussen is None: continue
            # Rahmenfarbe aus dem CSS (gestrichelte Rahmen haben Luecken, Pixel auf der Linie sind dann Hintergrund)
            rf = farbe(it['farbe'])
            la = lum(aussen)
            a_med = float(np.median(la))
            def misch(f, grund):
                al = f[3]
                return np.array([f[0]*al + grund[0]*(1-al), f[1]*al + grund[1]*(1-al), f[2]*al + grund[2]*(1-al)])
            grund_a = np.median(aussen, axis=0)
            l_r = float(lum(misch(rf, grund_a)))
            kand = [float(ratio(l_r, a_med))]
            innen_med_px = np.median(innen, axis=0) if innen is not None and innen.size else None
            if innen_med_px is not None:
                l_r2 = float(lum(misch(rf, innen_med_px)))
                kand.append(float(ratio(l_r2, float(lum(innen_med_px)))))
            wert = max(kand)  # Rahmen erkennbar, wenn gegen eine der beiden Seiten kontrastreich
            # heller Aussenring (box-shadow 0 0 0 Npx) zaehlt als sichtbare Begrenzung
            import re as _re
            sm = _re.search(r'(rgba?\([^)]*\))\s+0px 0px 0px ([\d.]+)px', it.get('schatten') or '')
            if sm and float(sm.group(2)) >= 1:
                sf = farbe(sm.group(1))
                if sf[3] > 0.5:
                    wert = max(wert, float(ratio(float(lum(misch(sf, grund_a))), a_med)))
            # Auch die Fuellung kann das Bedienelement gegen die Umgebung abgrenzen
            bf = farbe(it.get('innenfarbe', 'rgba(0, 0, 0, 0)'))
            if bf[3] > 0.5:
                l_f = float(lum(misch(bf, grund_a)))
                wert = max(wert, float(ratio(l_f, a_med)))
            elif innen_med_px is not None:
                wert = max(wert, float(ratio(float(lum(innen_med_px)), a_med)))
            erg.append({ 'ansicht': ansicht, 'art': 'ui', 'pfad': it['pfad'], 'text': it['text'], 'farbe': it['farbe'],
              'groesse': None, 'gewicht': None, 'bild': it['bild'], 'aus': False, 'soll': 3.0,
              'wert': round(wert, 2), 'min': round(wert, 2), 'median': round(wert, 2), 'verstoss': wert < 2.995 })
    ax = None
    if axe:
        try:
            pg.add_script_tag(content=AXE)
            ax = pg.evaluate("""async () => { const r = await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] });
              return { v: r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, nodes: v.nodes.slice(0, 40).map(n => ({ ziel: n.target.join(' '), txt: (n.html || '').slice(0, 120), info: (n.any.concat(n.all, n.none).map(c => c.message).join(' ')).slice(0, 220) })) })),
                       unklar: r.incomplete.filter(v => v.id === 'color-contrast').map(v => v.nodes.length)[0] || 0 }; }""")
        except Exception as e:
            ax = { 'fehler': str(e)[:200] }
    return erg, ax
