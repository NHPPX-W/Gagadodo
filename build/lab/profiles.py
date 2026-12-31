"""Reference silhouettes for the two props. Coordinates are model units, y up."""
from pathlib import Path
from math import pi,sin,cos
import json

# Rows are (radius, height) in front and right projections.
DOME=[(.0,.106),(.818,.106),(.838,.112),(.848,.130),(.85,.153)]
DOME += [(.85*cos(i*pi/48),.153+.631*sin(i*pi/48)) for i in range(1,25)]
# The second object is a rounded novelty light. It has no interior.
TOY=[(0,.06),(.26,.06),(.34,.086),(.415,.16),(.47,.26),(.5,.4),(.506,.55),(.506,1.21)]
TOY += [(.506*cos(i*pi/44),1.21+.56*sin(i*pi/44)) for i in range(1,23)]
WING=[(.43,.32),(.705,.24),(.725,.40),(.46,.74)]

def path(p):
    return ' '.join('%g,%g'%(x,-y) for x,y in p)

def sheet(n,profile):
    shape=path(profile+[(-x,y)for x,y in profile[::-1]])
    body='#f8fafc' if n==16 else '#273047'
    base=f'<polygon points="{shape}" fill="{body}"/>'
    views=[]
    for i in range(3):
        if n==16:
            if i==2:
                v='<circle r=".85" fill="#f8fafc"/><ellipse rx=".36" ry=".22" fill="#192333"/>'
            else:
                v=base+'<rect x="-.811" y="-.11" width="1.622" height=".11" rx=".05" fill="#343c50"/><ellipse cy="-.76" rx="'+('.36' if i==0 else '.22')+'" ry=".04" fill="#192333"/>'
                v+='<circle cy="-.32" r=".033" fill="#fc5535"/>' if i==0 else '<rect x="-.09" y="-.24" width=".18" height=".067" rx=".03" fill="#222c3c"/>'
        else:
            wings=''.join(f'<polygon points="{path([(x*s,y)for x,y in WING])}" fill="#293242"/><path d="M {s*.688} -.242 l {s*.019} -.175" stroke="#ffb736" stroke-width=".06"/>' for s in (-1,1))
            if i==0:
                v=base+wings+'<ellipse cy="-.64" rx=".415" ry=".56" fill="#fcfbf6"/><circle cy="-.74" r=".132" fill="#e42d35"/>'
            elif i==1: v=base+'<rect x="-.58" y="-.84" width=".18" height=".20" rx=".05" fill="#e42d35"/><ellipse cy="-.48" rx=".068" ry=".23" fill="#3f5363"/>'
            else: v='<rect x="-.72" y="-.06" width="1.44" height=".12" fill="#ffb736"/><circle r=".506" fill="#273047"/><rect x="-.117" y=".47" width=".234" height=".119" rx=".04" fill="#e42d35"/>'
            if i!=2:v+='<rect x="-.32" y="-.09" width=".64" height=".09" rx=".035" fill="#f8a723"/>'
        y=(300 if n==16 else 365) if i!=2 else 215
        views.append(f'<g transform="translate({200+i*400} {y}) scale(160)" stroke-width=".007" stroke="#556780">{v}</g>')
        views.append(f'<text x="{200+i*400}" y="409" font-family="sans-serif" font-size="17" text-anchor="middle" fill="#3f4b6a">{["FRONT","RIGHT","TOP"][i]}</text>')
    caption='Smart Massager    /    Ø 170 × 80 mm' if n==16 else 'Penguin Toy    /    visual proportions'
    (Path(__file__).parent/f'guide-{n:04d}.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="445" viewBox="0 0 1200 445"><rect width="1200" height="445" fill="#e8eff5"/><text x="28" y="36" font-family="sans-serif" font-size="18" fill="#3f4b6a">#00'+str(n)+'    '+caption+'</text>'+''.join(views)+'</svg>')

if __name__=='__main__':
    sheet(16,DOME)
    sheet(17,TOY)

# Studies based on EP59 at 16.67s, 58.33s and 66.67s and EP60 at 58.33s.
# No complete rear photo is available, so thickness and hinge motion are estimates.
CENTER=.54
RX=.434
RZ=.301
HINGE=1.026
HEIGHT=1.90
WIDTH=.99
DEPTH=.334

def rim(rx,rz):
    def signpow(v):return (-1 if v<0 else 1)*abs(v)**.54
    return [(rx*signpow(cos(a*pi/40))*(1+.059*sin(a*pi/40)),rz*signpow(sin(a*pi/40))) for a in range(80)]
def later(n):
    common='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="460" viewBox="0 0 1200 460"><rect width="1200" height="460" fill="#e8eff5"/><text x="28" y="36" font-family="sans-serif" font-size="18" fill="#3f4b6a">'
    common+=('0018    /    EP 59    Detective Glasses' if n==18 else '0019    /    EP 60    Smart Translator')+'    /    Study from video frames</text>'
    for i in range(3):
        common+=f'<g transform="translate({200+400*i},225) scale(154)" stroke="#293444" stroke-width=".012" fill="#293444">'
        if n==18:
            if i==0:
                for s in (-1,1):common+=f'<polygon points="{path(rim(RX,RZ))}" transform="translate({s*CENTER},0)" fill="#e0eff6" stroke="#1b202b" stroke-width=".091"/>'
                common+='<rect x="-.13" y="-.14" width=".26" height=".098" rx=".03"/><circle cx=".95" cy="-.269" r=".156" fill="#b6bccc"/><circle cx=".95" cy="-.269" r=".113" fill="#171a25"/>'
            elif i==1:
                common+='<rect x="-.514" y="-.42" width=".105" height=".84" rx=".046"/><rect x="-.46" y="-.27" width="1.45" height=".127" rx=".04"/><rect x="-.645" y="-.377" width=".15" height=".327" rx=".02" fill="#afb9c9"/>'
            else:
                common+='<rect x="-1.06" y=".571" width="2.12" height=".099" rx=".035"/>'
                for s in (-1,1):common+=f'<rect x="{s*HINGE-.04}" y="-.77" width=".08" height="1.42" rx=".034"/>'
        elif i==0:
            common+=f'<rect x="{-WIDTH/2}" y="{-HEIGHT/2}" width="{WIDTH}" height="{HEIGHT}" rx=".18" fill="#c9cbda"/><rect x="-.413" y="-.875" width=".826" height="1.75" rx=".146"/><rect x="-.335" y="-.712" width=".67" height=".601" rx=".04" fill="#11132b"/><path d="M-.25,-.4 h.1 l.055,-.11 l.045,.29 l.037,-.44 l.066,.35 l.06,-.135 l.04,.045 h.11" fill="none" stroke="#4fd5f8" stroke-width=".03"/><circle cy=".349" r=".22"/><circle cy=".349" r=".09" fill="#e63f38"/>'
        elif i==1:common+=f'<rect x="{-.5*DEPTH}" y="-.95" width="{DEPTH}" height="{HEIGHT}" rx=".085" fill="#c1c9df"/><rect x="-.061" y="-.61" width=".111" height=".23" rx=".022" fill="#d73841"/>'
        else:common+='<rect x="-.495" y="-.167" width=".99" height=".334" rx=".084" fill="#a9b6cd"/><circle cx="-.234" r=".083"/><circle cx=".234" r=".083"/>'
        common+=f'</g><text x="{200+i*400}" y="419" font-family="sans-serif" font-size="17" text-anchor="middle" fill="#3f4b6a">{["FRONT","RIGHT","TOP"][i]}</text>'
    (Path(__file__).parent/f'guide-{n:04d}.svg').write_text(common+'</svg>')

if __name__=='__main__':
    later(18)
    later(19)
