import sys, json, math, collections
sys.path.insert(0,'/home/sandbox/work/s')
from pipeline import sides_of, KerbIndex, pt_seg, T
from eng2 import seg_int
from geo import bbox

def seg_dist(p,a,b): return pt_seg(p,a,b)

def load_all():
    S=json.load(open('/home/sandbox/work/dxf_subset.json'))
    st=[]; bd=[]
    for e in S['polys']:
        pts=[T(q) for q in e['pts']]; n=len(pts)
        m=n if e['closed'] else n-1
        L=sum(math.dist(pts[i],pts[i+1]) for i in range(n-1))
        for i in range(m):
            if e['layer']=='خطوط_شبكة_الطرق': st.append((pts[i],pts[(i+1)%n],L))
            elif e['layer']=='حدود_المجاورات': bd.append((pts[i],pts[(i+1)%n],L))
    for e in S['lines']:
        a,b=T(e['a']),T(e['b']); L=math.dist(a,b)
        if e['layer']=='خطوط_شبكة_الطرق': st.append((a,b,L))
        elif e['layer']=='حدود_المجاورات': bd.append((a,b,L))
    return st,bd

class Idx:
    def __init__(self,segs,cs=50.0):
        self.segs=segs; self.cs=cs; self.G=collections.defaultdict(list)
        for i,(a,b,*r) in enumerate(segs):
            x0,x1=sorted((a[0],b[0])); y0,y1=sorted((a[1],b[1]))
            for ix in range(int(x0//cs),int(x1//cs)+1):
                for iy in range(int(y0//cs),int(y1//cs)+1): self.G[(ix,iy)].append(i)
    def near(self,p,r=5.0):
        px,py=p; out=[]
        for ix in range(int((px-r)//self.cs),int((px+r)//self.cs)+1):
            for iy in range(int((py-r)//self.cs),int((py+r)//self.cs)+1):
                for i in self.G.get((ix,iy),()): out.append(i)
        return set(out)
    def cast(self,p,d,L=45.0):
        px,py=p; ex,ey=px+d[0]*L,py+d[1]*L; hits=[]
        for ix in range(int(min(px,ex)//self.cs)-1,int(max(px,ex)//self.cs)+2):
            for iy in range(int(min(py,ey)//self.cs)-1,int(max(py,ey)//self.cs)+2):
                for i in self.G.get((ix,iy),()):
                    a,b=self.segs[i][0],self.segs[i][1]
                    t=seg_int((px,py),(ex,ey),a,b)
                    if t is not None: hits.append((t*L,i))
        return sorted(hits)
