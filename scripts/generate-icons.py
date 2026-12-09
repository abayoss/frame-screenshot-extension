"""Generate local PNG toolbar assets without dependencies. SVG source: icons/icon.svg."""
import math, struct, zlib
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1] / 'icons'
def rounded_distance(x,y,cx,cy,hx,hy,r):
    qx, qy = abs(x-cx)-hx+r, abs(y-cy)-hy+r
    return math.hypot(max(qx,0),max(qy,0))+min(max(qx,qy),0)-r
def segment_distance(x,y,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]
    if dx*dx+dy*dy < 1e-12: return math.hypot(x-a[0],y-a[1])
    t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)))
    return math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)
# Sample rounded elbows to keep the mark crisp at every output size.
paths=[]
for rotation in range(4):
    points=[(6,10),(6,7)]
    points += [(7-math.cos(i*math.pi/32),7-math.sin(i*math.pi/32)) for i in range(17)]
    points += [(10,6)]
    for _ in range(rotation): points=[(24-y,x) for x,y in points]
    paths.extend(zip(points,points[1:]))
def pixel(x,y):
    d=rounded_distance(x,y,12,12,11,11,6)
    if d>0: return (0,0,0,0)
    t=(x+y)/48
    c=tuple(round(a+(b-a)*t) for a,b in zip((73,64,82),(36,33,44)))
    if d>-.7: c=tuple(round(a*.45+b*.55) for a,b in zip((185,162,219),c))
    if min(segment_distance(x,y,a,b) for a,b in paths)<.9: c=(245,239,255)
    if rounded_distance(x,y,12,12,2,2,1.2)<0: c=(201,173,239)
    return (*c,255)
def chunk(t,d):
    return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
for n in (16,32,48,128):
    rows=[]
    samples=4
    for y in range(n):
        row=bytearray()
        for x in range(n):
            values=[pixel((x+(sx+.5)/samples)*24/n,(y+(sy+.5)/samples)*24/n) for sy in range(samples) for sx in range(samples)]
            alpha=sum(v[3] for v in values)
            rgb=[round(sum(v[i]*v[3] for v in values)/alpha) if alpha else 0 for i in range(3)]
            row.extend((*rgb,round(alpha/len(values))))
        rows.append(b'\0'+row)
    png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',n,n,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b'')
    (ROOT / f'{n}.png').write_bytes(png)
