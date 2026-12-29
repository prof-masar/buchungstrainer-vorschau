from playwright.sync_api import sync_playwright
import lauf
from PIL import Image
import io, numpy as np
def lum(a):
    a=a/255.0
    a=np.where(a<=0.03928, a/12.92, ((a+0.055)/1.055)**2.4)
    return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def ratio(l1,l2):
    hi=np.maximum(l1,l2); lo=np.minimum(l1,l2); return (hi+0.05)/(lo+0.05)
JS = """() => { const e=document.activeElement; if(!e||e===document.body) return null; const c=getComputedStyle(e); const r=e.getBoundingClientRect(); return {cls:(e.className||e.tagName).toString().slice(0,40), ow:parseFloat(c.outlineWidth), os:c.outlineStyle, oc:c.outlineColor, off:parseFloat(c.outlineOffset)||0, fv:e.matches(':focus-visible'), r:[r.left,r.top,r.width,r.height]} }"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for B in ['vorher','nachher']:
      for ansicht in ['beamer-start','beamer-erklaeren-wahl','beamer-live','schueler-start','schueler-uebung','lehrkraft']:
       for modus in ['normal','bf']:
        pg=b.new_page(viewport={'width':1920,'height':1080})
        dict(lauf.ANSICHTEN)[ansicht](pg, f'http://127.0.0.1:18997/{B}/')
        if modus=='bf': pg.evaluate("document.documentElement.classList.add('bf-kontrast')"); pg.wait_for_timeout(300)
        pg.locator('body').press('Tab')
        werte=[]
        for i in range(14):
            pg.wait_for_timeout(120)
            info=pg.evaluate(JS)
            if info and info['fv'] and info['os']!='none' and info['ow']>0:
                x,y,w,h=info['r']; off=info['off']; ow=info['ow']
                img=np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(float)
                H,W=img.shape[:2]
                # Ringpixel: Mitte der Outline
                pts=[]
                m=off+ow/2
                for t in np.linspace(0.15,0.85,8):
                    pts += [(x+w*t, y-m),(x+w*t, y+h+m),(x-m, y+h*t),(x+w+m, y+h*t)]
                aussen=[]
                m2=off+ow+3
                for t in np.linspace(0.15,0.85,8):
                    aussen += [(x+w*t, y-m2),(x+w*t, y+h+m2),(x-m2, y+h*t),(x+w+m2, y+h*t)]
                def px(ps):
                    out=[]
                    for px_,py_ in ps:
                        xi,yi=int(round(px_)),int(round(py_))
                        if 0<=xi<W and 0<=yi<H: out.append(img[yi,xi])
                    return np.array(out) if out else None
                ring=px(pts); aus=px(aussen)
                if ring is not None and aus is not None:
                    lr=np.median(lum(ring)); la=np.median(lum(aus))
                    werte.append((round(float(ratio(lr,la)),2), info['cls'], ow))
            pg.keyboard.press('Tab')
        schlecht=sorted(werte)[:3]
        ohne=[w for w in werte if w[0]<3]
        print(B, ansicht, modus, 'fokusse',len(werte),'unter3',len(ohne),'schlechteste',schlecht)
        pg.close()
    b.close()
