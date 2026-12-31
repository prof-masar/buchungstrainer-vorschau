# Aufruf: python3 werkzeuge/pruefe_belege.py aufgaben.json [ergebnis.json] --require-personal
import json,sys,re,collections
from pathlib import Path

data=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'aufgaben.json'))
root=Path(__file__).resolve().parent.parent
dec=json.JSONDecoder()

def chart(fn):
 s=(root/fn).read_text()
 d=dec.raw_decode(s[s.index('const DATA = ')+13:])[0]
 return {str(k['nummer']):k['name'] for k in d['konten']}
plan=chart('index.html')
is_person=lambda k:bool(re.fullmatch(r'(20|33)\d{3}',str(k)))

recipient_errors=[]
personal=collections.defaultdict(set)
name_to_accounts=collections.defaultdict(set)
solution_plan=[]
counts=collections.Counter()
cash_party=0
bank_errors=[]
banks={'Saumland Bank AG':('98100','SAUMATWW'),'Praterbank AG':('98200','PRATATWW'),'Uferlicht Bank AG':('98101','UFERATWW'),'Steinbogen Bank AG':('98102','STBGATWW'),'Lindenkai Bank AG':('98103','LIKAATWW')}
house=collections.defaultdict(set)

for o in data['out']:
 if 'err' in o:
  recipient_errors.append(dict(id=o['id'],error=o['err']));continue
 g=o['g'];f=g['fall'];w=f['wir'];wir=w['name']
 ident=[o['id'],wir,o['seed']]
 counts['tasks']+=1
 if wir not in str(f.get('wirSatz') or ''):
  recipient_errors.append(dict(task=ident,error='Wir-sind-Text',text=f.get('wirSatz')))
 for key in ['beleg','zusatzbeleg']:
  b=g['aufgabe'].get(key)
  if not b:continue
  counts['receipts']+=1
  au=b.get('aussteller') or {};em=b.get('empfaenger') or {}
  t=b.get('typ')
  checks=[]
  if t=='Ausgangsrechnung':
   checks=[('Aussteller',au)]
  elif t=='Eingangsrechnung':
   checks=[('Empfänger',em)]
  elif t=='Mahnung' and o['id']=='E10_mahnung_kunde':
   checks=[('Aussteller',au)]
  elif t in ['Kontoauszug','Bankabrechnung','Mahnung','Zahlungsaufforderung']:
   checks=[('Empfänger',em)]
  elif t in ['Abschreibungsbeleg','Eigenbeleg','Inventurliste']:
   checks=[('Aussteller',au)]
  elif t in ['Kassabeleg','Kartenbeleg']:
   if au.get('name')==wir:checks=[('Aussteller',au)]
   elif em.get('name'):checks=[('Empfänger',em)]
   else:
    cash_party+=1
    if float(b.get('brutto') or 0)>400:
     recipient_errors.append(dict(task=ident,type=t,error='Empfänger fehlt über 400 Euro'))
  elif t=='Gutschrift':
   if au.get('name')==wir:checks=[('Aussteller',au)]
   else:checks=[('Empfänger',em)]
  else:
   checks=[('Unbekannt',{})]
  for role,p in checks:
   wrong=p.get('name')!=wir
   if p.get('adresse') and w.get('adresse') and p['adresse']!=w['adresse']:wrong=True
   if p.get('uid') and w.get('uid') and p['uid']!=w['uid']:wrong=True
   if wrong:recipient_errors.append(dict(task=ident,type=t,role=role,actual=p,expected=w))

  invoicing=counts
  if au.get('name')==wir and b.get('bankverbindung'):
   bv=b['bankverbindung'];house[wir].add((bv.get('bank'),bv.get('iban'),bv.get('bic')))
  if t in ['Kontoauszug','Bankabrechnung'] and au.get('name') in banks:
   ko=b.get('konto') or {}
   house[wir].add((au['name'],ko.get('iban'),ko.get('bic')))

 # actual counterparties linked to booked personal accounts
 booked=[str(l['konto']) for l in f.get('loesung') or [] if is_person(l.get('konto'))]
 p=f.get('partner') or {}
 for l in f.get('loesung') or []:
  k=str(l.get('konto'))
  if is_person(k) and plan.get(k)!=l.get('bezeichnung'):
   solution_plan.append((ident,k,l.get('bezeichnung'),plan.get(k)))

 if booked:
  actual=[]
  b=g['aufgabe'].get('beleg') or {}
  for role in ['aussteller','empfaenger']:
   n=(b.get(role) or {}).get('name')
   if n and n!=wir and n not in banks:actual.append(n)
  if p.get('name') and p.get('name')!=wir and p.get('name') not in banks and p['name'] not in actual:
   actual.append(p['name'])
  for k in set(booked):
   for n in actual:
    personal[k].add(n)
    name_to_accounts[n].add(k)

conflicts={k:sorted(v) for k,v in personal.items() if len(v)>1 or (v and plan.get(k) not in v) or any(n!=plan.get(k) for n in v)}
multi={n:sorted(v) for n,v in name_to_accounts.items() if len(v)>1}
for wir,v in house.items():
 if len(v)!=1:bank_errors.append([wir,sorted(v,key=str)])
 for bank,iban,bic in v:
  raw=(iban or '').replace(' ','')
  if bank not in banks or raw[4:9]!=banks[bank][0] or bic!=banks[bank][1]:
   bank_errors.append([wir,bank,iban,bic])

result=dict(counts=dict(counts),recipient_errors=recipient_errors,anonymous_small_cash_receipts=cash_party,
 personal_accounts_checked=len(personal),personal_conflicts=conflicts,companies_with_multiple_accounts=multi,
 mismatched_solution_labels=len(solution_plan),bank_errors=bank_errors)
if len(sys.argv)>2 and not sys.argv[2].startswith('--'):Path(sys.argv[2]).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:(len(v) if isinstance(v,(list,dict)) and k not in ['counts'] else v) for k,v in result.items()},ensure_ascii=False))
if recipient_errors:print('recipient examples',json.dumps(recipient_errors[:8],ensure_ascii=False))
if bank_errors:print('bank examples',bank_errors[:5])
if '--require-personal' in sys.argv and (conflicts or multi or solution_plan):sys.exit(2)
if recipient_errors or bank_errors:sys.exit(1)


