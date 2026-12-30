"""Draws the Underbrook street, covers, map and culvert as SVG strings. Hand-set shapes, ruled lines with a little overshoot."""
import random, math
R=random.Random(41)
INK,G2,G3,G4,G5,MIST,WHITE,YEL='#143a33','#2b5148','#5b7f76','#9db8af','#c5d5cf','#eaf1ee','#fff','#f3c331'
W=2640
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.') if '.' in '%.1f'%v else '%.1f'%v
j=lambda a=1.2:R.uniform(-a,a)
def ln(x1,y1,x2,y2,o=4):
    d=math.hypot(x2-x1,y2-y1) or 1; ux,uy=(x2-x1)/d,(y2-y1)/d
    o=min(o,d*.12); a,b=R.uniform(.2,1)*o,R.uniform(.2,1)*o
    b_=min(d*.006,1.6); mx,my=(x1+x2)/2+j(b_),(y1+y2)/2+j(b_)
    return f'M{f(x1-ux*a)} {f(y1-uy*a)}Q{f(mx)} {f(my)} {f(x2+ux*b)} {f(y2+uy*b)}'
def box(x,y,w,h,o=4): return ln(x,y,x+w,y,o)+ln(x+w,y,x+w,y+h,o)+ln(x+w,y+h,x,y+h,o)+ln(x,y+h,x,y,o)
def fr(x,y,w,h): return f'M{f(x)} {f(y)}h{f(w)}v{f(h)}h{f(-w)}z'
class A:
    """collects fills in paint order, merging neighbours of the same colour"""
    def __init__(s): s.o=[]
    def fill(s,d,c):
        if s.o and s.o[-1][0]==('f',c): s.o[-1][1].append(d)
        else: s.o.append((('f',c),[d]))
    def line(s,d,w=2,c=INK):
        if s.o and s.o[-1][0]==('l',w,c): s.o[-1][1].append(d)
        else: s.o.append((('l',w,c),[d]))
    def raw(s,x): s.o.append((('r',),[x]))
    def bx(s,x,y,w,h,c,lw=2,o=4,lc=INK): s.fill(fr(x,y,w,h),c); s.line(box(x,y,w,h,o),lw,lc)
    def svg(s):
        r=[]
        for k,d in s.o:
            d=''.join(d)
            r.append(d if k[0]=='r' else f'<path fill="{k[1]}" d="{d}"/>' if k[0]=='f' else f'<path class="l" stroke="{k[2]}" stroke-width="{k[1]}" d="{d}"/>')
        return ''.join(r)
def circ(x,y,r): return f'M{f(x-r)} {f(y)}a{f(r)} {f(r)} 0 1 0 {f(2*r)} 0a{f(r)} {f(r)} 0 1 0 {f(-2*r)} 0z'
def ell(x,y,a,b): return f'M{f(x-a)} {f(y)}a{f(a)} {f(b)} 0 1 0 {f(2*a)} 0a{f(a)} {f(b)} 0 1 0 {f(-2*a)} 0z'

def sash(a,x,y,w,h,dark=True):
    a.bx(x-5,y+h,w+10,6,WHITE,1.5,2)
    a.bx(x,y,w,h,G3 if dark else MIST,2,3)
    # curtain or reflection
    a.fill(f'M{f(x+2)} {f(y+2)}h{f(w*.32)}L{f(x+2)} {f(y+h*.6)}z',G4)
    a.line(ln(x,y+h/2,x+w,y+h/2,0)+ln(x+w/2,y,x+w/2,y+h,0),1.5,WHITE)
def bricks(a,x,y,w,h,n,c=G4):
    d=''
    for _ in range(n):
        bx=x+R.random()*(w-20); by=y+round(R.random()*(h/9))*9
        d+=f'M{f(bx)} {f(by)}h{R.choice([9,12,15])}'
        if R.random()<.5: d+=f'm3 0h8'
    a.line(d,1.3,c)
def tree(a,x,h,r):
    a.fill(f'M{x-6} 0Q{x-3} {-h*.5} {x-4} {-h}h8Q{x+4} {-h*.5} {x+8} 0z',G2)
    a.line(ln(x,-h*.72,x-r*.5,-h-6,0)+ln(x,-h*.6,x+r*.55,-h-2,0),3,G2)
    for dx,dy,q,c in [(-.45,-.1,.62,G4),(.45,-.2,.6,G4),(0,-.62,.7,G5)]:
        cx,cy,rr=x+dx*r,-h+dy*r,q*r; pts=[]
        n=9; d=''
        for i in range(n+1):
            t=i/n*2*math.pi; px,py=cx+math.cos(t)*rr,cy+math.sin(t)*rr*.85
            d+=(f'M{f(px)} {f(py)}' if i==0 else f'A{f(rr*.36)} {f(rr*.36)} 0 0 1 {f(px)} {f(py)}')
        a.fill(d+'z',c); a.line(d,1.6,INK)
    d=''
    for _ in range(int(r/4)):
        t=R.random()*6.3; q=R.random()*r*.8; d+=f'M{f(x+math.cos(t)*q)} {f(-h-.2*r+math.sin(t)*q*.7)}q3 -5 7 -1'
    a.line(d,1.3,G2)
def lamp(a,x,h=170):
    a.line(ln(x,0,x,-h,0),4); a.line(f'M{x} {-h}q2 -14 22 -12',3); a.fill(f'M{x+18} {-h-16}h20l4 9h-28z',INK); a.fill(fr(x-5,-22,10,22),INK)

def above():
    a=A()
    # far roofline, pale
    d='M0 0V-120'
    x=0
    while x<W:
        w=R.randint(46,110); h=R.randint(110,200); k=R.random()
        if x>1830: h=R.randint(60,130)
        d+=f'L{x} {-h}'+(f'l{w/2:.0f} -26l{w/2:.0f} 26' if k<.55 else f'h{w}'); x+=w
    a.fill(d+f'V0z','#d6e2dd')
    # ---- Water Lane: four houses, not quite equal
    xs=[24,166,306,452]; ws=[142,140,146,140]
    for i,(x,w) in enumerate(zip(xs,ws)):
        e=-196-(i%2)*8; c=[WHITE,G5,WHITE,MIST][i]
        a.fill(f'M{x-6} {e}L{x+w+6} {e}L{x+w-2} {e-54}L{x+4} {e-54}z',G3); a.line(ln(x-8,e,x+w+8,e,2)+ln(x+3,e-54,x+w-3,e-54,3),2)
        for k in range(1,5): a.line(ln(x+2,e-k*11,x+w-2,e-k*11,0),1,G4)
        a.bx(x+w-34,e-88,26,46,c,2,3); a.line(box(x+w-31,e-98,7,10,1)+box(x+w-20,e-98,7,10,1),2)
        a.bx(x,e,w,-e,c)
        if i in(0,2): bricks(a,x+4,e+8,w-8,-e-40,46)
        else: bricks(a,x+4,e+8,w-8,-e-40,18,G4)
        sash(a,x+16,e+20,32,54); sash(a,x+w-50,e+20,32,54)
        sash(a,x+16,-92,44,58)
        dx=x+w-52
        a.bx(dx,-90,34,90,[INK,G2,G3,INK][i],2,3); a.line(box(dx+6,-80,22,28,1)+box(dx+6,-44,22,30,1),1.3,G4); a.fill(circ(dx+28,-42,2),MIST)
        a.line(f'M{dx-5} -92h44',4); a.bx(dx-6,-6,46,6,G5,1.5,1)
    # sign on the end wall
    a.bx(470,-124,92,24,WHITE,2,2)
    a.raw('<text x="516" y="-107.500" class="sg" font-size="12.500">WATER LANE</text>')
    # cat on a wall, the lane gap
    a.bx(600,-64,96,64,G5); bricks(a,604,-56,86,48,24,G3); a.line(ln(596,-66,700,-66,2),4)
    a.fill('M640 -68q-4 -20 8 -26l-1 -9 6 5h5l5 -5v11q3 8 1 24z',INK); a.line('M664 -70q16 2 13 -16q-2 -7 4 -9',3.5)
    lamp(a,716)
    # ---- the pub
    x=752;w=360
    a.fill(f'M{x-10} -190L{x+22} -252H{x+w-22}L{x+w+10} -190z',G2); a.line(ln(x-12,-190,x+w+12,-190,2)+ln(x+20,-252,x+w-20,-252,3),2)
    for k in range(1,6): a.line(ln(x+5*k-8,-190-k*10.500,x+w+8-5*k,-190-k*10.500,0),1,G3)
    for cx in(x+50,x+w-84): a.bx(cx,-296,34,56,WHITE,2,3); a.line(box(cx+4,-307,8,11,1)+box(cx+20,-307,8,11,1),2)
    a.bx(x,-190,w,190,WHITE)
    for k in range(4): sash(a,x+30+k*86,-172,38,52)
    a.bx(x-4,-104,w+8,18,INK,2,2)
    a.raw('<text x="932" y="-90" class="sg" font-size="14" style="letter-spacing:5px;fill:#eaf1ee">THE HERON</text>')
    a.bx(x+6,-86,w-12,86,G3)
    for k in(0,1): 
        wx=x+20+k*216; a.bx(wx,-76,106,50,MIST,2,2); a.fill(f'M{wx+2} -74h30l-22 46h-8z',WHITE); a.line(''.join(ln(wx+c*26.500,-76,wx+c*26.500,-26,0) for c in(1,2,3))+ln(wx,-58,wx+106,-58,0),1.6)
    a.bx(x+146,-80,50,80,INK,2,2); a.line(box(x+151,-74,18,66,1)+box(x+173,-74,18,66,1),1.4,G4)
    # hanging sign: a heron
    a.line(ln(x+w,-168,x+w+52,-168,2)+f'M{x+w} -146L{x+w+26} -168',3); a.bx(x+w+12,-160,40,52,WHITE,2,2)
    hx=x+w+30; a.line(f'M{hx+1} -112v-15M{hx+6} -112v-15',1.4); a.fill(f'M{hx-9} -122q4 -14 14 -14q3 -8 -1 -13q-1 -6 5 -6l9 3l-9 1q4 9 1 17q-4 13 -19 12z',INK)
    # ---- bingo hall, an old picture house
    x=1236;w=560;c=x+w/2
    a.bx(x,-214,w,214,WHITE); a.bx(x+110,-250,w-220,250,WHITE); a.bx(c-88,-284,176,284,G5); 
    a.fill(fr(x-6,-222,w+12,9)+'',G2); a.fill(fr(x+104,-258,w-208,9),G2); a.fill(fr(c-94,-293,188,10),G2)
    for k in range(-3,4): a.line(ln(c+k*22,-276,c+k*22,-172,0),2 if k%3 else 5,G3)
    for k in range(5): a.line(ln(x+14,-200+k*9,x+100,-200+k*9,0)+ln(x+w-100,-200+k*9,x+w-14,-200+k*9,0),1.3,G4)
    for sx in(x+126,x+w-172): sash(a,sx,-226,46,80)
    for sx in(x+22,x+w-68): sash(a,sx,-146,46,50)
    a.bx(c-150,-164,300,44,INK,2,2)
    for k,ch in enumerate('BINGO'):
        a.fill(circ(c-108+k*54,-142,19),MIST); a.raw(f'<text x="{c-108+k*54}" y="-133" class="sg" font-size="27">{ch}</text>')
    a.fill(f'M{c-176} -120h352l-10 12h-332z',G2); a.line(ln(c-178,-120,c+178,-120,2),3)
    a.fill(''.join(circ(c-160+k*20,-114,2.6) for k in range(17)),MIST)
    a.bx(c-140,-108,280,108,G3)
    for k in range(4): a.bx(c-132+k*68,-96,60,96,G4,2,1); a.line(ln(c-102+k*68,-96,c-102+k*68,0,0)+box(c-127+k*68,-88,20,48,1)+box(c-97+k*68,-88,20,48,1),1.500); a.fill(fr(c-108+k*68,-34,3,14)+fr(c-99+k*68,-34,3,14),INK)
    for sx in(x+18,x+w-92): 
        a.bx(sx,-78,74,56,MIST,2,2); a.line(box(sx+8,-70,58,40,0)+''.join(ln(sx+14,-60+k*9,sx+14+R.randint(28,46),-60+k*9,0) for k in range(3)),1.5,G3)
    bricks(a,x+6,-84,150-20,70,0); bricks(a,x+110,-250,c-88-x-110,30,10); 
    lamp(a,1828,160)
    # ---- car park
    a.bx(1866,-34,330,34,G5); bricks(a,1870,-30,320,26,40,G3)
    def car(x,c,s=1):
        a.fill(f'M{x} -16q-2 -20 14 -23l20 -3l18 -20q4 -4 12 -4h42q8 0 13 6l15 19l16 4q9 3 8 21z',c)
        a.line(f'M{x} -16q-2 -20 14 -23l20 -3l18 -20q4 -4 12 -4h42q8 0 13 6l15 19l16 4q9 3 8 21z',2)
        a.fill(f'M{x+40} -43l15 -16h19v16zM{x+80} -43v-16h23q5 0 8 4l9 12z',MIST); a.line(f'M{x+77} -60v40',1.3)
        a.fill(circ(x+32,-13,13)+circ(x+122,-13,13),INK); a.fill(circ(x+32,-13,5)+circ(x+122,-13,5),G4)
    car(1884,G4); car(2050,WHITE)
    a.line(ln(2214,0,2214,-130,0),4); a.bx(2194,-172,42,42,INK,2,1); a.raw('<text x="2215" y="-140" class="sg" font-size="32" style="fill:#eaf1ee">P</text>')
    # ---- bridge with nothing under it
    d='M2262 0Q2300 -4 2340 -34Q2412 -74 2486 -34Q2524 -4 2566 0'
    a.fill(d+'z',G4)
    a.fill('M2262 -30Q2300 -34 2340 -64Q2412 -104 2486 -64Q2524 -34 2566 -30V0Q2524 -4 2486 -34Q2412 -74 2340 -34Q2300 -4 2262 0z',WHITE)
    a.line(d+'M2258 -30Q2300 -34 2340 -64Q2412 -104 2486 -64Q2524 -34 2570 -30M2262 -30V0M2566 -30V0',2)
    a.line(''.join(f'M{f(2284+k*22)} {f(-30-54*math.sin(max(0,min(1,(k*22-10)/250))*math.pi)**1.500)}v14' for k in range(12)),1.3,G3)
    tree(a,2596,120,46); tree(a,2256,92,34)
    return a.svg()

def brook(x):  # top of the water channel
    return 176+38*math.sin(x/260+.6)+22*math.sin(x/97)+ (x/W)*70
STOPS=[668,1172,1560]
def below():
    a=A(); D=1500
    lay=[(0,G5),(74,G4),(300,G3),(520,G2),(680,INK)]
    a.fill(fr(0,0,W,D),G5)
    for n,(y,c) in enumerate(lay[1:]):
        pts=[(x,y+18*math.sin(x/190+n*2)+10*math.sin(x/71+n)) for x in range(0,W+1,60)]
        a.fill(f'M0 {D}'+''.join(f'L{x} {f(yy)}' for x,yy in pts)+f'V{D}z',c)
        a.line('M'+'L'.join(f'{x} {f(yy)}' for x,yy in pts),1.6,INK if n<2 else G4 if n==3 else G3)
    # earth texture: short strokes and stones per layer
    def tx(y0,y1,n,c,kind):
        d=''
        for _ in range(n):
            x,y=R.random()*W,R.uniform(y0,y1)
            if abs(y-brook(x)-40)<78: continue
            if kind=='h': d+=f'M{f(x)} {f(y)}l{R.randint(6,13)} -{R.randint(6,12)}'
            elif kind=='d': d+=f'M{f(x)} {f(y)}h{R.randint(8,30)}'
            else:
                q=R.uniform(5,15); d+=f'M{f(x-q)} {f(y)}q{f(q*.2)} {f(-q)} {f(q)} {f(-q*.9)}q{f(q)} 0 {f(q*1.1)} {f(q*.9)}q{f(-q*.4)} {f(q*.6)} {f(-q*1.1)} {f(q*.500)}q{f(-q)} 0 {f(-q)} {f(-q*.500)}z'
        return d
    a.line(tx(12,70,230,0,'h'),1.4,G3); a.line(tx(110,290,190,0,'h'),1.4,G3)
    s=tx(120,300,60,0,'s'); a.fill(s,G5); a.line(s,1.4,G2)
    a.line(tx(330,500,190,0,'d'),1.4,G4)
    s=tx(340,520,54,0,'s'); a.fill(s,G2)
    a.line(tx(545,650,90,0,'d'),1.5,G3); s=tx(560,650,26,0,'s'); a.fill(s,G3)
    a.line(tx(730,1150,110,0,'d'),1.5,G2)
    # tree roots
    for rx,q in((2596,1),(2256,.8)):
        a.line(''.join(f'M{rx} -2Q{f(rx+k*8*q)} {f(40*q)} {f(rx+k*26*q)} {f((74+20*(k%2))*q)}q{k*3} 14 {k*2} 26' for k in(-2,-1,0,1,2)),3,G2)
    # service pipes under the pavement
    for px,pw in((40,540),(1250,530),(1850,340)):
        a.fill(fr(px,38,pw,11),WHITE); a.line(ln(px,38,px+pw,38,2)+ln(px,49,px+pw,49,2)+''.join(f'M{px+k*60} 35v17' for k in range(1,int(pw/60)+1)),1.6)
    # ---- the brook: brick culvert with the water in it
    xs=list(range(-20,W+41,20)); H=84
    top=[(x,brook(x)) for x in xs]; 
    P=lambda o,rev=False:'L'.join(f'{x} {f(y+o)}' for x,y in (reversed(top) if rev else top))
    a.fill('M'+P(-20)+'L'+P(H+18,1)+'z',WHITE)
    a.line('M'+P(-20)+'M'+P(H+18),2.4)
    d=''
    for x in range(-20,W+20,17):
        y=brook(x); sl=(brook(x+4)-y)/4
        d+=f'M{f(x)} {f(y)}l{f(sl*20)} -20M{f(x)} {f(y+H)}l{f(-sl*18)} 18'
    a.line(d,1.4,INK)
    a.line('M'+P(-10)+'M'+P(H+9),1.2,G3)
    a.fill('M'+P(0)+'L'+P(H,1)+'z',INK)
    wt=[(x,brook(x)+38+3*math.sin(x/31)) for x in xs]
    a.fill('M'+'L'.join(f'{x} {f(y)}' for x,y in wt)+'L'+P(H,1)+'z',MIST)
    # drips and tide line inside
    a.line(''.join(f'M{f(x)} {f(brook(x)+R.uniform(4,12))}v{R.randint(5,12)}' for x in [R.randint(0,W) for _ in range(90)]),1.6,G3)
    # ---- shafts below the covers
    for sx in STOPS:
        b=brook(sx)+4
        a.fill(fr(sx-32,6,64,b-6),WHITE); a.line(ln(sx-32,6,sx-32,b-16,0)+ln(sx+32,6,sx+32,b-16,0),2.4)
        a.line(''.join(f'M{sx-32} {y}h12M{sx+20} {y+6}h12' for y in range(16,int(b)-14,12)),1.4)
        a.fill(fr(sx-20,6,40,b),INK); a.line(''.join(f'M{sx-9} {y}h18' for y in range(26,int(b)+10,20)),3,G4)
        a.fill(fr(sx-30,0,60,8),INK)
    # ---- pub cellar
    x,y,w,h=902,8,214,124
    a.fill(fr(x-10,y,w+20,h+10),WHITE); a.line(box(x-10,y,w+20,h+10,3),2.4); a.line(''.join(f'M{x-10} {y+k*12}h10M{x+w} {y+6+k*12}h10' for k in range(1,11))+''.join(f'M{x+k*17} {y+h}v10' for k in range(13)),1.4)
    a.fill(fr(x,y,w,h),G2)
    def barrel(bx,by,s=1):
        a.fill(f'M{bx} {by}q{-9*s} {-24*s} 0 {-48*s}h{34*s}q{9*s} {24*s} 0 {48*s}z',G4); a.line(f'M{bx} {by}q{-9*s} {-24*s} 0 {-48*s}h{34*s}q{9*s} {24*s} 0 {48*s}zM{f(bx-3.500*s)} {by-13*s}h{41*s}M{f(bx-3.500*s)} {by-35*s}h{41*s}',2)
    barrel(x+66,y+h-8); barrel(x+110,y+h-8); barrel(x+88,y+h-57)
    a.line(''.join(f'M{x+k*13} {y+24+k*17}h13v17' for k in range(6)),3,MIST)
    a.line(f'M{x+w-46} {y}v30M{x+w-56} {y+30}h20',2,MIST); a.fill(f'M{x+w-60} {y+44}l6 -14h16l6 14z',MIST)
    a.fill(f'M{x} {y+h}V{y+h-16}q20 -5 40 0t40 0t40 0t40 0t54 0V{y+h}z',MIST); a.line(f'M{x} {y+h-16}q20 -5 40 0t40 0t40 0t40 0t54 0M{x+30} {y+h-7}h34M{x+130} {y+h-7}h46',1.6)
    a.line(''.join(f'M{x+w-20-k*22} {y+h+12}q-4 14 3 {f(brook(x+w-20-k*22)-y-h-30)}' for k in range(4)),2,WHITE)
    # ---- bingo hall footings, lost balls
    for fx in(1262,1392,1668,1758):
        a.bx(fx,0,30,96,G5,2,2); a.bx(fx-12,96,54,16,G5,2,2); a.line(''.join(ln(fx+2,14+k*18,fx+28,4+k*18,0) for k in range(5)),1.2,G3)
    for bx,by,n in((1332,130,39),(1450,82,36),(1640,122,41),(1716,68,38)):
        a.fill(circ(bx,by,16),WHITE); a.line(circ(bx,by,16)+circ(bx,by,10.500),1.6); a.raw(f'<text x="{bx}" y="{by+5}" class="sg" font-size="13">{n}</text>')
    # ---- the arch with nothing under it
    a.fill('M2318 0V92H2352Q2352 26 2414 24Q2476 26 2476 92H2510V0z',WHITE); a.line('M2318 0V92H2352Q2352 26 2414 24Q2476 26 2476 92H2510V0',2.2)
    a.line(''.join(f'M{f(2414+62*math.cos(t))} {f(90+66*math.sin(t))}L{f(2414+82*math.cos(t))} {f(90+86*math.sin(t))}' for t in [math.pi+math.pi*k/11 for k in range(1,11)]),1.5)
    # ---- old things, deeper down
    cx,cy=560,420; a.line(circ(cx,cy,46)+circ(cx,cy,37)+circ(cx,cy,9)+''.join(f'M{f(cx+9*math.cos(t))} {f(cy+9*math.sin(t))}L{f(cx+37*math.cos(t))} {f(cy+37*math.sin(t))}' for t in [k*math.pi/5+.2 for k in range(10) if k not in(3,)]),4,MIST)
    x,y=1010,470; a.line(f'M{x} {y}q40 -26 96 0q14 6 28 -14v32q-14 -22 -28 -16q-56 24 -96 -2z',0.01,MIST)
    a.line(f'M{x+18} {y}h92'+''.join(f'M{x+34+k*12} {y-14+abs(k-2)*2}l-5 14l5 14' for k in range(6))+f'M{x+108} {y}l20 -14v28zM{x+18} {y}q4 -15 -10 -13q-16 3 -22 13q8 11 22 13q14 1 10 -13z',2.6,MIST); a.fill(circ(x-1,y-3,2.6),MIST)
    x,y=1880,470; th=[k*.32 for k in range(58)]
    a.line('M'+'L'.join(f'{f(x+(4+2.300*t)*math.cos(t))} {f(y+(4+2.300*t)*math.sin(t))}' for t in th),3,MIST)
    a.line(''.join(f'M{f(x+(4+2.300*(t-6.28))*math.cos(t))} {f(y+(4+2.300*(t-6.28))*math.sin(t))}L{f(x+(1+2.300*t)*math.cos(t))} {f(y+(1+2.300*t)*math.sin(t))}' for t in th[22:]),1.5,G4)
    x,y=1440,520; a.fill(f'M{x} {y}h14v-10h10v-34q0 -10 -8 -16v-16h-18v16q-8 6 -8 16v44z',G4); a.line(f'M{x} {y}h14v-10h10v-34q0 -10 -8 -16v-16h-18v16q-8 6 -8 16v44zM{x-6} {y-32}h26M{x-6} {y-20}h26',1.8,MIST)
    x,y=2140,625; a.fill(f'M{x} {y}v-56h30v30q30 4 34 18v8z',G4); a.fill(fr(x-3,y,70,7)+fr(x-3,y+7,18,7),MIST); a.line(f'M{x+18} {y-44}h12M{x+18} {y-36}h12M{x+18} {y-28}h12',2,MIST)
    return a.svg()
def flow():
    xs=list(range(-20,W+41,20)); d=''
    for off in(48,58,68,77):
        d+='M'+'L'.join(f'{x} {f(brook(x)+off+2*math.sin(x/23+off))}' for x in xs)
    return f'<path class="l" stroke="{G3}" stroke-width="2" stroke-dasharray="54 22 16 40 90 30" d="{d}"/>'
def pavement():
    a=A()
    a.fill(fr(0,0,W,13),WHITE); a.line(ln(0,0,W,0,0)+ln(0,13,W,13,0)+''.join(f'M{x+R.randint(-8,8)} 1v11' for x in range(40,W,66)),2)
    for s in STOPS: a.fill(fr(s-26,-3,52,9),INK); a.fill(''.join(fr(s-20+k*11,-3,6,3) for k in range(4)),G4)
    return a.svg()

# ---- Wilma. Origin (0,0) is the foot of the stick on the pavement; she faces right.
def coat(d,extra=''): return f'<path fill="{YEL}" stroke="{INK}" stroke-width="2.400" stroke-linejoin="round" d="{d}"/>'+extra
def L(d,w=2.4,c=INK): return f'<path class="l" stroke="{c}" stroke-width="{w}" d="{d}"/>'
def F(d,c): return f'<path fill="{c}" d="{d}"/>'
def FL(d,c,w=2.2): return f'<path fill="{c}" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round" d="{d}"/>'
def head(x,y,rot=0):
    # face in profile, grey hair in a bun, rain hat with a brim
    return (f'<g transform="translate({x} {y}) rotate({rot})">'
      +FL('M-12 3q-9 -2 -9 6q1 8 9 6z',G4,2)
      +FL('M-11 -4Q-12 14 -3 16Q8 17 9 9L13 6L9.500 1L9 -6z',WHITE)
      +F('M-12 -4q-3 14 3 18q3 -4 2 -9q4 -4 3 -10z',G4)
      +F(circ(5,1.5,1.5),INK)+L('M5 10q3 1 5 -1',1.6)
      +FL('M-19 -1Q-13 -6 -12 -12Q-9 -22 1 -21Q10 -20 11 -10Q14 -6 20 -5Q8 -1 -19 -1z',G2)
      +'</g>')
def boot(x,y,r=0): return f'<g transform="translate({x} {y}) rotate({r})">'+F('M-7 -18h13v9q12 1 13 9h-26z',INK)+'</g>'
def wilma():
    leg=lambda d:L(d,11,INK)+L(d,7,G3)
    bag=FL('M-62 -66h26l2 24h-30z',G3)+L('M-62 -58h27',1.6)+FL('M-57 -88l7 -2l6 26h-8z',WHITE,1.8)
    walkA=(leg('M-40 -48L-62 -12')+boot(-64,-3,24)+leg('M-34 -48L-14 -14')+boot(-15,0,-6)
      +coat('M-46 -104Q-56 -76 -60 -42Q-38 -36 -18 -42Q-20 -78 -26 -104Q-36 -110 -46 -104z')+bag
      +L('M-44 -102Q-40 -82 -36 -64',2)+L('M-6 -104L12 -4',5,INK)+L('M-6 -104L12 -4',2.4,G4)
      +coat('M-40 -98Q-32 -78 -26 -72L-5 -74L-6 -82L-22 -84L-28 -100z')+F(circ(-3,-78,5),WHITE)+L(circ(-3,-78,5),2)+head(-32,-118))
    walkB=(leg('M-38 -48L-40 -14')+boot(-41,0)+leg('M-36 -48L-24 -30L-36 -14')+boot(-38,-6,20)
      +coat('M-45 -106Q-54 -78 -56 -43Q-38 -38 -20 -43Q-21 -80 -26 -106Q-36 -112 -45 -106z')+bag
      +L('M-43 -104Q-40 -84 -36 -66',2)+L('M-8 -106L-2 -6',5,INK)+L('M-8 -106L-2 -6',2.4,G4)
      +coat('M-40 -100Q-34 -80 -28 -74L-7 -78L-8 -86L-23 -87L-28 -102z')+F(circ(-5,-82,5),WHITE)+L(circ(-5,-82,5),2)+head(-32,-120))
    listen=(leg('M-54 -46L-62 -12')+boot(-64,0)+leg('M-48 -46L-32 -30L-36 -12')+boot(-37,0)
      +coat('M-26 -92Q-52 -88 -66 -42Q-50 -34 -34 -42Q-24 -60 -14 -72Q-10 -86 -26 -92z')
      +f'<g transform="translate(-12 6) rotate(-8 -50 -60)">{bag}</g>'
      +coat('M-32 -84Q-26 -62 -14 -56L4 -58L3 -67L-10 -68L-18 -86z')+F(circ(3,-62,5),WHITE)+L(circ(3,-62,5),2)
      +head(6,-100,22)+L('M0 -87V0',5.500,INK)+L('M0 -87V0',2.800,G4)+FL('M-5 -95h9l-2.500 9h-4z',G4,2)+F(circ(3,-62,5),WHITE)+L(circ(3,-62,5),2))
    return f'<g class="p pa">{walkA}</g><g class="p pb">{walkB}</g><g class="p pl">{listen}</g>'

def cover(n):
    a=A(); c=100
    a.fill(circ(c,c,98),INK); a.line(circ(c,c,90),2,G4)
    d='';D=''
    if n==41: # bingo: rings of small balls
        for r,k in((74,20),(52,14),(30,8)): d+=''.join(circ(c+r*math.cos(t),c+r*math.sin(t),7.500) for t in [i*2*math.pi/k for i in range(k)])
        d+=circ(c,c,10)
    elif n==40: # barrel hoops and staves
        for y in range(28,180,16):
            q=math.sqrt(max(0,80**2-(y-c)**2)); 
            x=c-q
            while x<c+q-8: d+=fr(x,y-5,min(26,c+q-x),10); x+=32
    elif n==39: # three lanes, one of them water
        for k in(0,1,2):
            y=58+k*42
            q=math.sqrt(78**2-(y-c)**2)
            if k<2: d+=''.join(fr(x,y-12,10,24) for x in range(int(c-q),int(c+q)-8,18))
            else: D+=''.join(f'M{f(c-q)} {y-9+i*9}'+f'q9 -9 18 0t18 0'*int((2*q)/36+.3) for i in range(3))
        
    elif n==38: # sound rings round the stick
        for r in(24,42,60,78): D+=circ(c,c,r)
        d+=circ(c,c,9)
        d+=''.join(circ(c+69*math.cos(t),c+69*math.sin(t),3.500) for t in [i*math.pi/9 for i in range(18)])
    elif n==37: # stones round an empty arch
        for r,k,s in((70,16,12),(44,10,11)):
            for i in range(k):
                t=i*2*math.pi/k; u=2*math.pi/k*.38
                d+='M'+'L'.join(f'{f(c+q*math.cos(v))} {f(c+q*math.sin(v))}' for q,v in((r-s,t-u),(r+s,t-u),(r+s,t+u),(r-s,t+u)))+'z'
    else: # 36: parking bays
        for x in range(34,170,22):
            q=math.sqrt(max(0,78**2-(x-c)**2)); d+=fr(x-3,c-q,6,q-8)+fr(x-3,c+8,6,q-8)
        d+=fr(24,c-3,152,6)
    if d: a.fill(d,G4 if n!=41 else MIST)
    if D: a.line(D,5,G4)
    a.fill(fr(12,c-7,9,14)+fr(179,c-7,9,14),MIST)
    return f'<svg viewBox="0 0 200 200" aria-hidden="true">{a.svg()}</svg>'

def walkmap():
    a=A(); a.fill(fr(0,0,420,300),MIST)
    blocks=[(18,16,92,66),(128,16,110,52),(256,16,146,66),(18,104,64,84),(100,98,120,60),(240,108,70,80),(330,104,72,70),(18,210,120,74),(158,186,64,98),(244,212,158,72)]
    for x,y,w,h in blocks:
        a.bx(x,y,w,h,WHITE,1.8,4)
        a.line(''.join(ln(x+k,y,x+k,y+h*.42,0) for k in range(18,int(w)-8,18))+ln(x,y+h*.42,x+w,y+h*.42,0)+''.join(ln(x+k,y+h*.62,x+k,y+h,0) for k in range(22,int(w)-8,22))+ln(x,y+h*.62,x+w,y+h*.62,0),1.200,G4)
    r='M12 92Q60 98 92 92T182 82Q236 80 230 130T232 178Q244 204 300 198T412 188'
    a.line(r,13,G5); a.line(r,2,G3)
    a.raw(f'<path class="l" stroke="{INK}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" d="{r}"/>')
    for x,y in((92,92),(230,130),(300,198)): a.fill(circ(x,y,11),INK); a.line(circ(x,y,6.500),2,MIST)
    return f'<svg viewBox="0 0 420 300" aria-hidden="true">{a.svg()}</svg>'

def reeds(a,x,y,n,h,s=1):
    d='';b=''
    for i in range(n):
        q=x+i*9*s+j(4); t=h*R.uniform(.6,1.1); l=R.uniform(-14,18)*s
        d+=f'M{f(q)} {y}Q{f(q+l*.2)} {f(y-t*.6)} {f(q+l)} {f(y-t)}'
        if i%3==0: b+=f'M{f(q+l-1)} {f(y-t+2)}l{f(-l*.12)} {f(18*s)}'
    a.line(d,2.6*s,INK); a.line(b,6*s,G2)
def culvert(w,h,ax,aw,spring,rise,water):
    """Looking out from inside. ax,aw: opening; spring: y where the curve starts; rise: height of the curve; water: y of water in the mouth."""
    a=A(); x2=ax+aw; cx=ax+aw/2
    op=f'M{ax} {water}V{spring}A{aw/2} {rise} 0 0 1 {x2} {spring}V{water}z'
    # daylight: hills, bank, reeds
    a.raw(f'<clipPath id="m{w}"><path d="{op}"/></clipPath><g clip-path="url(#m{w})">')
    a.fill(fr(ax,0,aw,h),MIST)
    hb=water-60
    a.fill(f'M{ax} {hb-20}Q{ax+aw*.22} {hb-86} {ax+aw*.46} {hb-34}T{x2} {hb-70}V{water}H{ax}z',G5)
    a.fill(f'M{ax} {hb+14}Q{ax+aw*.3} {hb-28} {ax+aw*.55} {hb+8}T{x2} {hb-14}V{water}H{ax}z',G4)
    a.line(f'M{ax} {hb+14}Q{ax+aw*.3} {hb-28} {ax+aw*.55} {hb+8}T{x2} {hb-14}',2)
    # the brook winding away through the meadow
    u=aw/860; hy=hb+2
    rv=[(cx-250*u,water),(cx-60*u,water-20),(cx+150*u,water-22),(cx+60*u,water-36),(cx-10*u,water-46),(cx+30*u,hy+4)]
    lf=f'M{f(cx-300*u)} {water}C{f(cx-160*u)} {water-24} {f(cx+90*u)} {water-18} {f(cx+70*u)} {water-32}S{f(cx-70*u)} {water-44} {f(cx+22*u)} {hy+3}'
    rt=f'C{f(cx-10*u)} {water-46} {f(cx+190*u)} {water-46} {f(cx+190*u)} {water-28}S{f(cx+230*u)} {water-10} {f(cx+280*u)} {water}'
    a.fill(lf+f''+rt+'z',WHITE); a.line(lf+f'M{f(cx+22*u)} {hy+3}'+rt,2)
    s=1 if w>900 else .8
    a.raw(f'<use href="#wa" transform="translate({f(cx+235*u if w>900 else cx+96)} {hb+30}) scale({.62 if w>900 else .5})"/>')
    reeds(a,ax+14,water+2,int(aw*.018)+3,92*s,s); reeds(a,x2-aw*.018*9*s-40,water+2,int(aw*.018)+3,78*s,s)
    a.raw('</g>')
    # brick courses in the dark
    d='';row=0
    for y in range(8,int(water),24):
        off=(row%2)*27; row+=1
        for x in range(-30,w+30,54):
            X=x+off
            # skip inside the opening and ring
            def inside(px,py):
                if py>=spring: return ax-58<px<x2+58
                return ((px-cx)/(aw/2+58))**2+((py-spring)/(rise+58))**2<1
            if inside(X,y) or inside(X+50,y) or inside(X+25,y+14): continue
            if R.random()<.8: d+=f'M{X} {y}h{R.randint(34,50)}'
            if R.random()<.35: d+=f'M{X} {y}v22'
    a.line(d,1.6,G2)
    # two rings of voussoirs
    vs=''
    for ring,(o1,o2) in enumerate(((3,24),(27,48))):
        n=int((aw+rise)/18)
        for i in range(n):
            t0=math.pi+math.pi*i/n+.006; t1=math.pi+math.pi*(i+1)/n-.012
            p=lambda t,o:f'{f(cx+(aw/2+o)*math.cos(t))} {f(spring+(rise+o)*math.sin(t))}'
            c=[G3,G4,G3,G2][R.randint(0,3)]
            a.fill('M'+p(t0,o1)+'L'+p(t0,o2)+'L'+p(t1,o2)+'L'+p(t1,o1)+'z',c)
        for y in range(int(spring)+2,int(water)-6,22):
            for sx,sg in((ax,-1),(x2,1)):
                X=sx+sg*o1; a.fill(f'M{X} {y}h{sg*21}v19h{-sg*21}z',R.choice([G3,G4,G3,G2]))
    # water coming towards us through the dark
    a.fill(f'M{ax+2} {water}H{x2-2}L{min(w+260,x2+(h-water)*1.3):.0f} {h}H{max(-260,ax-(h-water)*1.3):.0f}z',G5)
    fl=''
    y=water+7; k=0
    while y<h:
        t=(y-water)/(h-water); hw=aw/2+t*(h-water)*1.3-14
        x=cx-hw+R.random()*40
        while x<cx+hw-30:
            q=R.uniform(26,90)*(.6+t); q=min(q,cx+hw-x); fl+=f'M{f(x)} {f(y)}q{f(q/4)} {f(-3-4*t)} {f(q/2)} 0t{f(q/2)} 0'; x+=q+R.uniform(20,90)
        y+=9+13*t; k+=1
    a.raw(f'<path class="l" stroke="{G2}" stroke-width="2.200" d="{fl}"/>')
    return a.svg()

def guess():
    d='M'+'L'.join(f'{x} {f(brook(x)+44)}' for x in range(-20,W+41,40))
    return f'<path class="l" stroke="{G3}" stroke-width="3" stroke-dasharray="16 14" d="{d}"/>'
