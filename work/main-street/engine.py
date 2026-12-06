import json, math, collections

DIRS = {'ب':(0,1), 'ق':(0,-1), 'ش':(1,0), 'غ':(-1,0)}   # CAD metres: +y north(بحري), +x east(شرقي)

def seg_int(p1,p2,p3,p4):
    # returns t along p1->p2 if segments intersect
    x1,y1=p1; x2,y2=p2; x3,y3=p3; x4,y4=p4
    d=(x2-x1)*(y4-y3)-(y2-y1)*(x4-x3)
    if d==0: return None
    t=((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d
    u=((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d
    if -1e-9<=t<=1+1e-9 and -1e-9<=u<=1+1e-9: return t
    return None

class Index:
    def __init__(self, polys, cs=100.0):
        self.polys=polys   # list of dict(pts=[(x,y)], bb, zone, pid)
        self.cs=cs
        self.G=collections.defaultdict(list)
        for i,p in enumerate(polys):
            x0,y0,x1,y1=p['bb']
            for ix in range(int(x0//cs), int(x1//cs)+1):
                for iy in range(int(y0//cs), int(y1//cs)+1):
                    self.G[(ix,iy)].append(i)
    def ray(self, p, d, L=60.0, exclude=None, start=0.0):
        """cast from p along unit d; return (dist_to_first_boundary_crossing_from_start, poly_index, cross_point)"""
        px,py=p; dx,dy=d
        ex,ey=px+dx*L, py+dy*L
        cs=self.cs
        cands=set()
        for ix in range(int(min(px,ex)//cs)-1, int(max(px,ex)//cs)+2):
            for iy in range(int(min(py,ey)//cs)-1, int(max(py,ey)//cs)+2):
                cands.update(self.G.get((ix,iy),()))
        best=None
        for i in cands:
            if i==exclude: continue
            pl=self.polys[i]; bb=pl['bb']
            if bb[0]>max(px,ex) or bb[2]<min(px,ex) or bb[1]>max(py,ey) or bb[3]<min(py,ey): continue
            pts=pl['pts']; n=len(pts)
            for k in range(n):
                t=seg_int((px,py),(ex,ey), pts[k], pts[(k+1)%n])
                if t is not None and t*L>start:
                    dist=t*L
                    if best is None or dist<best[0]: best=(dist,i)
        return best
