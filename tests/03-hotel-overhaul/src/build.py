import sys,re; sys.path.insert(0,'src'); import art
t=open('src/page.html').read()
land=''.join(f'<svg class="v-{k}" viewBox="0 0 {art.SCENES[k][0]} {art.SCENES[k][1]}"><use href="#s-{k}"/></svg>' for k in 'wmt')
hw,ht=art.hens()
garden=art.cypress(168,226,150,26,5)+art.cypress(34,226,120,22,6)+art.bush(110,190,44,30,8,'t2')+art.rect(0,196,200,80,'s')+art.rect(0,190,200,7,'y3')+art.lemon(98,262,1.75,61)+art.path('M82 252H114L110 276H86Z','r')
for a,b in dict(SYMBOLS=art.symbols(),LAND=land,GARDEN=garden,HENSW=hw,HENST=ht,STAIRS=art.stairs()).items(): t=t.replace('@@'+a+'@@',b)
t=re.sub(r'(\d\.\d*?[1-9]?)0+(?=")',r'\1',t) if 0 else t
open('dist/index.html','w').write(t)
open('dist/style.css','w').write(open('src/palettes.css').read()+open('src/style.css').read())
import shutil; shutil.copy('src/script.js','dist/script.js'); print(len(t))
