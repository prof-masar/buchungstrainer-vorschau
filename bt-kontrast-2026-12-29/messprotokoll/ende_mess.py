import sys, json
sys.path.insert(0,'/tmp/bt-kontrast')
from messen import messen
from playwright.sync_api import sync_playwright
erg={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for B in ['vorher','nachher']:
      for modus in ['normal','bf']:
        for frei in [False, True]:
            ctx=b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg=ctx.new_page(); errs=[]
            pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://127.0.0.1:18997/{B}/index.html', wait_until='networkidle'); pg.wait_for_timeout(1500)
            if pg.locator('#bt-tour-zu').is_visible(): pg.locator('#bt-tour-zu').click(); pg.wait_for_timeout(300)
            if frei:
                pg.locator('#sd-frei-btn').scroll_into_view_if_needed(); pg.locator('#sd-frei-btn').click(); pg.wait_for_timeout(1000)
            if modus=='bf': pg.evaluate("document.documentElement.classList.add('bf-kontrast')"); pg.wait_for_timeout(400)
            pg.locator('.boss-super').first.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
            alle=[]; ax={}
            ms, ax = messen(pg, 'ende')
            key=f'{B}-{modus}'+('-frei' if frei else '')
            erg[key]={'mess':ms, 'konsole':errs}
            ctx.close()
    b.close()
json.dump(erg, open('/tmp/bt-kontrast/ende_mess.json','w'), ensure_ascii=False, indent=1)
for k,v in erg.items():
    ms=v['mess']
    rel=[i for i in ms if any(s in i['pfad'] for s in ['kicker','frei-btn','boss-karte','sd-tf'])]
    bad=[i for i in ms if i['verstoss'] and not i.get('miniatur')]
    ausbad=[i for i in ms if i.get('aus') and i['wert']<i['soll']-0.005 and not i.get('miniatur')]
    print('==',k,'gemessen',len(ms),'verst',len(bad),'gesperrt-unter-soll',len(ausbad),'konsole',len(v['konsole']))
    for i in rel: print('   ',i['art'],i['text'][:32],i['wert'],i.get('groesse'),'aus' if i.get('aus') else '', 'VERSTOSS' if i['verstoss'] else '')
    for i in bad+ausbad: print('    ! ',i['art'],i['text'][:32],i['wert'],i['pfad'][-40:])
