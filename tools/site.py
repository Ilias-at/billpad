#!/usr/bin/env python3
"""Builds the public website (ar/, fr/, en/) from texts.py. Run: python3 tools/site.py
The price, the countries and the WhatsApp number come from index.html, so they are written once."""
import re,json,os,sys
from html import escape as e
from texts import L
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');rd=lambda f:open(os.path.join(R,f),encoding='utf8').read()
app=rd('index.html')
WA=re.search(r"const WA='(\d*)'",app)[1];PRICE={k:int(v) for k,v in re.findall(r'(half|year):(\d+)',re.search(r'const PRICE=\{([^}]*)\}',app)[1])}
CT=re.findall(r"\{code:'(\w\w)',flag:'[^']*',name:(?:'([^']*)'|\"([^\"]*)\"),nameAr:'([^']*)',nameFr:(?:'([^']*)'|\"([^\"]*)\"),currency:'(\w+)',symbol:'[^']*',tax:([\d.]+)",app)
assert len(CT)==45,len(CT)
# Who sells Billpad. The law asks for it on the site: fill it in before publishing.
OWNER=dict(name='',address='',mail='',ice='')
BASE='https://ilias-at.github.io/billpad/'
V='1'
TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
GLOBE='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/></svg>'
BURG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
FACE='<svg class="face" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34V16" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="14" r="9" fill="#2563eb"/><rect x="8" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="174" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="22" y="34" width="156" height="146" rx="46" fill="#2563eb"/><rect x="42" y="60" width="116" height="84" rx="30" fill="#0f172a"/><rect class="eye" x="66" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="eye" x="118" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="mouth" x="84" y="120" width="32" height="7" rx="3.5" fill="#8db4ff"/></svg>'
W=lambda t:f'https://wa.me/{WA}' if WA else 'https://www.instagram.com/getbillpad/'
def page(l,file,title,desc,body,cls=''):
    t=L[l];p=lambda x:'' if x=='index.html' else x
    alt=''.join(f'<link rel="alternate" hreflang="{k}" href="{BASE}{k}/{p(file)}">' for k in L)+f'<link rel="alternate" hreflang="x-default" href="{BASE}en/{p(file)}">'
    menu=''.join(f'<a href="{"./" if file!="index.html" else ""}#{i}">{e(t[k])}</a>' for i,k in(('how','n_how'),('price','n_price'),('help','n_help'),('faq','n_faq')))
    langs=''.join(f'<a href="../{k}/{p(file)}" lang="{k}"{" aria-current=true" if k==l else ""}>{x["name"]}</a>' for k,x in L.items())
    ft=lambda h,xs:f'<div><h3>{e(t[h])}</h3><ul>'+''.join(f'<li><a href="{u}">{e(t[k])}</a></li>' for k,u in xs)+'</ul></div>'
    ls=f'../cours/#r={l}'
    return f'''<!doctype html>
<html lang="{l}" dir="{t["dir"]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}{l}/{p(file)}">{alt}<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}site/{l}-d-edit.webp"><meta property="og:type" content="website"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><link rel="preload" href="../site/f-{"ar" if l=="ar" else "la"}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../site/s.css?{V}"></head><body>
<header class="top"><div class="w"><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><nav aria-label="{e(t["menu"])}">{menu}</nav>
<details class="lang"><summary aria-label="Language: {t["name"]}">{GLOBE}<span class="ln">{t["name"]}</span></summary><div>{langs}</div></details><a class="in" href="../#in">{e(t["n_in"])}</a><a class="btn" href="../#up">{e(t["n_go"])}</a>
<details class="lang burg"><summary aria-label="{e(t["menu"])}">{BURG}</summary><div><nav>{menu}<a href="../#in">{e(t["n_in"])}</a></nav></div></details></div></header>
{body}
<footer><div class="w"><div class="g"><div><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><p style="margin-top:14px;max-width:18em">{e(t["ft_s"])}</p></div>
{ft('ft_p',[('n_how','./#how'),('n_price','./#price'),('ft_try',f'../#try.{l}'),('n_in','../#in')])}{ft('ft_h',[('n_faq','./#faq'),('ft_ls',ls),('ft_ct','contact.html')])}{ft('ft_l',[('ft_t','terms.html'),('ft_r','refund.html'),('ft_v','privacy.html')])}</div>
<div class="b"><span dir="ltr">© 2026 Billpad</span><div>{langs}</div><a href="https://www.instagram.com/getbillpad/" dir="ltr">Instagram @getbillpad</a></div></div></footer>
'''
def home(l):
    t=L[l];g=lambda k:e(t[k]);tick=lambda xs:'<ul class="tick">'+''.join(f'<li>{TICK}<span>{e(x)}</span></li>' for x in xs)+'</ul>'
    img=lambda k,n,a,lazy=1:f'<img src="../site/{l}-{k}-{n}.webp" alt="{e(a)}" {"width=1600 height=1000" if k=="d" else "width=600 height=1200"}{" loading=lazy" if lazy else ""}>'
    facts=lambda xs:'<dl class="facts">'+''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in xs)+'</dl>'
    money=lambda n:f'{n} {t["cur"]}'
    cs=sorted([[c[0],c[3] if l=='ar' else (c[4] or c[5]) if l=='fr' else (c[1] or c[2]),c[6],float(c[7]) if '.' in c[7] else int(c[7])] for c in CT],key=lambda c:(c[0]!='MA' if l=='ar' else 0,c[1].replace('É','E').replace('ال','',1) if l!='en' else c[1]))
    sys.path.insert(0,os.path.dirname(__file__))
    bp=dict(u=re.search(r"const CLOUD=\{url:'([^']+)',key:'([^']+)'",app).groups(),l=l,c=cs,**{'def':{'ar':'MA','fr':'FR','en':'GB'}[l]},t=dict(q=t['d_q'],i=t['d_i'],s=t['svc'],v=t['d_conv'],b=t['d_back'],ma=t['p_ma'],ot=t['p_ot'],hr=t['r_b'],hs=t['r_b2']),v=['home1','ed1','ed3','ed4'] if l=='ar' else ['Hello, I am the Billpad helper. To write your first quote, press this button.','Write the name of the person you are sending it to.','Then type the price.','Everything is ready. Press here to send it.'])
    body=f'''<main>
<section class="hero"><div class="w"><div><h1>{g('h1')}</h1><p class="lead">{g('sub')}</p><div class="row"><a class="btn" href="../#up">{g('go')}</a><a class="btn alt" href="../#try.{l}">{g('try_')}</a></div><small>{g('try_n')}</small></div>
<div class="live"><p class="say">{g('s1')} <select id="ct" aria-label="{g('ctry_l')}"></select> {g('s2')} <input id="sv" aria-label="{g('svc_l')}" value="{g('svc')}" maxlength="60"> {g('s3')} <input id="pr" dir="ltr" inputmode="decimal" aria-label="{g('pr_l')}" value="2500" maxlength="12"> <span id="cu"></span></p>
<div class="doc" id="doc" aria-live="off"><header><div class="co"><i>B</i><span>{g('d_co')}</span></div><div><div class="ty" id="d-t"></div><div class="mut"><bdi id="d-n"></bdi> · <span id="d-d"></span></div></div></header><p class="to"><span class="mut">{g('d_to')}</span> {g('d_who')}</p><table><thead><tr><th>{g('d_desc')}</th><th>{g('d_pt')}</th></tr></thead><tbody><tr><td id="d-s"></td><td><bdi dir="ltr" id="d-p"></bdi></td></tr></tbody></table><dl><div><dt>{g('d_sub')}</dt><dd><bdi dir="ltr" id="d-1"></bdi></dd></div><div><dt>{g('d_tax')} <bdi id="d-r"></bdi></dt><dd><bdi dir="ltr" id="d-2"></bdi></dd></div><div><dt>{g('d_tot')}</dt><dd><bdi dir="ltr" id="d-3"></bdi></dd></div></dl></div>
<button class="btn wht" id="cv" type="button"></button><p class="n">{g('d_n')}</p></div></div></section>
<section class="sec mist" id="how"><div class="w two"><div><h2>{g('a_h')}</h2><p class="lead">{g('a_p')}</p>{tick(t['a_l'])}</div><div class="pair"><div class="lap">{img('d','edit',t['a_alt'])}</div><div class="ph">{img('m','edit','')}</div></div></div></section>
<section class="sec"><div class="w two rev"><div class="solo ph">{img('m','home',t['b_alt'])}</div><div><h2>{g('b_h')}</h2><p class="lead">{g('b_p')}</p><p class="lead">{g('b_p2')}</p></div></div></section>
<section class="sec night"><div class="w"><div class="hd"><h2>{g('c_h')}</h2><p class="lead">{g('c_p')}</p></div><div class="lap">{img('d','costs',t['c_alt'])}</div></div></section>
<section class="sec"><div class="w"><h2>{g('g_h')}</h2>{facts(t['g'])}</div></section>
<section id="help" style="padding-bottom:var(--sec)"><div class="w"><div class="bot">{FACE}<div><h2>{g('r_h')}</h2><p class="lead">{g('r_p')}</p><div class="row">{'' if l=='fr' else f'<button class="btn" id="hb" type="button"><span>{g("r_b")}</span></button>'}<a class="btn wht" href="../cours/#r={l}">{g('r_ls')}</a><a class="btn wht" href="contact.html">{g('r_hu')}</a></div>{f'<small>{g("r_n")}</small>' if t['r_n'] else ''}</div></div></div></section>
<section class="sec mist" id="price"><div class="w"><h2>{g('p_h')}</h2><p class="lead" style="margin-top:14px">{g('p_p')}</p>
<div class="pr"><div class="pc a"><h3>{g('p_y')}</h3><div class="n">{PRICE['year']}<span>{g('cur')}</span></div><p>{e(t['p_save'].format(n=money(PRICE['half']*2-PRICE['year'])))}</p><a class="btn wht" href="../#up=year">{g('p_go')}</a></div><div class="pc"><h3>{g('p_hf')}</h3><div class="n">{PRICE['half']}<span>{g('cur')}</span></div><p></p><a class="btn alt" href="../#up=half">{g('p_go2')}</a></div></div>
<div class="pd"><div><h3>{g('p_inc')}</h3>{tick(t['p_l'])}</div><div class="ct"><h3><label for="ct2">{g('p_c')}</label></h3><select id="ct2"></select><p>{g('p_doc')} <b id="p-c"></b>، {g('p_tx')} <b><bdi id="p-t"></bdi></b>.</p><p id="p-w"></p><p id="p-m" hidden><a href="contact.html">{g('r_hu')}</a></p></div><div><h3>{g('p_st')}</h3><ol class="st">{''.join(f'<li><span>{e(x)}</span></li>' for x in t['p_s'])}</ol></div></div></div></section>
<section class="sec"><div class="w safe"><div><h2>{g('x_h')}</h2><a href="privacy.html">{g('x_a')}</a></div>{facts(t['x'])}</div></section>
<section id="faq" style="padding-bottom:var(--sec)"><div class="w faq"><h2>{g('f_h')}</h2><div>{''.join(f'<details><summary>{e(q)}{PLUS}</summary><p>{e(a)}</p></details>' for q,a in t['f'])}</div></div></section>
<section class="sec end"><div class="w"><div><h2>{g('z_h')}</h2><p class="lead">{g('z_p')}</p></div><a class="btn wht" href="../#try.{l}">{g('try_')}</a></div></section>
</main>'''
    if l!='ar':body=body.replace('</b>، ','</b>, ')
    return page(l,'index.html',t['title'],t['desc'],body)+f'<script>const BP={json.dumps(bp,ensure_ascii=False,separators=(",",":"))}</script><script src="../site/s.js?{V}"></script></body></html>'
def text(l,k):
    t=L[l];JS=f'<script>const BP={{c:[],l:"{l}"}}</script><script src="../site/s.js?{V}"></script></body></html>'
    if k=='privacy':
        b=rd(f'tools/privacy.{l}.html');h=re.search('<h1>(.*?)</h1>',b)[1]
        return page(l,'privacy.html',h+' | Billpad',h,f'<main class="w txt">{b}</main>')+JS
    h,xs=t[k];m=lambda n:f'<bdi>{n} {t["cur"]}</bdi>'
    who=', '.join(x for x in(OWNER['name'],OWNER['address'],OWNER['ice'] and 'ICE '+OWNER['ice']) if x) or t['who0']
    f=dict(seller=e(t['seller'].format(who=who)),year=m(PRICE['year']),half=m(PRICE['half']))
    b=f'<h1>{e(h)}</h1><small>{e(t["upd"])}</small>'
    if k=='contact':
        b=f'<h1>{e(h)}</h1><div class="row">'+(f'<a class="btn" href="https://wa.me/{WA}">{e(t["ct_wa"])}</a>' if WA else '')+f'<a class="btn{" alt" if WA else ""}" href="https://www.instagram.com/getbillpad/">{e(t["ct_ig"])}</a>'+(f'<a class="btn alt" href="mailto:{OWNER["mail"]}">{e(t["ct_ml"])}</a>' if OWNER['mail'] else '')+f'</div><p>{e(t["ct_n"])}</p><p style="margin-top:12px">{f["seller"]}</p>'
    b+=''.join(f'<h2>{e(a)}</h2><p>{c.format(**f)}</p>' for a,c in xs).replace('href="../cours/"',f'href="../cours/#r={l}"')
    return page(l,k+'.html',h+' | Billpad',xs[0][1] if '<' not in xs[0][1] and '{' not in xs[0][1] else h+' | Billpad',f'<main class="w txt">{b}</main>')+JS
for l in L:
    os.makedirs(os.path.join(R,l),exist_ok=True)
    for f,s in[('index',home(l))]+[(k,text(l,k)) for k in('terms','refund','privacy','contact')]:
        assert '—' not in s;open(os.path.join(R,l,f+'.html'),'w',encoding='utf8').write(s)
open(os.path.join(R,'privacy.html'),'w',encoding='utf8').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Billpad</title><script>var l=/[?&]l=(ar|fr|en)/.exec(location.search);location.replace((l?l[1]:"en")+"/privacy.html")</script></head><body><a href="ar/privacy.html">العربية</a> <a href="fr/privacy.html">Français</a> <a href="en/privacy.html">English</a></body></html>')
print('built',len(L)*5,'pages');[print('MISSING before publishing:',k) for k,v in dict(OWNER,WhatsApp=WA).items() if not v]
