import sys, json
sys.path.insert(0, '/tmp/bt-kontrast')
from messen import messen
from playwright.sync_api import sync_playwright

def warte(pg, ms=1100):
    pg.wait_for_timeout(ms)

def start_beamer(pg, B):
    pg.goto(B + 'lehrkraft.html?demo=1', wait_until='networkidle'); warte(pg, 1400)

def klick(pg, sel, ms=1100):
    pg.locator(sel).first.click(timeout=6000); warte(pg, ms)

def start_schueler(pg, B):
    pg.goto(B + 'index.html', wait_until='networkidle'); warte(pg, 1200)
    if pg.locator('#bt-tour-zu').is_visible():
        pg.locator('#bt-tour-zu').click(); warte(pg, 500)

def uebung(pg, B):
    start_schueler(pg, B)
    pg.locator('.qs-kachel-wahl').first.click(timeout=6000); warte(pg, 1500)
    for sel in ['#fgok', 'button:has-text("Weiter")', 'button:has-text("Starten")', 'button:has-text("Los geht")']:
        try:
            l = pg.locator(sel).first
            if l.is_visible(): l.click(timeout=2000); warte(pg, 800)
        except Exception: pass

def live_tempo(pg, B):
    start_beamer(pg, B); klick(pg, '#ls-tempo')
    pg.locator('.ls-lw-wahl').first.click(); warte(pg, 400)
    klick(pg, '#ls-los', 1800)

def boss(pg, B):
    start_beamer(pg, B); klick(pg, '#ls-tempo')
    pg.locator('button', has_text='Beleg-Kobold').first.click(); warte(pg, 400)
    klick(pg, '#ls-los', 1800)

def duell(pg, B):
    start_beamer(pg, B); klick(pg, '#lk-tf-hub')
    pg.locator('.lkd-station').first.click(); warte(pg, 700)

def erklaeren(pg, B):
    start_beamer(pg, B); klick(pg, '#ls-quick')
    pg.locator('.ls-lw-wahl').first.click(); warte(pg, 400)
    klick(pg, '#ls-los', 1800)

def bf_oeffnen(pg):
    pg.locator('.bf-knopf:visible').first.click(); warte(pg, 700)

ANSICHTEN = [
  ('beamer-start', start_beamer),
  ('beamer-erklaeren-wahl', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-quick'))),
  ('beamer-erklaeren-aufgabe', erklaeren),
  ('beamer-uebungsstunde-wahl', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-tempo'))),
  ('beamer-live', live_tempo),
  ('beamer-live-beleg-gross', lambda pg, B: (live_tempo(pg, B), pg.locator('.lk-kachel').nth(1).click(), warte(pg, 1500))),
  ('beamer-boss', boss),
  ('beamer-theorie-duell', duell),
  ('beamer-pruefung', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-lzk'))),
  ('beamer-schularbeit', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-sa'))),
  ('beamer-hausuebung', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-ka-hue'))),
  ('beamer-fortschritt', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-ka-fort'))),
  ('beamer-themen-freigabe', lambda pg, B: (start_beamer(pg, B), klick(pg, '#ls-kl-freigeben'))),
  ('beamer-barrierefreiheit', lambda pg, B: (start_beamer(pg, B), bf_oeffnen(pg))),
  ('lehrkraft', lambda pg, B: (pg.goto(B + 'lehrkraft.html', wait_until='networkidle'), warte(pg, 1400))),
  ('schueler-start', start_schueler),
  ('schueler-uebung', uebung),
  ('schueler-barrierefreiheit', lambda pg, B: (start_schueler(pg, B), bf_oeffnen(pg))),
]

def lauf(B, tag, groessen=((1920, 1080),), kontrast=False, nur=None, shots=True):
    alle, axes, fehler = [], {}, {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in groessen:
            for name, fn in ANSICHTEN:
                if nur and name not in nur: continue
                ctx = b.new_context(viewport={'width': w, 'height': h}, locale='de-AT')
                pg = ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
                key = f'{name}@{w}' + ('-kontrast' if kontrast else '')
                try:
                    fn(pg, B)
                    if kontrast:
                        pg.evaluate("document.documentElement.classList.add('bf-kontrast')"); warte(pg, 400)
                    # Demo-Band gibt es nur in der Vorschau; ausblenden, damit die Messung dem Live-Zustand entspricht
                    pg.evaluate("() => { const b = document.getElementById('lk-demo-band'); if (b) b.style.display = 'none'; }")
                    pg.evaluate("() => window.dispatchEvent(new Event('resize'))")
                    warte(pg, 400)
                    if shots:
                        pg.screenshot(path=f'/tmp/bt-kontrast/{tag}_{key}.png')
                    erg, ax = messen(pg, key)
                    alle += erg; axes[key] = ax
                    # lange Seiten: weiter unten messen
                    hoehe = pg.evaluate("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)")
                    if hoehe > h * 1.3 and name.startswith('schueler'):
                        pg.evaluate(f"window.scrollTo(0, {h})"); warte(pg, 500)
                        erg2, _ = messen(pg, key + '-unten', axe=False)
                        alle += erg2
                except Exception as e:
                    fehler[key] = str(e)[:300]
                fehler.setdefault('konsole:' + key, errs)
                ctx.close()
        b.close()
    return alle, axes, fehler

if __name__ == '__main__':
    B, tag = sys.argv[1], sys.argv[2]
    nur = sys.argv[3].split(',') if len(sys.argv) > 3 and sys.argv[3] != '-' else None
    kontrast = len(sys.argv) > 4 and sys.argv[4] == 'k'
    groessen = ((1920, 1080), (1280, 800)) if len(sys.argv) > 5 and sys.argv[5] == '2' else ((1920, 1080),)
    alle, axes, fehler = lauf(B, tag, groessen, kontrast, nur)
    json.dump({'mess': alle, 'axe': axes, 'fehler': fehler}, open(f'/tmp/bt-kontrast/{tag}.json', 'w'), ensure_ascii=False, indent=1)
    v = [m for m in alle if m['verstoss']]
    print(tag, 'gemessen', len(alle), 'verstoesse', len(v), 'text', len([m for m in v if m['art'] != 'ui']), 'ui', len([m for m in v if m['art'] == 'ui']))
    for k, a in axes.items():
        if a and 'v' in a:
            cc = [x for x in a['v'] if x['id'] == 'color-contrast']
            print(' axe', k, 'verstoesse', sum(x['n'] for x in a['v']), 'kontrast', sum(x['n'] for x in cc), 'andere', [x['id'] + ':' + str(x['n']) for x in a['v'] if x['id'] != 'color-contrast'])
    for k, f in fehler.items():
        if f: print(' fehler', k, f if isinstance(f, str) else f[:3])
