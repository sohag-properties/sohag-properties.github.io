import json, math, collections, sys
sys.path.insert(0,'/home/sandbox/work/s')
from eng2 import seg_int, edges_of
from geo import bbox
from block import poly_gap

OX,OY=673357.0,401175.0
def T(p): return (p[0]-OX,p[1]-OY)

def load_layers(path='dxf_subset.json'):
    S=json.load(open(path)); return S

def street_segs(S):
    out=[]
    for e in S['polys']:
        if e['layer']!='خطوط_شبكة_الطرق': continue
        pts=[T(q) for q in e['pts']]; n=len(pts); m=n if e['closed'] else n-1
        for i in range(m): out.append((pts[i],pts[(i+1)%n]))
    for e in S['lines']:
        if e['layer']!='خطوط_شبكة_الطرق': continue
        out.append((T(e['a']),T(e['b'])))
    return out

class StreetIndex:
    def __init__(self, segs, cs=50.0):
        self.segs=segs; self.cs=cs; self.G=collections.defaultdict(list)
        for i,(a,b,*_r) in enumerate(segs):
            x0,x1=sorted((a[0],b[0])); y0,y1=sorted((a[1],b[1]))
            for ix in range(int(x0//cs),int(x1//cs)+1):
                for iy in range(int(y0//cs),int(y1//cs)+1): self.G[(ix,iy)].append(i)
    def crosses(self, p, q):
        """does the segment p->q cross any street line?"""
        px,py=p; qx,qy=q
        for ix in range(int(min(px,qx)//self.cs)-1,int(max(px,qx)//self.cs)+2):
            for iy in range(int(min(py,qy)//self.cs)-1,int(max(py,qy)//self.cs)+2):
                for i in self.G.get((ix,iy),()):
                    a,b=self.segs[i][0],self.segs[i][1]
                    if seg_int(p,q,a,b) is not None: return True
        return False

def blocks(polys, sidx, maxgap=25.0):
    n=len(polys); par=list(range(n))
    def find(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    BB=[p['bb'] for p in polys]
    for i in range(n):
        for j in range(i+1,n):
            if BB[i][0]>BB[j][2]+maxgap or BB[j][0]>BB[i][2]+maxgap or BB[i][1]>BB[j][3]+maxgap or BB[j][1]>BB[i][3]+maxgap: continue
            # nearest points of the two polygons
            a=min(polys[i]['pts'], key=lambda v: min(math.dist(v,w) for w in polys[j]['pts']))
            b=min(polys[j]['pts'], key=lambda v: min(math.dist(v,w) for w in polys[i]['pts']))
            if math.dist(a,b)>maxgap: continue
            if sidx.crosses(a,b): continue
            ra,rb=find(i),find(j)
            if ra!=rb: par[ra]=rb
    return [find(i) for i in range(n)]
