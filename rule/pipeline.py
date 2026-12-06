import sys, json, math, collections
sys.path.insert(0,'/home/sandbox/work/s')
from eng2 import edges_of, seg_int
from geo import bbox
from blocks2 import load_layers, street_segs, StreetIndex, blocks, T

def sides_of(pts):
    E=edges_of(pts); out={}
    for e in E:
        s=out.setdefault(e['dir'],dict(len=0.0,samples=[],normals=[]))
        s['len']+=e['len']; s['samples'].append(e['mid']); s['normals'].append(e['n'])
    for dd,s in out.items():
        nx=sum(x[0] for x in s['normals']); ny=sum(x[1] for x in s['normals']); L=math.hypot(nx,ny) or 1
        s['n']=(nx/L,ny/L)
    return out

def pt_seg(p,a,b):
    px,py=p; ax,ay=a; bx,by=b; dx,dy=bx-ax,by-ay; L2=dx*dx+dy*dy
    if L2==0: return math.hypot(px-ax,py-ay)
    t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/L2)); return math.hypot(px-(ax+dx*t),py-(ay+dy*t))

class KerbIndex:
    def __init__(self,segs,cs=50.0):
        self.segs=segs; self.cs=cs; self.G=collections.defaultdict(list)
        for i,(a,b) in enumerate(segs):
            x0,x1=sorted((a[0],b[0])); y0,y1=sorted((a[1],b[1]))
            for ix in range(int(x0//cs),int(x1//cs)+1):
                for iy in range(int(y0//cs),int(y1//cs)+1): self.G[(ix,iy)].append(i)
    def cast(self,p,d,L=40.0):
        px,py=p; ex,ey=px+d[0]*L,py+d[1]*L; hits=[]
        for ix in range(int(min(px,ex)//self.cs)-1,int(max(px,ex)//self.cs)+2):
            for iy in range(int(min(py,ey)//self.cs)-1,int(max(py,ey)//self.cs)+2):
                for i in self.G.get((ix,iy),()):
                    a,b=self.segs[i]
                    t=seg_int((px,py),(ex,ey),a,b)
                    if t is not None: hits.append(t*L)
        return sorted(hits)

def street_width(kerb, p, d, curb_to_curb=True):
    h=kerb.cast((p[0]+d[0]*0.3, p[1]+d[1]*0.3), d)
    if len(h)>=2: return h[1]-h[0]
    if h: return h[0]
    return None
