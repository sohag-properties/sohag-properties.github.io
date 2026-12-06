import json, math, collections

DIRS = {'ب':(0,1), 'ق':(0,-1), 'ش':(1,0), 'غ':(-1,0)}

def seg_int(p1,p2,p3,p4):
    x1,y1=p1; x2,y2=p2; x3,y3=p3; x4,y4=p4
    d=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3)
    if d==0: return None
    t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d
    u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d
    if -1e-9<=t<=1+1e-9 and -1e-9<=u<=1+1e-9: return t
    return None

def area2(pts):
    a=0.0; n=len(pts)
    for i in range(n):
        x1,y1=pts[i]; x2,y2=pts[(i+1)%n]
        a+=x1*y2-x2*y1
    return a/2.0

def centroid(pts):
    A=area2(pts); n=len(pts); cx=cy=0.0
    if abs(A)<1e-9:
        return sum(p[0] for p in pts)/n, sum(p[1] for p in pts)/n
    for i in range(n):
        x1,y1=pts[i]; x2,y2=pts[(i+1)%n]
        cr=x1*y2-x2*y1
        cx+=(x1+x2)*cr; cy+=(y1+y2)*cr
    return cx/(6*A), cy/(6*A)

def edges_of(pts):
    """returns list of dict(mid, n(outward unit), len, dir)"""
    cx,cy=centroid(pts); n=len(pts); out=[]
    A=area2(pts)
    for i in range(n):
        x1,y1=pts[i]; x2,y2=pts[(i+1)%n]
        dx,dy=x2-x1,y2-y1
        L=math.hypot(dx,dy)
        if L<0.3: continue
        # candidate normal
        nx,ny=-dy/L, dx/L
        mx,my=(x1+x2)/2,(y1+y2)/2
        if (mx-cx)*nx+(my-cy)*ny < 0: nx,ny=-nx,-ny
        # cardinal dir by dominant component
        d='ب' if ny>abs(nx) else ('ق' if -ny>abs(nx) else ('ش' if nx>0 else 'غ'))
        out.append(dict(mid=(mx,my), n=(nx,ny), len=L, dir=d, ang=math.degrees(math.atan2(ny,nx))))
    return out

class Index:
    def __init__(self, polys, cs=100.0):
        self.polys=polys; self.cs=cs; self.G=collections.defaultdict(list)
        for i,p in enumerate(polys):
            x0,y0,x1,y1=p['bb']
            for ix in range(int(x0//cs), int(x1//cs)+1):
                for iy in range(int(y0//cs), int(y1//cs)+1):
                    self.G[(ix,iy)].append(i)
    def ray(self, p, d, L=60.0, exclude=None):
        px,py=p; dx,dy=d
        ex,ey=px+dx*L, py+dy*L; cs=self.cs
        cands=set()
        for ix in range(int(min(px,ex)//cs)-1, int(max(px,ex)//cs)+2):
            for iy in range(int(min(py,ey)//cs)-1, int(max(py,ey)//cs)+2):
                cands.update(self.G.get((ix,iy),()))
        best=None
        for i in cands:
            if i==exclude: continue
            bb=self.polys[i]['bb']
            if bb[0]>max(px,ex) or bb[2]<min(px,ex) or bb[1]>max(py,ey) or bb[3]<min(py,ey): continue
            pts=self.polys[i]['pts']; n=len(pts)
            for k in range(n):
                t=seg_int((px,py),(ex,ey), pts[k], pts[(k+1)%n])
                if t is not None:
                    dist=t*L
                    if best is None or dist<best[0]: best=(dist,i)
        return best

def sides_of(pts):
    E=edges_of(pts)
    if not E: return []
    # merge consecutive collinear edges (same normal direction within 5 deg)
    merged=[]
    cur=None
    for e in E:
        if cur and abs(((e['ang']-cur['ang']+180)%360)-180) < 5.0:
            # extend
            cur['pts'].append(e['mid']); cur['len']+=e['len']
            cur['ang']=(cur['ang']*0.5+e['ang']*0.5)
        else:
            if cur: merged.append(cur)
            cur=dict(ang=e['ang'], n=e['n'], len=e['len'], pts=[e['mid']], dir=e['dir'])
    if cur: merged.append(cur)
    # recompute representative midpoint as mean of chain pts (approx) and re-derive dir
    out=[]
    for m in merged:
        nx,ny=m['n']
        d='ب' if ny>abs(nx) else ('ق' if -ny>abs(nx) else ('ش' if nx>0 else 'غ'))
        mx=sum(p[0] for p in m['pts'])/len(m['pts']); my=sum(p[1] for p in m['pts'])/len(m['pts'])
        # endpoints: use first and last chain mid as approx extent
        out.append(dict(mid=(mx,my), n=(nx,ny), len=m['len'], dir=d, ang=m['ang'], chain=m['pts']))
    return out
