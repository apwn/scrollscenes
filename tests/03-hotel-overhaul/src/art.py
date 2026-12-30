"""Draws every scene of the page once, as SVG symbols. Colors are CSS variables, so one
geometry can be shown in evening, dusk, second light and night palettes."""
import random, math
R=random.Random(1908)
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def P(pts,close=True): return 'M'+'L'.join(f(x)+' '+f(y) for x,y in pts)+('Z' if close else '')
def path(d,c,extra=''): return f'<path d="{d}" fill="var(--{c})"{extra}/>'
def rect(x,y,w,h,c,extra=''): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="var(--{c})"{extra}/>'
def zig(a,b,n,amp,seed=0):
    "jagged line between two points, alternating sides, like a rock edge"
    r=random.Random(seed); out=[a]
    dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy); nx,ny=-dy/L,dx/L
    for i in range(1,n):
        t=(i+r.uniform(-.25,.25))/n; s=amp*r.uniform(.35,1)*(1 if i%2 else -1)
        out.append((a[0]+dx*t+nx*s,a[1]+dy*t+ny*s))
    out.append(b); return out
def chain(pts,amp,seed,step=26):
    out=[]
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        n=max(1,int(math.dist(a,b)/step)); out+=zig(a,b,n,amp,seed+i)[:-1]
    return out+[pts[-1]]

EYE=[(x*1.3,y*1.4) for x,y in [(-44,4),(-36,-14),(-20,-24),(4,-27),(26,-21),(43,-6),(38,10),(20,21),(-6,24),(-30,18)]]
def mountain():
    # 1200 x 640, base at y 640, Eye centered on 664,345
    ex,ey=664,345
    sil=[(-40,640),(60,566),(128,520),(190,452),(250,424),(300,352),(345,336),(392,252),(432,214),(456,150),(498,98),(528,42),(562,16),(592,50),(640,86),(668,140),(722,170),(762,236),(820,262),(872,330),(944,352),(1004,428),(1084,470),(1150,556),(1260,640)]
    top=chain(sil,5,11)
    eye=[(ex+x,ey+y) for x,y in EYE]
    hole=P(eye[::-1])
    o=['<path fill-rule="evenodd" fill="var(--b)" d="'+P(top)+hole+'"/>']
    # the shaded side: everything right of the spine
    spine=chain([(562,16),(548,92),(586,150),(560,224),(604,270),(588,372),(640,452),(606,540),(650,640)],9,40,22)
    right=[p for p in top if p[0]>=562]
    o.append('<path fill-rule="evenodd" fill="var(--d)" d="'+P(spine+[(1260,640)]+right[::-1])+hole+'"/>')
    # half-lit ribs on the shaded side
    for i,rib in enumerate([
        [(668,140),(690,206),(664,250),(706,296),(742,300),(730,236),(722,170)],
        [(820,262),(796,330),(836,396),(800,470),(850,560),(832,640),(930,640),(900,560),(926,470),(884,410),(900,350),(872,330)],
        [(604,372),(660,420),(716,404),(752,470),(724,540),(770,640),(690,640),(650,540),(668,470)],
        [(1004,428),(976,500),(1010,570),(990,640),(1090,640),(1060,560),(1084,470)]]):
        o.append(path(P(chain(rib+[rib[0]],5,70+i*9,20)),'c'))
    # shadows cut into the lit side
    for i,rib in enumerate([
        [(456,150),(470,226),(444,290),(476,350),(446,430),(484,520),(470,640),(380,640),(410,540),(388,450),(420,372),(400,300),(432,214)],
        [(300,352),(318,430),(290,510),(312,640),(214,640),(250,540),(238,470),(250,424)],
        [(528,42),(520,120),(540,190),(512,262),(540,330),(524,400),(500,330),(486,250),(504,180),(498,98)],
        [(128,520),(140,580),(120,640),(40,640),(76,590),(60,566)]]):
        o.append(path(P(chain(rib+[rib[0]],5,130+i*9,20)),'c'))
    # bright edges where the last light catches
    for i,l in enumerate([[(345,336),(392,252),(432,214)],[(456,150),(498,98),(528,42),(562,16)],[(190,452),(250,424)],[(722,170),(762,236)],[(872,330),(944,352)]]):
        w=chain(l,3,200+i,24); o.append(path(P(w+[(x+7,y+10) for x,y in w[::-1]]),'a'))
    # strata: thin parallel seams, like a lithograph
    r=random.Random(5); d=''
    for k in range(64):
        x=r.uniform(150,1010); y=r.uniform(250,625); ln=r.uniform(16,60)
        if abs(x-664)<110 and abs(y-345)<70: continue
        if y<640-(x-60)*.86+34 or y<262+(x-820)*1.0+40: continue
        if y<330 and not 420<x<820: continue
        s=.34 if x>600 else -.34
        d+=f'M{f(x)} {f(y)}l{f(ln*.5)} {f(ln*.5*s+2)}l{f(ln*.5)} {f(ln*.5*s-1)}'
    o.append(f'<path d="{d}" fill="none" stroke="var(--e)" stroke-width="1.6" opacity=".55"/>')
    # rim of the Eye: thick wall seen from below left, so its right inner side shows
    o.append(path(P([eye[4],eye[5],eye[6],eye[7],eye[8],(ex-5,ey+21),(ex+21,ey+17),(ex+38,ey+6),(ex+41,ey-10)]),'e'))
    # woods along the foot
    for band,(yb,c,seed) in enumerate([(612,'t2',3),(632,'t',4)]):
        r=random.Random(seed); x=-1400; pts=[(-1400,660)]
        while x<2700:
            w=r.uniform(8,17); h=r.uniform(10,30)*(1.2 if band else 1)*(.35+.65*math.sin(x/90+seed)**2)*(1 if -60<x<1280 else .55)
            pts+=[(x,yb),(x+w*.5,yb-h),(x+w,yb)]; x+=w*.86
        o.append(path(P(pts+[(2700,660)]),c))
    return ''.join(o)

def far(x0,x1,y,h,seed):
    r=random.Random(seed); pts=[(x0,y)]; x=x0
    while x<x1:
        x+=r.uniform(60,130); pts.append((min(x,x1),y-h*r.uniform(.35,1)*(.6+.4*math.sin(x/300+seed))))
    return P(chain(pts+[(x1,y)],4,seed,34))

def ripples(x0,x1,y0,y1,n,seed,c,op):
    r=random.Random(seed); d=''
    for _ in range(n):
        t=r.random()**1.5; y=y0+(y1-y0)*t; ln=(14+110*t)*r.uniform(.5,1.2); x=r.uniform(x0,x1); h=1+3.6*t
        d+=f'M{f(x)} {f(y)}q{f(ln/2)} {f(-h)} {f(ln)} 0q{f(-ln/2)} {f(h)} {f(-ln)} 0Z'
    return f'<path d="{d}" fill="var(--{c})" opacity="{op}"/>'

def window(cx,y,w,h,shut=True,lit=True,arch=False,open_=1):
    o=[]; x=cx-w/2
    o.append(rect(x-3,y-4,w+6,h+8,'y3'))
    o.append(rect(x,y,w,h,'n'))
    if lit: o.append(rect(x,y,w,h,'l'))
    o.append(f'<path d="M{f(cx)} {f(y)}v{f(h)}M{f(x)} {f(y+h*.36)}h{f(w)}" stroke="var(--y3)" stroke-width="1.6"/>')
    if shut:
        sw=w*.5
        for sx in (x-3-sw,x+w+3):
            o.append(rect(sx,y-2,sw,h+4,'g')); 
            d=''.join(f'M{f(sx+2.5)} {f(y+3+i*4.6)}h{f(sw-5)}' for i in range(int((h-4)/4.6)))
            o.append(f'<path d="{d}" stroke="var(--g2)" stroke-width="1.3"/>')
    o.append(rect(x-6,y+h+3,w+12,3.6,'y3'))
    return ''.join(o)

def cypress(x,y,h,w,seed):
    r=random.Random(seed); L=[];Rr=[]
    n=9
    for i in range(n+1):
        t=i/n; ww=w*math.sin(math.pi*min(1,t*.9+.06))**.7*.5
        L.append((x-ww*r.uniform(.88,1.1),y-h*t)); Rr.append((x+ww*r.uniform(.88,1.1),y-h*t))
    return path(P(L+[(x,y-h*1.05)]+Rr[::-1]),'t')+path(P([(x+w*.05,y)]+[(px*.55+x*.45,py) for px,py in Rr[1:-1]]+[(x,y-h)]+[(px,py) for px,py in Rr[::-1]]),'t2')

def bush(cx,cy,rx,ry,seed,c='t'):
    r=random.Random(seed); d=''; n=13; pts=[]
    for i in range(n):
        a=2*math.pi*i/n; k=r.uniform(.9,1.08); pts.append((cx+math.cos(a)*rx*k,cy+math.sin(a)*ry*k))
    d='M'+f(pts[0][0])+' '+f(pts[0][1])
    for i in range(n):
        a,b=pts[i],pts[(i+1)%n]; mx,my=(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cy
        d+=f'Q{f(cx+mx*1.28)} {f(cy+my*1.28)} {f(b[0])} {f(b[1])}'
    return path(d+'Z',c)

def lemon(x,y,s,seed):
    r=random.Random(seed); o=[rect(x-3*s,y-34*s,6*s,34*s,'s2'),bush(x,y-52*s,30*s,26*s,seed,'t'),bush(x-7*s,y-58*s,18*s,14*s,seed+1,'t2')]
    for _ in range(8):
        a=r.uniform(0,6.28);q=r.uniform(.3,.85); o.append(f'<ellipse cx="{f(x+math.cos(a)*27*s*q)}" cy="{f(y-52*s+math.sin(a)*23*s*q)}" rx="{f(3.4*s)}" ry="{f(4.2*s)}" fill="var(--y)"/>')
    return ''.join(o)

def chairs(x,y,s=1):
    st=f'fill="none" stroke="var(--g)" stroke-width="{f(2*s)}"'
    return f'<path d="M{f(x-15*s)} {f(y-24*s)}v{f(24*s)}M{f(x-15*s)} {f(y-11*s)}h{f(9*s)}v{f(11*s)}M{f(x+15*s)} {f(y-24*s)}v{f(24*s)}M{f(x+15*s)} {f(y-11*s)}h{f(-9*s)}v{f(11*s)}M{f(x)} {f(y-15*s)}v{f(15*s)}" {st}/>'+rect(x-8*s,y-17*s,16*s,2.6*s,'y3')

def house():
    # 1000 x 600, waterline y 556
    o=[]
    # garden trees behind the wall
    for i,(x,h,w) in enumerate([(752,250,34),(786,206,28),(930,232,34),(962,180,28)]): o.append(cypress(x,480,h,w,20+i))
    o+= [bush(842,410,46,34,31,'t2'),bush(894,424,34,28,32,'t')]
    # roof
    o.append(path('M280 176L352 94H648L720 176Z','r')); o.append(path('M648 94L720 176H560L590 94Z','r2'))
    d=''.join(f'M{f(352-(y-94)*.86+4)} {y}H{f(648+(y-94)*.86-4)}' for y in range(106,174,10)); o.append(f'<path d="{d}" stroke="var(--r2)" stroke-width="1.6" stroke-dasharray="9 2.5" opacity=".7"/>')
    for x in (392,612): o.append(rect(x,66,22,46,'y2')); o.append(rect(x-3,62,28,6,'r'))
    # bell turret
    o.append(rect(474,40,52,58,'y')); o.append(rect(506,40,20,58,'y2')); o.append(path('M466 42L500 8L534 42Z','r')); o.append(path('M500 8L534 42H508Z','r2'))
    o.append(path('M485 92V66A15 15 0 0 1 515 66V92Z','n')); o.append(path('M491 82C493 78 492 64 500 64S507 78 509 82Z','k')); o.append('<circle cx="500" cy="84.5" r="2.6" fill="var(--k)"/><circle cx="500" cy="3" r="4" fill="var(--k)"/>')
    # walls
    o.append(rect(300,172,400,316,'y')); o.append(rect(660,172,40,316,'y2')); o.append(rect(290,170,420,8,'y3')); o.append(rect(300,178,400,5,'y2'))
    o.append(rect(300,274,400,4,'y3')); o.append(rect(300,374,400,5,'y3')); o.append(rect(300,462,400,26,'s')); 
    for y in range(186,460,18): o.append(rect(300,y,12 if (y//18)%2 else 18,12,'y3'))
    cols=[352,426,500,574,644]
    for i,cx in enumerate(cols):
        if i==4: # Room 7: wider window, bath below it
            o.append(window(cx,190,40,64)); o.append(path('M626 236H662L658 251H631Z','y3')); o.append(f'<path d="M660 236v-9h-5" stroke="var(--k)" stroke-width="1.8" fill="none"/>')
        else: o.append(window(cx,196,26,50))
        if i in(1,3):
            o.append(window(cx,292,28,72)); o.append(rect(cx-34,362,68,5,'y3'))
            o.append(f'<path d="M{cx-32} 338H{cx+32}'+''.join(f'M{cx-32+k*8} 338v25' for k in range(9))+'" stroke="var(--g)" stroke-width="2" fill="none"/>')
        else: o.append(window(cx,300,26,50))
    # ground floor: dining room left of the door is closed, right side opens to table four
    o.append(window(352,398,26,48)); o.append(window(426,398,26,48))
    o.append(path('M476 488V418A24 24 0 0 1 524 418V488Z','y3')); o.append(path('M481 488V419A19 19 0 0 1 519 419V488Z','g')); o.append('<path d="M500 402V488M485 432H496V452H485ZM504 432H515V452H504ZM485 460H496V480H485ZM504 460H515V480H504Z" fill="none" stroke="var(--g2)" stroke-width="1.6"/>'); o.append(rect(468,486,64,6,'s2'))
    o.append(path('M470 398H530L538 408H462Z','r'))
    for cx in (574,640):
        o.append(rect(cx-27,394,54,88,'y3')); o.append(rect(cx-23,398,46,84,'n')); o.append(rect(cx-23,398,46,84,'l')); 
        if cx==640:
            o.append(path('M618 452H662L658 458V482H655V458H625V482H622V458Z','y3')); o.append(path('M618 452H662V462L655 458L648 462L640 458L632 462L625 458L618 462Z','y3')); o.append('<path d="M636 452V440M640 452V436M645 452V442" stroke="var(--k)" stroke-width="2"/>')
        o.append(f'<path d="M{cx} 398V482M{cx-23} 424H{cx+23}" stroke="var(--y3)" stroke-width="1.8"/>')
    # sign
    # terrace with a pergola and vine
    o.append(rect(196,484,110,8,'s')); 
    o.append(''.join(rect(x,414,4,72,'y3') for x in (200,248,294))); o.append(rect(194,410,110,5,'y3'))
    o+= [bush(214,408,20,11,51,'t'),bush(250,404,24,13,52,'t2'),bush(286,408,20,11,53,'t')]
    o.append(chairs(226,484,.95)); o.append(chairs(273,484,.95))
    o.append('<path d="M202 420Q225 436 250 420T296 420" fill="none" stroke="var(--e)" stroke-width="1.2"/>'); 
    o.append(''.join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="var(--p)"/>' for x,y in ((213,426),(226,428),(239,425),(261,424),(274,426),(287,424))))
    # garden wall
    o.append(rect(708,424,262,66,'s')); o.append(rect(702,418,274,8,'y3'))
    r=random.Random(9); d=''
    for row in range(5):
        x=712+r.uniform(0,16)
        while x<962: w=r.uniform(14,30); d+=f'M{f(x)} {432+row*11.5}h{f(min(w,962-x)-4)}'; x+=w
    o.append(f'<path d="{d}" stroke="var(--s2)" stroke-width="2" opacity=".6"/>')
    o.append(path('M826 490V452A18 18 0 0 1 862 452V490Z','g')); o.append(path('M826 490V452A18 18 0 0 1 862 452V490Z','n',' opacity=".35"'))
    o.append(lemon(766,488,.98,61)); o.append(lemon(918,488,.98,63))
    o.append(rect(754,480,24,12,'r')); o.append(rect(906,480,24,12,'r'))
    # boathouse
    o.append(rect(44,392,146,150,'y2')); o.append(rect(44,392,146,150,'y',' opacity=".55"')); o.append(path('M32 396L117 340L202 396Z','r')); o.append(path('M117 340L202 396H176L112 350Z','r2'))
    o.append(path('M82 548V452A35 35 0 0 1 152 452V548Z','y3')); o.append(path('M88 548V453A29 29 0 0 1 146 453V548Z','g')); 
    o.append('<path d="M117 424V548'+''.join(f'M{x} 432V548' for x in (98,107,127,136))+'" stroke="var(--g2)" stroke-width="1.6"/>'); o.append(f'<circle cx="117" cy="376" r="7" fill="var(--n)" stroke="var(--y3)" stroke-width="2.500"/>'.replace('2.500','2.5'))
    # quay
    o.append(rect(190,490,800,66,'s')); o.append(rect(186,488,808,7,'y3')); o.append(rect(20,540,174,16,'s'))
    r=random.Random(7); d=''
    for row in range(4):
        x=194+r.uniform(0,30)
        while x<980: w=r.uniform(26,62); d+=f'M{f(x)} {504+row*13}h{f(min(w,982-x)-6)}'; x+=w
    o.append(f'<path d="{d}" stroke="var(--s2)" stroke-width="2.200" opacity=".7"/>'.replace('2.200','2.2'))
    for k in range(5): o.append(rect(560+k*9,495+k*12,72-k*2,12,'s2',' opacity=".55"'))
    for x in (330,404,696): o.append(f'<path d="M{x} 488v-13h7v13z" fill="var(--e)"/>')
    # waterline shadow and mirror
    o.append(rect(20,554,974,5,'w3'))
    r=random.Random(77); d='';d2=''
    for k in range(17):
        y=562+k*4.6; w=400*(1-k*.03)*r.uniform(.72,1); x=500-w/2+r.uniform(-16,16); d+=f'M{f(x)} {f(y)}h{f(w)}'
        if k%2: d2+=f'M{f(110-r.uniform(24,60))} {f(y)}h{f(r.uniform(50,120))}'
    o.append(f'<path d="{d}{d2}" stroke="var(--y)" stroke-width="2.4" opacity=".34"/>')
    return ''.join(o)

def boat():
    return ('<path d="M4 34H96L86 50H14Z" fill="var(--g)"/><path d="M4 34H96L94 38H6Z" fill="var(--y3)"/><path d="M26 34V16H70V34Z" fill="var(--y3)"/><path d="M22 12H76V17H22Z" fill="var(--r)"/>'
     '<path d="M31 21H41V29H31ZM45 21H55V29H45ZM59 21H66V29H59Z" fill="var(--n)"/><path d="M31 21H41V29H31ZM45 21H55V29H45ZM59 21H66V29H59Z" fill="var(--l)"/><path d="M84 34V4" stroke="var(--e)" stroke-width="2"/><path d="M84 5L98 9.500L84 14Z" fill="var(--y)"/>'.replace('9.500','9.5'))

def g(t,x): return f'<g transform="{t}">{x}</g>'
use=lambda id,t: f'<use href="#{id}" transform="{t}"/>'
def scene(W,H,wl,mt,hs,x0,x1,boat_t,seed):
    "wl waterline, mt mountain transform (x,y,s), hs house transform (x,y,s)"
    mx,my,ms=mt; hx,hy,s=hs; o=[]
    o.append(path(far(x0,x1,wl+2,H*.19,seed),'f')); o.append(path(far(x0,x1,wl+2,H*.11,seed+4),'f2'))
    o.append(use('g-mount',f'translate({f(mx)} {f(my)}) scale({f(ms) if ms>=1 else ms})'))
    o.append(rect(x0,wl,x1-x0,H-wl+400,'w'))
    # the mountain in the water
    o.append(f'<g opacity=".5" transform="translate({f(mx)} {f(wl+ (wl-my)*.0)}) scale({ms} {ms*-.42}) translate(0 -640)"><path fill="var(--w3)" d="'+P(chain([(-40,640),(128,520),(250,424),(392,252),(498,98),(562,16),(668,140),(820,262),(944,352),(1084,470),(1260,640)],10,300,30))+'"/></g>')
    o.append(rect(x0,wl-1,x1-x0,3,'w2',' opacity=".6"'))
    o.append(ripples(x0,x1,wl+6,H,int((x1-x0)/13),seed,'w2',.5)); o.append(ripples(x0,x1,wl+8,H,int((x1-x0)/17),seed+1,'w3',.6))
    # village lights across the lake
    r=random.Random(seed); lx=mx+ms*150
    o.append(''.join(f'<circle cx="{f(lx+r.uniform(-60,150)*ms)}" cy="{f(wl-r.uniform(4,20)*ms)}" r="{f(1.7)}" fill="var(--p)"/>' for _ in range(13)))
    if boat_t: o.append(use('g-boat',boat_t))
    o.append(use('g-house',f'translate({f(hx)} {f(hy)}) scale({s})'))
    return ''.join(o)

SCENES={ # id: W,H,water,mountain,house,x0,x1,boat
 'w':(1600,900,560,(680,90,.735),(28,470,.72),-900,2500,'translate(1180 640) scale(.9)',1),
 'm':(1000,1000,560,(130,40,.813),(0,560,.72),-800,1800,'translate(790 640) scale(.8)',2),
 't':(780,1240,640,(92,205,.68),(0,734,.78),-600,1400,'translate(600 700) scale(.75)',3)}
def polys(k):
    "Eye center and beam polygons, as percentages of the drawing's box"
    W,H,wl,(mx,my,ms),(hx,hy,s),*_=SCENES[k]
    ex,ey=mx+664*ms,my+345*ms
    q=lambda x,y:f'{x/W*100:.2f}% {y/H*100:.2f}%'
    return dict(eye=(ex/W*100,ey/H*100),r=46*ms/W*100)
if __name__=='__main__':
    for k in SCENES: print(k,polys(k))
def symbols():
    o=['<symbol id="g-mount" overflow="visible">',mountain(),'</symbol><symbol id="g-house" overflow="visible">',house(),'</symbol><symbol id="g-boat" overflow="visible">',boat(),'</symbol>']
    for k,v in SCENES.items(): o.append(f'<symbol id="s-{k}" viewBox="0 0 {v[0]} {v[1]}" overflow="visible">{scene(*v)}</symbol>')
    return ''.join(o)

def stairs():
    "exactly 92 steps, four flights"
    x,y=560,30; d=f'M{x} {y}'; sx=-1; st=0
    for fl in range(4):
        for i in range(23): d+=f'v2.2h{8.6*sx:.1f}'; st+=1
        sx=-sx
        if fl<3: d+='v5'
    assert st==92; return d
def hens():
    r=random.Random(11); w='';p=''
    W=[(70,214,1.1,1,0),(190,240,1.25,1,1),(330,206,1,1,0),(455,244,1.3,1,0),(590,212,1.05,-1,1),(705,238,1.2,1,0),(830,204,1,1,1),(945,244,1.3,1,0),(1085,214,1.1,1,0),(1210,240,1.25,-1,1),(1350,210,1.05,1,0)]
    T=[(36,70,.62,1,0),(112,96,.74,1,1),(192,66,.6,1,0),(268,98,.76,-1,0),(346,70,.62,1,1),(60,176,.84,1,0),(150,204,.94,1,1),(244,176,.82,1,0),(334,206,.96,1,0),(108,296,1.05,-1,1),(262,300,1.1,1,0)]
    assert len(W)==len(T)==11
    mk=lambda L:''.join(f'<use href="#hen{k}" class="h{(i*5)%3}" transform="translate({x} {y}) scale({f(s*d)} {s})"/>' for i,(x,y,s,d,k) in enumerate(L))
    return mk(W),mk(T)
