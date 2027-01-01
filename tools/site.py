#!/usr/bin/env python3
"""Builds the public website (ar/, fr/, en/) from texts.py. Run: python3 tools/site.py
The price, the countries and the WhatsApp number come from index.html, so they are written once."""
import re,json,os,sys
from html import escape as e
from urllib.parse import quote
from texts import L
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');rd=lambda f:open(os.path.join(R,f),encoding='utf8').read()
app=rd('index.html')
WA=re.search(r"const WA='(\d*)'",app)[1];PRICE={k:int(v) for k,v in re.findall(r'(month|quarter|year):(\d+)',re.search(r'const PRICE=\{([^}]*)\}',app)[1])}
CT=re.findall(r"\{code:'(\w\w)',flag:'[^']*',name:(?:'([^']*)'|\"([^\"]*)\"),nameAr:'([^']*)',nameFr:(?:'([^']*)'|\"([^\"]*)\"),currency:'(\w+)',symbol:'[^']*',tax:([\d.]+)",app)
assert len(CT)==45,len(CT)
# Who sells Billpad. The law asks for it on the site: fill it in before publishing.
OWNER=dict(name='',address='',mail='contact@getbillpad.com',ice='')
BASE='https://getbillpad.com/'
V='28'
TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
GLOBE='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/></svg>'
BURG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
FACE='<svg class="face" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34V16" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="14" r="9" fill="#2563eb"/><rect x="8" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="174" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="22" y="34" width="156" height="146" rx="46" fill="#2563eb"/><rect x="42" y="60" width="116" height="84" rx="30" fill="#0f172a"/><rect class="eye" x="66" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="eye" x="118" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="mouth" x="84" y="120" width="32" height="7" rx="3.5" fill="#8db4ff"/></svg>'
W=lambda t:f'https://wa.me/{WA}' if WA else 'https://www.instagram.com/getbillpad/'
G_LOGO='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>'
WAL='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12.040 2a9.900 9.900 0 0 0-8.500 15L2 22l5.150-1.500A9.900 9.900 0 1 0 12.040 2zm0 1.800a8.100 8.100 0 1 1-4.300 15l-.3-.2-3.050.9.9-2.950-.2-.3a8.100 8.100 0 0 1 6.950-12.450zM8.600 7.300c-.2 0-.5.05-.75.35-.25.3-1 .95-1 2.300s1 2.700 1.150 2.850c.15.2 1.950 3.100 4.800 4.200 2.350.95 2.850.75 3.350.7.5-.05 1.650-.65 1.900-1.300.2-.65.2-1.200.15-1.300-.05-.15-.25-.2-.55-.35l-1.900-.95c-.25-.1-.45-.15-.65.15-.2.3-.75.95-.9 1.100-.15.2-.35.2-.6.050-.3-.15-1.200-.45-2.300-1.400-.85-.75-1.400-1.700-1.600-2-.15-.25 0-.4.15-.55l.4-.5c.15-.15.2-.3.3-.5.1-.2.050-.35 0-.5l-.85-2.050c-.25-.55-.45-.55-.65-.55z"/></svg>'
# the pages of Billpad, logos only (Simple Icons, CC0)
SOC='<div class="soc">'+''.join(f'<a href="{u}" target="_blank" rel="noopener" aria-label="{n}" title="{n}"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="{d}"/></svg></a>' for n,u,d in (
  ('Instagram','https://www.instagram.com/getbillpad/','M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z'),
  ('LinkedIn','https://www.linkedin.com/company/getbillpad/','M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'),
  ('Facebook','https://www.facebook.com/profile.php?id=61597473885635','M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'),
))+'</div>'
def helper(l): # the help button, on every page: four answers, the lessons, WhatsApp
    t=L[l];return f'''<details class="hlp"><summary><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.500a8.500 8.500 0 0 1-12.300 7.600L3 21l1.900-5.700A8.500 8.500 0 1 1 21 11.500z"/><path d="M8.500 12h.01M12.500 12h.01M16.500 12h.01"/></svg><span>{e(t["hp_b"])}</span></summary><div><h2>{e(t["hp_h"])}</h2>{"".join(f"<details><summary>{e(q)}</summary><p>{e(a)}</p></details>" for q,a in (t["f"][i] for i in(0,1,2,3)))}<a class="btn wa" href="https://wa.me/{WA}" target="_blank" rel="noopener">{WAL}<span>{e(t["hp_w"])}</span></a><a class="lnk" href="../cours/#r={l}">{e(t["hp_l"])}</a></div></details>'''
def page(l,file,title,desc,body,cls=''):
    t=L[l];p=lambda x:'' if x=='index.html' else x
    alt=''.join(f'<link rel="alternate" hreflang="{k}" href="{BASE}{k}/{p(file)}">' for k in L)+f'<link rel="alternate" hreflang="x-default" href="{BASE}en/{p(file)}">'
    menu=''.join(f'<a href="{i if "#" in i else i+".html"}"{" aria-current=page" if file==i+".html" else ""}>{e(t[k])}</a>' for i,k in(('how','n_how'),('profit','n_pro'),('./#trades','n_tr'),('plans','n_price'),('help','n_help')))
    langs=''.join(f'<a href="../{k}/{p(file)}" lang="{k}"{" aria-current=true" if k==l else ""}>{x["name"]}</a>' for k,x in L.items())
    ft=lambda h,xs:f'<div><h3>{e(t[h])}</h3><ul>'+''.join(f'<li><a href="{u}">{e(t[k])}</a></li>' for k,u in xs)+'</ul></div>'
    ls=f'../cours/#r={l}'
    return f'''<!doctype html>
<html lang="{l}" dir="{t["dir"]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}{l}/{p(file)}">{alt}<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}site/{l}-d-edit.webp"><meta property="og:type" content="website"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><link rel="preload" href="../site/f-{"ar" if l=="ar" else "la"}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../site/s.css?{V}"><script src="../easy/dark.js?{V}" data-w=".095"></script>{MV}</head><body class="{cls}">
<header class="top"><div class="w"><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><nav aria-label="{e(t["menu"])}">{menu}</nav>
<button type="button" class="sun"></button><details class="lang"><summary aria-label="Language: {t["name"]}">{GLOBE}<span class="ln">{t["name"]}</span></summary><div>{langs}</div></details><a class="in" href="../#in">{e(t["n_in"])}</a><a class="btn" href="../#new"><span>{e(t["fr_g"]).replace(" gratuitement","<span class=lgx> gratuitement</span>")}</span></a>
<details class="lang burg"><summary aria-label="{e(t["menu"])}">{BURG}</summary><div><nav>{menu}<a href="../#in">{e(t["n_in"])}</a></nav></div></details></div></header>
{body}
{helper(l)}<footer><div class="w"><div class="g"><div><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><p style="margin-top:14px;max-width:18em">{e(t["ft_s"])}</p></div>
{ft('ft_p',[('n_how','how.html'),('n_pro','profit.html'),('n_price','plans.html'),('ft_try',f'../#try.{l}'),('n_in','../#in')])}{ft('ft_h',[('n_help','help.html'),('ft_ls',ls),('n_faq','help.html#faq'),('ft_ct','contact.html')])}{ft('ft_l',[('n_ab','about.html'),('ft_t','terms.html'),('ft_r','refund.html'),('ft_v','privacy.html')])}</div>
<div class="b"><span dir="ltr">© 2027 Billpad</span><div>{langs}</div>{SOC}<span>{e(t["ct_su"])} <a href="mailto:{OWNER['mail']}" dir="ltr">{OWNER['mail']}</a></span></div></div></footer>
'''
VID='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>'
# The price is written for everybody. It used to be hidden outside Morocco, by the clock of the phone: many phones in Morocco are set to another clock.
# One home: the old address and www go to https://getbillpad.com, same page. Same line in index.html and cours/.
MV="<script>(function(l){if(/^(ilias-at\\.github\\.io|www\\.getbillpad\\.com)$/.test(l.hostname)||l.host==='getbillpad.com'&&l.protocol==='http:')l.replace('https://getbillpad.com'+l.pathname.replace(/^\\/billpad(?=\\/|$)/,'')+l.search+l.hash)})(location)</script>"
def money(l,n):
    n=f'{n:,}'.replace(',','\u202f' if l=='fr' else ',');return f'{n} درهماً' if l=='ar' else f'{n} MAD'
MONTH=-(-PRICE['year']//12) # "less than" this many a month
assert PRICE['year']/12<MONTH and PRICE['month']*3>PRICE['quarter'] and PRICE['quarter']*4>PRICE['year']
def countries(l):
    return sorted([[c[0],c[3] if l=='ar' else (c[4] or c[5]) if l=='fr' else (c[1] or c[2]),c[6],float(c[7]) if '.' in c[7] else int(c[7])] for c in CT],key=lambda c:(c[0]!='MA' if l=='ar' else 0,c[1].replace('É','E').replace('ال','',1) if l!='en' else c[1]))
def bp(l,home=0):
    t=L[l]
    return dict(u=re.search(r"const CLOUD=\{url:'([^']+)',key:'([^']+)'",app).groups(),l=l,b=V,x=t['v_x'],c=countries(l),**{'def':'MA'},
      w=dict(co=t['d_co'],inv=t['d_i'],quo=t['d_q'],to=t['d_to'],desc=t['d_desc'],price=t['d_pt'],item=t['svc'],tax=t['d_tax'],tot=t['d_tot'],**t['w3']),pp=[x[1:] for x in t['pp']] if home else [],
      t=dict(ma=t['p_ma'],ot=t['p_ot'],hr=t['r_b'],hs=t['r_b2'],ok=t['m_ok'],no=t['m_no'],wc=t['w_c']),v=['home1','ed1','ed3','ed4'] if l=='ar' else ['Hello, I am the Billpad helper. To write your first quote, press this button.','Write the name of the person you are sending it to.','Then type the price.','Everything is ready. Press here to send it.'])
def out(l,file,title,desc,body,cls=''):
    return page(l,file,title,desc,body,cls)+f'<script>var BP={json.dumps(bp(l,cls=='home'),ensure_ascii=False,separators=(",",":"))}</script>{'<script src="../easy/trades.js?'+V+'" defer></script>' if cls=='home' else ''}<script src="../site/s.js?{V}" defer></script></body></html>'
def kit(l):
    t=L[l];g=lambda k:e(t[k]);k=type('K',(),{})();k.t=t;k.g=g
    k.tick=lambda xs:'<ul class="tick">'+''.join(f'<li>{TICK}<span>{e(x)}</span></li>' for x in xs)+'</ul>'
    k.img=lambda a,n,alt:f'<img src="../site/{l}-{a}-{n}.webp" alt="{e(alt)}" {"width=1600 height=1000" if a=="d" else "width=600 height=1200"} loading=lazy>'
    k.facts=lambda xs:'<dl class="facts">'+''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in xs)+'</dl>'
    k.faq=lambda xs:''.join(f'<details><summary>{e(q)}{PLUS}</summary><p>{e(a)}</p></details>' for q,a in xs)
    k.try_=lambda c='alt':f'<a class="btn {c}" href="../#try.{l}">{g("try_")}</a>'
    k.free=lambda c='':f'<a class="btn {c}" href="../#new">{g("fr_g")}</a>'
    k.go=lambda c='':f'<a class="btn {c}" href="plans.html">{g("go")}</a>'
    # still picture of a 3D scene: shown until the 3D is ready, and on devices that cannot show it
    k.still=lambda n,lazy=1:f'<img class="still" src="../site/{l}-3d-{n}.webp" alt="" width="900" height="900"{" loading=lazy" if lazy else " fetchpriority=high"}>'
    k.strip=f'''<section class="strip"><div class="w"><div><h2>{e(t['ps_h'].format(a=money(l,PRICE['month']).replace(' ','\u00a0')))}</h2><p class="lead">{e(t['ps_p'].format(m=money(l,MONTH)))}</p></div><a class="btn wht" href="plans.html">{g('ps_b')}</a></div></section>'''
    k.strip12=f'''<section class="strip"><div class="w"><div><h2>{e(t['ps_y'].format(a=money(l,PRICE['year']).replace(' ','\u00a0')))}</h2><p class="lead">{g('ps_yp')}</p></div><a class="btn wht" href="plans.html">{g('ps_b')}</a></div></section>'''
    return k
ICO=dict(q='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',i='<path d="M5 2h14v20l-3.500-2-3.500 2-3.500-2L5 22z"/><path d="M9 7h6M9 11h6M9 15h4"/>',c='<circle cx="12" cy="12" r="9.500"/><path d="M12 6.500V12l3.500 2"/>',x='<path d="M3 7.500A2.500 2.500 0 0 1 5.500 5H18v3"/><path d="M3 7.500V18a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5"/><path d="M17 14h.01"/>',p='<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',s='<path d="M5 21h14M6 17h12v-2a2 2 0 0 0-2-2h-2.200c-.6-1.700.9-3.200.9-5.300A2.700 2.700 0 0 0 12 5a2.700 2.700 0 0 0-2.700 2.700c0 2.100 1.500 3.600.9 5.300H8a2 2 0 0 0-2 2z"/>',r='<path d="M20 7 9.500 17.500 4 12"/>',l='<path d="m7.500 4.300 9 5.150M21 8a2 2 0 0 0-1-1.700l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.700l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.700zM3.300 7 12 12l8.700-5M12 22V12"/>',m='<circle cx="13.500" cy="6.500" r=".8"/><circle cx="17.500" cy="10.500" r=".8"/><circle cx="6.500" cy="12.500" r=".8"/><circle cx="8.500" cy="7.500" r=".8"/><path d="M12 2a10 10 0 1 0 0 20c.9 0 1.600-.7 1.600-1.700 0-.4-.2-.8-.4-1.100-.3-.3-.4-.7-.4-1.100a1.600 1.600 0 0 1 1.600-1.700h2a5.600 5.600 0 0 0 5.600-5.500C22 6 17.500 2 12 2z"/>',w='<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>')
CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'
ti=lambda i,n:f'<i class="ti i{i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[n]}</svg></i>'
def signup(l): # the first document is written without an account. Google is there for a person who wants the account first
    t=L[l];return f'<div class="sgn"><a class="btn wr" href="../#new">{e(t["st_g"])}</a><a class="btn goo" href="../#g">{G_LOGO}<span>{e(t["ng"])}</span></a></div>'
def cents(l,p,d): # price of one day, rounded up to the next centime: never lower than the truth
    n=-(-PRICE[p]*100//d);x=f'{n//100}.{n%100:02d}';assert n*d>=PRICE[p]*100;return x.replace('.',',') if l=='fr' else x
def cards(l): # the same four cards on the first page and on the price page. The price of a day is big, what is paid is right under it
    k=kit(l);t,g=k.t,k.g;m=lambda n:money(l,n);cur=e(t['cur']);wa=lambda p:e(f'https://wa.me/{WA}?text='+quote(t['w_m'].format(p=t[{'year':'p_y','quarter':'p_hf','month':'p_mn'}[p]].lower(),n=m(PRICE[p]))))
    ul=lambda xs,h='':(f'<p class="pls">{e(h)}</p>' if h else '')+'<ul class="ck">'+''.join(f'<li>{CK}<span>{e(x)}</span></li>' for x in xs)+'</ul>'
    def c(p,h,go,days,xs,plus='',best=0):
        was=PRICE['month']*{'year':12,'quarter':3,'month':0}[p]
        return f'<div class="pk {p}{" best" if best else ""}">{f"""<span class="tag">{e(t["pr_tag"])}</span>""" if best else ""}<h3>{e(t[h])}</h3><div class="day"><b>{cents(l,p,days)}</b><span>{cur} {e(t["pr_d"])}</span></div><p class="tot"><strong>{e(t["pr_t"][p].format(n=m(PRICE[p])))}</strong><br>{e(t["pr_o"])}{f"""<br><small>{e(t["pr_was"]).replace("{n}","<s>"+m(was)+"</s>")}</small>""" if was else ""}</p><a class="btn" data-plan="{p}" target="_blank" rel="noopener" href="{wa(p)}">{e(t[go])}</a>{ul(xs,plus)}</div>'
    return f'<div class="pks"><div class="pk free"><h3>{e(t["pr_f"])}</h3><div class="day"><b>0</b><span>{cur}</span></div><p class="tot"><strong>{e(t["pr_fs"])}</strong><br>{e(t["fr_n"].split("،")[-1].split(",")[-1].strip().capitalize())}</p><a class="btn" href="../#new">{e(t["fr_g"])}</a>{ul(t["fr_y"][2:]+t["fr_y"][:1])}</div>'+c('month','p_mn','p_gom',30,t['p_lq'])+c('quarter','p_hf','p_go2',90,t['p_lh'],t['pr_pl'][0])+c('year','p_y','p_go',365,t['p_ly'],t['pr_pl'][1],1)+'</div>'
def paper(l,cls,who,rows,tot=''):
    t=L[l];return f'<div class="ppr {cls}" aria-hidden="true"><div class="ph0"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICO["q"]}</svg></i><b>{e(t["d_co"])}</b><span>{e(t["d_q"])}</span></div><small>{e(t["d_to"])}</small><strong class="who">{e(who)}</strong><div class="rw">{rows}</div><div class="tt"><span>{e(t["d_tot"])}</span><b>{tot}</b></div><svg class="sg" viewBox="0 0 120 36" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"><path d="M4 26c10-18 18-24 20-18s-10 20-4 20 12-16 18-16-2 14 4 14 8-10 14-10 0 8 6 8 14-6 54-4"/></svg></div>'
def home(l):
    k=kit(l);t,g=k.t,k.g;num=lambda n:f'{n:,.2f}'.replace(',','\u202f').replace('.',',') if l=='fr' else f'{n:,.2f}'
    kt=[('q',0),('i',1),('w',5),('c',2),('x',3),('p',4),('s',5),('r',4),('l',2),('m',1)]
    # nine tools. Text: kt has six, kt2 has three
    tools=list(zip(('q','i','c','x','p','s','r','l','m'),(0,1,2,3,4,5,4,2,1),t['kt']+t['kt2']))
    fw=list(zip(('q','w','i','p'),(0,4,1,2),t['fw']))
    p0=t['pp'][0]
    body=f"""<main>
<section class="hero"><div class="w"><h1>{''.join(f'<span>{e(x)}</span> ' for x in t['nh1'].split('|'))}</h1><p class="lead">{g('nsub')}</p>{signup(l)}<p class="fn"><b>{g('st_n')}</b><br>{t['nl']}</p>
<div class="shot"><div class="scr"><div class="bar"><i></i><i></i><i></i><span dir="ltr">getbillpad.com</span></div><img src="../site/{l}-d-home.webp" alt="{g('b_alt')}" width="1600" height="1000" fetchpriority="high"></div><div class="fon"><img src="../site/{l}-m-edit.webp" alt="" width="600" height="1200"></div>
{''.join(f'<div class="flo f{i}">{x}<div><b>{e(a)}</b><small dir="auto">{e(b)}</small></div></div>' for i,(x,(a,b)) in enumerate(zip((f'<i class="ti wa">{WAL}</i>',ti(4,'r'),ti(2,'p')),t['fl'])))}</div>
<p class="see"><a href="../#try.{l}">{g('nx')}</a><button type="button" data-film>{VID}<span>{g('v_b')}</span></button></p></div></section>
<section class="flow"><div class="w"><div class="fbx"><h2>{g('fw_h')}</h2><p>{g('fw_p')}</p><ol>{''.join(f'<li><i class="dot">{n+1}</i><div class="fc c{n}">{ti(c,i)}<h3>{e(a)}</h3><p>{e(b)}</p>{"<small class=pl12>"+g("w12")+"</small>" if i=="p" else ""}</div></li>' for n,(i,c,(a,b)) in enumerate(fw))}</ol></div></div></section>
<section class="trd" id="trades"><div class="w"><div><h2>{g('tr_h')}</h2><p class="lead">{g('tr_p')}</p><div class="tq"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7.500"/><path d="m21 21-4.500-4.500"/></svg><input id="tq" type="search" autocomplete="off" placeholder="{g('tr_q')}" aria-label="{g('tr_q')}"></div><div class="tl" id="tl"></div><p class="tn" id="tn" role="status" hidden>{g('tr_no')}</p><button class="lnk" type="button" id="ta">{g('tr_a')}</button></div>
<div class="tp"><div class="tpi">{paper(l,'tr','Karim' if l!='ar' else 'كريم','',f'<em>{g("tr_pr")}</em>')}</div><a class="btn" id="tg" href="../#new">{g('tr_b')}</a></div></div></section>
<section class="show"><div class="w">{''.join(f'<div class="shw s{n}"><h2>{e(t["t%d"%n][0])}</h2><p>{e(t["t%d"%n][1])}</p>{"<span class=pl12>"+g({5:"w12",4:"r3m"}[n])+"</span>" if n in (4,5) else ""}<img src="../site/{l}-3d-{n}.webp" alt="" width="900" height="900" loading="lazy"></div>' for n in (2,3,4,5))}</div></section>
<section class="kit"><div class="w"><h2>{g('kt_h')}</h2><ul>{''.join(f'<li>{ti(c,i)}<div><h3>{e(a)}</h3><p>{e(b)}</p>{"<small class=pl12>"+g("w12")+"</small>" if i in ("x","p") else ""}</div></li>' for i,c,(a,b) in tools)}</ul></div></section>
<section class="ppl"><div class="w"><div class="pb"><div class="pm" aria-hidden="true">{''.join(f'<div class="pl{" a" if not i else ""}"><picture><source media="(max-width:760px)" srcset="../site/w-{i}-m.webp"><img src="../site/w-{i}.webp" alt="" width="1600" height="900" loading="lazy"></picture><video muted loop playsinline preload="none" data-v="{i}" tabindex="-1"></video></div>' for i in range(len(t['pp'])))}<i class="sh"></i></div>{paper(l,'pp0',p0[3],f'<p><span>{e(p0[1])}</span><b>{num(p0[2])}</b></p>',num(p0[2])+' MAD')}<div class="pt"><h2>{''.join(f'<span>{e(x)}</span> ' for x in t['t1'].split('|'))}</h2><ul>{''.join(f'<li{" class=a" if not i else ""}><button type="button">{e(x[0])}</button></li>' for i,x in enumerate(t['pp']))}</ul></div></div></div></section>
<section class="prc" id="price"><div class="w"><h2>{g('pr_h')}</h2><p class="lead">{g('pr_p')}</p>{cards(l)}<p class="pw">{g('p_wa')} {g('p_30')}</p><p class="mb"><a href="plans.html">{g('pr_all')}</a></p></div></section>
<section class="sec fqs"><div class="w faq"><h2>{g('fq_h')}</h2><div>{k.faq([t['f'][i] for i in(0,1,3,5,6)])}</div></div></section>
<section class="end"><div class="w"><div><h2>{g('en_h')}</h2>{signup(l)}<small>{g('st_n')}</small></div><img src="../site/{l}-3d-6.webp" alt="" width="900" height="900" loading="lazy"></div></section>
</main>"""
    return out(l,'index.html',t['title'],t['desc'],body,'home')
def film(l):
    t=L[l]
    return f'<video controls playsinline preload="none" poster="../site/film-{l}.webp" width="1920" height="1080" aria-label="{e(t["v_t"])}"><source src="../site/film-{l}.mp4" type="video/mp4"></video>'
def how(l):
    k=kit(l);t,g=k.t,k.g
    body=f'''<main>
<section class="ph1"><div class="w"><h1>{g('h_h')}</h1><p class="lead">{g('h_p')}</p>{film(l)}</div></section>
<section class="sec"><div class="w"><ol class="steps">{''.join(f'<li><h2>{e(a)}</h2><p>{e(b)}</p></li>' for a,b in t['h_s'])}</ol></div></section>
<section class="sec mist"><div class="w two"><div><h2>{g('h_r')}</h2><p class="lead">{g('a_p')}</p>{k.tick(t['a_l'])}<div class="row" style="margin-top:28px">{k.try_('')}</div></div><div class="pair"><div class="lap">{k.img('d','edit',t['a_alt'])}</div><div class="ph">{k.img('m','edit','')}</div></div></div></section>
<section class="sec"><div class="w"><h2>{g('g_h')}</h2>{k.facts(t['g'])}</div></section>
{k.strip}</main>'''
    return out(l,'how.html',t['h_h']+' | Billpad',t['h_p'],body)
def profit(l):
    k=kit(l);t,g=k.t,k.g;f=lambda i,lb,v:f'<label for="{i}">{g(lb)}</label><input id="{i}" dir="ltr" inputmode="decimal" value="{v}" maxlength="12">'
    body=f'''<main>
<section class="calc"><div class="w"><div class="tx"><h1>{g('m_h')}</h1><p class="lead">{g('m_p')}</p><form id="mf" onsubmit="return false">{f('m1','m_a',2500)}{f('m2','m_w',800)}{f('m3','m_g',700)}</form><p id="mr" role="status"></p><small>{g('m_z')}</small></div><div class="stage" aria-hidden="true"><canvas></canvas>{k.still(5,0)}</div></div></section>
<section class="sec"><div class="w"><div class="hd2"><h2>{g('m_h2')}</h2><p class="lead">{g('m_p2')}</p><p class="mb"><a href="plans.html">{g('m_y')}</a></p></div><div class="lap">{k.img('d','costs',t['c_alt'])}</div></div></section>
<section class="sec mist"><div class="w two rev"><div class="solo ph">{k.img('m','home',t['b_alt'])}</div><div><h2>{g('b_h')}</h2><p class="lead">{g('b_p')}</p><p class="lead">{g('b_p2')}</p><div class="row" style="margin-top:28px">{k.try_('')}</div></div></div></section>
{k.strip12}</main>'''
    return out(l,'profit.html',t['m_h']+' | Billpad',t['c_p'],body)
YES='<svg viewBox="0 0 24 24" class="y" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="m7 12.4 3.4 3.4L17.2 9"/></svg>'
NO='<svg viewBox="0 0 24 24" class="x" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>'
def table(l): # what every subscription has, and what Billpad does not do
    t=L[l];ks=('year','quarter','month');mo=lambda k:(lambda n,q:str(PRICE[k]//n) if not PRICE[k]%n else t['tb_lt'].format(n=PRICE[k]//n+1))({'year':12,'quarter':3,'month':1}[k],0)
    row=lambda h,cs,c='':f'<tr{c}><th scope="row">{e(h)}</th>'+''.join(f'<td>{x}</td>' for x in cs)+'</tr>'
    mk=lambda sv,w:[sv+f'<span class="sr">{e(t[w])}</span>']*3;inc=lambda n:mk(YES,'tb_y')[:4-n]+mk(NO,'tb_n')[:n-1]
    return f'''<section class="sec cmp"><div class="w"><h2>{e(t['tb_h'])}</h2><p class="lead">{e(t['tb_p'])}</p>
<table><thead><tr><td></td>{''.join(f'<th scope="col">{e(x)}</th>' for x in t['tb_c'])}</tr></thead><tbody>{row(t['tb_t'],[f'<b>{PRICE[k]}</b> <small>{e(t["cur"])}</small>' for k in ks])}{row(t['tb_m'],[f'{e(mo(k))} <small>{e(t["cur"])}</small>' for k in ks])}{row(t['tb_who'][0],[f'<b>{e(x)}</b>' for x in t['tb_who'][1]])}{''.join(row(x,inc(n)) for x,n in t['tb_l'])}</tbody>
<tbody class="nt"><tr><th colspan="4" scope="rowgroup">{e(t['tb_x'])}</th></tr>{''.join(row(x,mk(NO,'tb_n')) for x in t['tb_no'])}</tbody></table></div></section>'''
def plans(l):
    k=kit(l);t,g=k.t,k.g;m=lambda n:money(l,n);wa=lambda p:e(f'https://wa.me/{WA}?text='+quote(t['w_m'].format(p=t[{'year':'p_y','quarter':'p_hf','month':'p_mn'}[p]].lower(),n=m(PRICE[p]))));qs=[t['f'][i] for i in(0,2,3,4)]
    ul=lambda q:'<ul class="in">'+''.join(f'<li>{e(x)}</li>' for x in t[q])+'</ul>'
    body=f'''<main>
<section class="prc top0"><div class="w"><h1>{g('l_h')}</h1><p class="lead">{g('l_p')}</p>{cards(l)}<p class="pw">{g('p_wa')}</p><p class="mb"><a href="refund.html">{g('p_30')}</a></p></div></section>
{table(l)}
<section class="sec mist"><div class="w pd two"><div class="ct"><h2><label for="ct2">{g('p_c')}</label></h2><select id="ct2"></select><p>{g('p_doc')} <b id="p-c"></b>{'،' if l=='ar' else ','} {g('p_tx')} <b><bdi id="p-t"></bdi></b>.</p><p id="p-w"></p></div><div><h2>{g('p_st')}</h2><ol class="st">{''.join(f'<li><span>{e(x)}</span></li>' for x in t['p_s'])}</ol></div></div></section>
<section style="padding-bottom:var(--sec)"><div class="w faq"><h2>{g('p_q')}</h2><div>{k.faq(qs)}</div></div></section></main>'''
    return out(l,'plans.html',t['l_h']+' | Billpad',t['l_p'],body)
def help_(l):
    k=kit(l);t,g=k.t,k.g;c='f' if l=='fr' else 'c'
    body=f'''<main>
<section class="calc bots"><div class="w"><div class="tx"><h1>{g('e_h')}</h1><p class="lead">{g('e_p')}</p><div class="row">{'' if l=='fr' else f'<button class="btn wht" id="hb" type="button"><span>{g("r_b")}</span></button>'}<a class="btn {"wht" if l=="fr" else "gh"}" href="../cours/#r={l}">{g('r_ls')}</a></div>{f'<small>{g("r_n")}</small>' if t['r_n'] else ''}</div><div class="stage" aria-hidden="true"><canvas></canvas>{k.still('bot',0)}</div></div></section>
<section class="sec"><div class="w hp"><div><h2>{g('e_l')}</h2><p class="lead">{g('e_lp')}</p><a class="btn" href="../cours/#r={l}">{g('r_ls')}</a></div><div><h2>{g('e_c')}</h2><p class="lead">{g('e_cp')}</p><a class="btn alt" href="contact.html">{g('r_hu')}</a></div></div></section>
<section id="faq" style="padding-bottom:var(--sec)"><div class="w faq"><h2>{g('n_faq')}</h2><div>{k.faq(t['f'])}</div></div></section></main>'''
    return out(l,'help.html',t['e_h']+' | Billpad',t['e_lp'],body)
def seller(l):
    t=L[l];who=', '.join( # name, address and ICE: only in the terms, once they are known
        x for x in(OWNER['name'],OWNER['address'],OWNER['ice'] and 'ICE '+OWNER['ice']) if x);return t['seller'].format(who=who) if who else ''
def about(l):
    k=kit(l);t,g=k.t,k.g
    body=f'''<main><section class="ph1"><div class="w"><h1>{g('o_h')}</h1><p class="lead">{g('o_p')}</p><div class="row" style="margin-top:28px"><a class="btn" href="contact.html">{g('r_hu')}</a></div></div></section>
<section class="sec mist"><div class="w safe"><div><h2>{g('x_h')}</h2><a href="privacy.html">{g('x_a')}</a></div>{k.facts(t['x'])}</div></section>
<section class="sec"><div class="w faq"><h2>{g('o_n')}</h2><ul class="no">{''.join(f'<li>{e(x)}</li>' for x in t['o_np'])}</ul></div></section></main>'''
    return out(l,'about.html',t['o_h']+' | Billpad',t['o_p'],body)
def text(l,k):
    t=L[l];JS=f'<script>const BP={{c:[],l:"{l}"}}</script><script src="../site/s.js?{V}"></script></body></html>'
    if k=='privacy':
        b=rd(f'tools/privacy.{l}.html');h=re.search('<h1>(.*?)</h1>',b)[1]
        return page(l,'privacy.html',h+' | Billpad',h,f'<main class="w txt">{b}</main>')+JS
    h,xs=t[k];m=lambda n:f'<bdi>{money(l,n)}</bdi>'
    f=dict(seller=e(seller(l)),year=m(PRICE['year']),quarter=m(PRICE['quarter']),month=m(PRICE['month']))
    b=f'<h1>{e(h)}</h1><small>{e(t["upd"])}</small>'
    if k=='contact':
        b=f'<h1>{e(h)}</h1><div class="row">'+(f'<a class="btn" href="https://wa.me/{WA}">{e(t["ct_wa"])}</a>' if WA else '')+f'<a class="btn{" alt" if WA else ""}" href="https://www.instagram.com/getbillpad/">{e(t["ct_ig"])}</a>'+(f'<a class="btn alt" href="mailto:{OWNER["mail"]}">{e(t["ct_ml"])}</a>' if OWNER['mail'] else '')+f'</div><p><bdi dir="ltr">+{WA[:3]} {WA[3:6]} {WA[6:9]} {WA[9:]}</bdi>'+(f'<br><bdi dir="ltr">{OWNER["mail"]}</bdi>' if OWNER['mail'] else '')+f'</p><p>{e(t["ct_n"])}</p>'
    b+=''.join(f'<h2>{e(a)}</h2><p>{c.format(**f).strip()}</p>' for a,c in xs).replace('href="../cours/"',f'href="../cours/#r={l}"')
    return page(l,k+'.html',h+' | Billpad',xs[0][1] if '<' not in xs[0][1] and '{' not in xs[0][1] else h+' | Billpad',f'<main class="w txt">{b}</main>')+JS
for l in L:
    os.makedirs(os.path.join(R,l),exist_ok=True)
    for f,s in[('index',home(l)),('how',how(l)),('profit',profit(l)),('plans',plans(l)),('help',help_(l)),('about',about(l))]+[(k,text(l,k)) for k in('terms','refund','privacy','contact')]:
        assert '—' not in s;open(os.path.join(R,l,f+'.html'),'w',encoding='utf8').write(s)
open(os.path.join(R,'privacy.html'),'w',encoding='utf8').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Billpad</title><script>var l=/[?&]l=(ar|fr|en)/.exec(location.search);location.replace((l?l[1]:"en")+"/privacy.html")</script></head><body><a href="ar/privacy.html">العربية</a> <a href="fr/privacy.html">Français</a> <a href="en/privacy.html">English</a></body></html>')
print('built',len(L)*10,'pages');[print('MISSING before publishing:',k) for k,v in dict(OWNER,WhatsApp=WA).items() if not v]
