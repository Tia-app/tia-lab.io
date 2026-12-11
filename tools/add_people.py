"""گسترش بخش دانشمندان: داده‌ها در tools/people_data/p*.py قرار دارند.
اجرا:  python3 tools/add_people.py   (بدون اینترنت؛ آواتار SVG می‌سازد و assets/people.js را به‌روز می‌کند)"""
import json,os,sys,glob,hashlib,importlib
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.join(R,"tools","people_data"))
P=os.path.join(R,"assets","people.js")
t=open(P,encoding="utf8").read()
head,rest=t.split("window.SCI=",1)
S,end=json.JSONDecoder().raw_decode(rest)
tail=rest[end:]
GR='window.SCI_GROUPS={all:"همه",m:"ریاضی، فیزیک و فضا",c:"شیمی و زمین‌شناسی",b:"زیست‌شناسی و پزشکی",t:"رایانه و هوش مصنوعی",i:"ایران و جهان اسلام",z:"زنان دانشمند"};'
import re
tail=re.sub(r'\n?window\.SCI_GROUPS=\{[^}]*\};',"\n"+GR,tail,count=1)
# برچسب‌های گروه برای دانشمندان قبلی
EXTRA={"avicenna":"b i","ibn-haytham":"m i","braille":"b"}
for k,v in EXTRA.items():
    if k in S:S[k]["g"]=EXTRA[k]
added=0
for f in sorted(glob.glob(os.path.join(R,"tools","people_data","p*.py"))):
    m=importlib.import_module(os.path.basename(f)[:-3])
    for r in m.D:
        k,n,en,w,y,fd,g,b,d,kk,l=r
        S[k]={"n":n,"en":en,"w":w,"y":y,"f":fd,"g":g,"b":b,"d":d,"k":kk,"l":l}
        added+=1
        hue=int(hashlib.md5(k.encode()).hexdigest()[:4],16)%360
        glyph={"m":'<ellipse cx="60" cy="62" rx="44" ry="22" stroke="#fff" stroke-width="3" fill="none" stroke-opacity=".5"/><circle cx="60" cy="60" r="14" fill="#fff" fill-opacity=".9"/><circle cx="104" cy="62" r="4" fill="#fff"/>',
        "c":'<path d="M50 28h20v22l20 34a8 8 0 0 1-7 12H37a8 8 0 0 1-7-12l20-34z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><circle cx="55" cy="78" r="4" fill="#fff"/><circle cx="68" cy="70" r="3" fill="#fff"/>',
        "b":'<path d="M60 24c20 14 20 38 0 72C40 62 40 38 60 24z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M60 40v44" stroke="#fff" stroke-width="3" stroke-opacity=".7"/>',
        "t":'<rect x="36" y="36" width="48" height="48" rx="8" fill="none" stroke="#fff" stroke-width="4"/><rect x="48" y="48" width="24" height="24" rx="3" fill="#fff" fill-opacity=".85"/><path d="M48 28v8M60 28v8M72 28v8M48 84v8M60 84v8M72 84v8" stroke="#fff" stroke-width="3"/>',
        "i":'<path d="M60 22l8 20 21-8-8 21 20 8-20 8 8 21-21-8-8 20-8-20-21 8 8-21-20-8 20-8-8-21 21 8z" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" transform="translate(0 4) scale(.94) translate(4 4)"/>',
        "z":'<circle cx="60" cy="48" r="16" fill="none" stroke="#fff" stroke-width="4"/><path d="M60 64v30M46 80h28" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'}[g.split()[0] if g.split()[0] in "mcbtiz" else "m"]
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl({hue},70%,52%)"/><stop offset="1" stop-color="hsl({(hue+50)%360},75%,28%)"/></linearGradient></defs><circle cx="60" cy="60" r="58" fill="url(#g)"/>{glyph}</svg>'
        open(os.path.join(R,"assets","people",k+".svg"),"w",encoding="utf8").write(svg)
open(P,"w",encoding="utf8").write(head+"window.SCI="+json.dumps(S,ensure_ascii=False)+tail)
print("افزوده/به‌روز:",added,"کل:",len(S))
