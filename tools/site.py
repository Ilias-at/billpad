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
OWNER=dict(name='',address='',mail='',ice='')
BASE='https://getbillpad.com/'
V='16'
TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
GLOBE='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/></svg>'
BURG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
FACE='<svg class="face" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 34V16" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/><circle cx="100" cy="14" r="9" fill="#2563eb"/><rect x="8" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="174" y="88" width="18" height="44" rx="9" fill="#0f172a"/><rect x="22" y="34" width="156" height="146" rx="46" fill="#2563eb"/><rect x="42" y="60" width="116" height="84" rx="30" fill="#0f172a"/><rect class="eye" x="66" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="eye" x="118" y="84" width="16" height="24" rx="8" fill="#fff"/><rect class="mouth" x="84" y="120" width="32" height="7" rx="3.5" fill="#8db4ff"/></svg>'
W=lambda t:f'https://wa.me/{WA}' if WA else 'https://www.instagram.com/getbillpad/'
def page(l,file,title,desc,body,cls=''):
    t=L[l];p=lambda x:'' if x=='index.html' else x
    alt=''.join(f'<link rel="alternate" hreflang="{k}" href="{BASE}{k}/{p(file)}">' for k in L)+f'<link rel="alternate" hreflang="x-default" href="{BASE}en/{p(file)}">'
    menu=''.join(f'<a href="{i}.html"{" aria-current=page" if file==i+".html" else ""}>{e(t[k])}</a>' for i,k in(('how','n_how'),('profit','n_pro'),('plans','n_price'),('help','n_help'),('about','n_ab')))
    langs=''.join(f'<a href="../{k}/{p(file)}" lang="{k}"{" aria-current=true" if k==l else ""}>{x["name"]}</a>' for k,x in L.items())
    ft=lambda h,xs:f'<div><h3>{e(t[h])}</h3><ul>'+''.join(f'<li><a href="{u}">{e(t[k])}</a></li>' for k,u in xs)+'</ul></div>'
    ls=f'../cours/#r={l}'
    return f'''<!doctype html>
<html lang="{l}" dir="{t["dir"]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}{l}/{p(file)}">{alt}<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}site/{l}-d-edit.webp"><meta property="og:type" content="website"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="../icons/icon-192.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon.png"><link rel="preload" href="../site/f-{"ar" if l=="ar" else "la"}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="../site/s.css?{V}">{MV}</head><body class="{cls}">
<header class="top"><div class="w"><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><nav aria-label="{e(t["menu"])}">{menu}</nav>
<details class="lang"><summary aria-label="Language: {t["name"]}">{GLOBE}<span class="ln">{t["name"]}</span></summary><div>{langs}</div></details><a class="in" href="../#in">{e(t["n_in"])}</a><a class="btn" href="plans.html">{e(t["n_go"])}</a>
<details class="lang burg"><summary aria-label="{e(t["menu"])}">{BURG}</summary><div><nav>{menu}<a href="../#in">{e(t["n_in"])}</a></nav></div></details></div></header>
{body}
<footer><div class="w"><div class="g"><div><a class="logo" href="./"><img src="../icons/icon-192.png" alt="" width="34" height="34"><span>Bill<b>pad</b></span></a><p style="margin-top:14px;max-width:18em">{e(t["ft_s"])}</p></div>
{ft('ft_p',[('n_how','how.html'),('n_pro','profit.html'),('n_price','plans.html'),('ft_try',f'../#try.{l}'),('n_in','../#in')])}{ft('ft_h',[('n_help','help.html'),('ft_ls',ls),('n_faq','help.html#faq'),('ft_ct','contact.html')])}{ft('ft_l',[('n_ab','about.html'),('ft_t','terms.html'),('ft_r','refund.html'),('ft_v','privacy.html')])}</div>
<div class="b"><span dir="ltr">© 2026 Billpad</span><div>{langs}</div><a href="https://www.instagram.com/getbillpad/" dir="ltr">Instagram @getbillpad</a></div></div></footer>
'''
VID='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>'
# The price is written for everybody. It used to be hidden outside Morocco, by the clock of the phone: many phones in Morocco are set to another clock.
# One home: the old address and www go to https://getbillpad.com, same page. Same line in index.html, admin.html and cours/.
MV="<script>(function(l){if(/^(ilias-at\\.github\\.io|www\\.getbillpad\\.com)$/.test(l.hostname)||l.host==='getbillpad.com'&&l.protocol==='http:')l.replace('https://getbillpad.com'+l.pathname.replace(/^\\/billpad(?=\\/|$)/,'')+l.search+l.hash)})(location)</script>"
def money(l,n):return f'{n} درهماً' if l=='ar' else f'{n} MAD'
MONTH=-(-PRICE['year']//12) # "less than" this many a month
assert PRICE['year']/12<MONTH and PRICE['month']*3>PRICE['quarter'] and PRICE['quarter']*4>PRICE['year']
def countries(l):
    return sorted([[c[0],c[3] if l=='ar' else (c[4] or c[5]) if l=='fr' else (c[1] or c[2]),c[6],float(c[7]) if '.' in c[7] else int(c[7])] for c in CT],key=lambda c:(c[0]!='MA' if l=='ar' else 0,c[1].replace('É','E').replace('ال','',1) if l!='en' else c[1]))
def bp(l,home=0):
    t=L[l]
    return dict(u=re.search(r"const CLOUD=\{url:'([^']+)',key:'([^']+)'",app).groups(),l=l,b=V,x=t['v_x'],c=countries(l),**{'def':{'ar':'SA','fr':'FR','en':'GB'}[l]},
      w=dict(co=t['d_co'],inv=t['d_i'],quo=t['d_q'],to=t['d_to'],desc=t['d_desc'],price=t['d_pt'],item=t['svc'],tax=t['d_tax'],tot=t['d_tot'],**t['w3']),pp=[x[1:] for x in t['pp']] if home else [],
      t=dict(ma=t['p_ma'],ot=t['p_ot'],hr=t['r_b'],hs=t['r_b2'],ok=t['m_ok'],no=t['m_no'],wc=t['w_c']),v=['home1','ed1','ed3','ed4'] if l=='ar' else ['Hello, I am the Billpad helper. To write your first quote, press this button.','Write the name of the person you are sending it to.','Then type the price.','Everything is ready. Press here to send it.'])
def out(l,file,title,desc,body,cls=''):
    return page(l,file,title,desc,body,cls)+f'<script>const BP={json.dumps(bp(l,cls=='home'),ensure_ascii=False,separators=(",",":"))}</script><script src="../site/s.js?{V}"></script></body></html>'
def kit(l):
    t=L[l];g=lambda k:e(t[k]);k=type('K',(),{})();k.t=t;k.g=g
    k.tick=lambda xs:'<ul class="tick">'+''.join(f'<li>{TICK}<span>{e(x)}</span></li>' for x in xs)+'</ul>'
    k.img=lambda a,n,alt:f'<img src="../site/{l}-{a}-{n}.webp" alt="{e(alt)}" {"width=1600 height=1000" if a=="d" else "width=600 height=1200"} loading=lazy>'
    k.facts=lambda xs:'<dl class="facts">'+''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a,b in xs)+'</dl>'
    k.faq=lambda xs:''.join(f'<details><summary>{e(q)}{PLUS}</summary><p>{e(a)}</p></details>' for q,a in xs)
    k.try_=lambda c='alt':f'<a class="btn {c}" href="../#try.{l}">{g("try_")}</a>'
    k.free=lambda c='':f'<a class="btn {c}" href="../#up">{g("fr_g")}</a>'
    k.go=lambda c='':f'<a class="btn {c}" href="plans.html">{g("go")}</a>'
    # still picture of a 3D scene: shown until the 3D is ready, and on devices that cannot show it
    k.still=lambda n,lazy=1:f'<img class="still" src="../site/{l}-3d-{n}.webp" alt="" width="900" height="900"{" loading=lazy" if lazy else " fetchpriority=high"}>'
    k.strip=f'''<section class="strip"><div class="w"><div><h2>{e(t['ps_h'].format(a=money(l,PRICE['month'])))}</h2><p class="lead">{e(t['ps_p'].format(m=money(l,MONTH)))}</p></div><a class="btn wht" href="plans.html">{g('ps_b')}</a></div></section>'''
    return k
ICO=dict(q='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',i='<path d="M5 2h14v20l-3.500-2-3.500 2-3.500-2L5 22z"/><path d="M9 7h6M9 11h6M9 15h4"/>',c='<circle cx="12" cy="12" r="9.500"/><path d="M12 6.500V12l3.500 2"/>',x='<path d="M3 7.500A2.500 2.500 0 0 1 5.500 5H18v3"/><path d="M3 7.500V18a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5"/><path d="M17 14h.01"/>',p='<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',s='<path d="M5 21h14M6 17h12v-2a2 2 0 0 0-2-2h-2.200c-.6-1.700.9-3.200.9-5.300A2.700 2.700 0 0 0 12 5a2.700 2.700 0 0 0-2.700 2.700c0 2.100 1.500 3.600.9 5.300H8a2 2 0 0 0-2 2z"/>')
def home(l):
    k=kit(l);t,g=k.t,k.g
    # real people at work, full screen; the 3D paper in front of them becomes the quote of each one. Stock footage (Mixkit free licence): never call them users of Billpad
    ppl=f'''<section class="pp"><div class="pm" aria-hidden="true">{''.join(f'<div class="pl"><picture><source media="(max-aspect-ratio:1/1)" srcset="../site/w-{i}-m.webp"><img src="../site/w-{i}.webp" alt="" width="1600" height="900" loading="lazy"></picture><video muted loop playsinline preload="none" data-v="{i}" tabindex="-1"></video></div>' for i in range(len(t['pp'])))}<i class="sh"></i></div><div class="pt"><div><h2>{''.join(f'<span>{e(x)}</span> ' for x in t['t1'].split('|'))}</h2><ul>{''.join(f'<li{" class=a" if not i else ""}><button type="button">{e(x[0])}</button></li>' for i,x in enumerate(t['pp']))}</ul></div></div></section>'''
    ti=lambda i,n:f'<i class="ti i{i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[n]}</svg></i>'
    body=f'''<main>
<div class="trip"><div class="rail" aria-hidden="true"><div class="stage"><canvas></canvas></div></div>
<section class="ch first"><div class="tx"><h1>{g('h1') if l!='en' else g('h1').replace('. ','.<br>')}</h1><p class="lead">{g('sub')}</p><div class="row">{k.free('wht')}<button class="btn gh" type="button" data-film>{VID}<span>{g('v_b')}</span></button></div><small>{g('fr_n')}</small></div>{k.still(0,0)}</section>
{ppl}
</div>
<section class="kit"><div class="w"><h2>{g('kt_h')}</h2><ul>{''.join(f'<li>{ti(i,n)}<div><h3>{e(a)}</h3><p>{e(b)}</p></div></li>' for i,(n,(a,b)) in enumerate(zip(ICO,t['kt'])))}</ul></div></section>
<section class="show"><div class="w">{''.join(f'<div class="shw s{n}"><h2>{e(t["t%d"%n][0])}</h2><p>{e(t["t%d"%n][1])}</p><img src="../site/{l}-3d-{n}.webp" alt="" width="900" height="900" loading="lazy"></div>' for n in (2,3,4,5))}</div></section>
<section class="end"><div class="w"><div><h2>{e(t['t6'][0])}</h2><p class="lead">{e(t['t6'][1])}</p><div class="row">{k.free('wht')}<a class="btn gh" href="plans.html">{g('ps_b')}</a></div><small>{e(t['ps_h'].format(a=money(l,PRICE['month'])))}</small></div><img src="../site/{l}-3d-6.webp" alt="" width="900" height="900" loading="lazy"></div></section>
</main>'''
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
{k.strip}</main>'''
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
<p id="own" hidden><span>{g('p_own')}</span> <a href="../admin.html?l={l}">{g('p_oa')}</a></p>
<section class="plan"><div class="w"><h1>{g('l_h')}</h1>
<div class="fre"><div class="fh"><div><h2>{g('fr_h')}</h2><p>{g('fr_p')}</p></div><div class="row">{k.free()}{k.try_('txt-b')}</div></div><div class="fl"><div><h3>{g('fr_yh')}</h3>{ul('fr_y')}</div><div class="lk"><h3>{g('fr_xh')}</h3>{ul('fr_x')}</div></div></div>
<p class="lead">{g('l_p')}</p>
<div class="pr"><div class="pc a"><h2>{g('p_y')}</h2><div class="n">{PRICE['year']}<span>{g('cur')}</span></div><p><b>{e(t['p_mo'].format(m=m(MONTH)))}</b><br>{e(t['p_save'].format(n=m(PRICE['month']*12-PRICE['year'])))}</p>{ul('p_ly')}<a class="btn wht" data-plan="year" target="_blank" rel="noopener" href="{wa("year")}">{g('p_go')}</a></div><div class="pc"><h2>{g('p_hf')}</h2><div class="n">{PRICE['quarter']}<span>{g('cur')}</span></div><p>{e(t['p_sv3'].format(n=m(PRICE['month']*3-PRICE['quarter'])))}</p>{ul('p_lh')}<a class="btn alt" data-plan="quarter" target="_blank" rel="noopener" href="{wa("quarter")}">{g('p_go2')}</a></div><div class="pc"><h2>{g('p_mn')}</h2><div class="n">{PRICE['month']}<span>{g('cur')}</span></div><p>{g('p_hn')}</p>{ul('p_lq')}<a class="btn alt" data-plan="month" target="_blank" rel="noopener" href="{wa("month")}">{g('p_gom')}</a></div></div>
<p class="pw">{g('p_wa')}</p><p class="mb"><a href="refund.html">{g('p_30')}</a></p></div></section>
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
        b=f'<h1>{e(h)}</h1><div class="row">'+(f'<a class="btn" href="https://wa.me/{WA}">{e(t["ct_wa"])}</a>' if WA else '')+f'<a class="btn{" alt" if WA else ""}" href="https://www.instagram.com/getbillpad/">{e(t["ct_ig"])}</a>'+(f'<a class="btn alt" href="mailto:{OWNER["mail"]}">{e(t["ct_ml"])}</a>' if OWNER['mail'] else '')+f'</div><p><bdi dir="ltr">+{WA[:3]} {WA[3:6]} {WA[6:9]} {WA[9:]}</bdi></p><p>{e(t["ct_n"])}</p>'
    b+=''.join(f'<h2>{e(a)}</h2><p>{c.format(**f).strip()}</p>' for a,c in xs).replace('href="../cours/"',f'href="../cours/#r={l}"')
    return page(l,k+'.html',h+' | Billpad',xs[0][1] if '<' not in xs[0][1] and '{' not in xs[0][1] else h+' | Billpad',f'<main class="w txt">{b}</main>')+JS
for l in L:
    os.makedirs(os.path.join(R,l),exist_ok=True)
    for f,s in[('index',home(l)),('how',how(l)),('profit',profit(l)),('plans',plans(l)),('help',help_(l)),('about',about(l))]+[(k,text(l,k)) for k in('terms','refund','privacy','contact')]:
        assert '—' not in s;open(os.path.join(R,l,f+'.html'),'w',encoding='utf8').write(s)
open(os.path.join(R,'privacy.html'),'w',encoding='utf8').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Billpad</title><script>var l=/[?&]l=(ar|fr|en)/.exec(location.search);location.replace((l?l[1]:"en")+"/privacy.html")</script></head><body><a href="ar/privacy.html">العربية</a> <a href="fr/privacy.html">Français</a> <a href="en/privacy.html">English</a></body></html>')
print('built',len(L)*10,'pages');[print('MISSING before publishing:',k) for k,v in dict(OWNER,WhatsApp=WA).items() if not v]
