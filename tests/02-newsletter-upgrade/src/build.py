"""Puts the drawings into src/page.html and writes dist/index.html, style.css and walk.js."""
import sys,re; sys.path.insert(0,'src'); from art import *
wl=wilma(); pose=lambda p: re.search(r'<g class="p %s">(.*?)</g>(?=<g class="p|$)'%p,wl,re.S).group(1)
art=dict(ABOVE=above()+pavement(),BELOW=below(),FLOW=flow(),GUESS=guess(),WA=pose('pa'),WB=pose('pb'),WL=pose('pl'),MAP=walkmap(),
 ENDD=culvert(1440,900,290,860,400,300,740),ENDM=culvert(390,844,24,342,250,120,700),**{f'C{n}':cover(n) for n in range(36,42)})
h=open('src/page.html').read()
for k,v in art.items(): h=h.replace('{{%s}}'%k,v)
assert '{{' not in h
open('dist/index.html','w').write(h); print(len(h))
import shutil
for f in ('style.css','walk.js'): shutil.copy('src/'+f,'dist/'+f)
