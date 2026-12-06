import json, math, collections, statistics
import sys; sys.path.insert(0,'/home/sandbox/work/s')
from eng2 import seg_int, edges_of

def pt_seg(p, a, b):
    px,py=p; ax,ay=a; bx,by=b
    dx,dy=bx-ax,by-ay
    L2=dx*dx+dy*dy
    if L2==0: return math.hypot(px-ax,py-ay)
    t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/L2))
    return math.hypot(px-(ax+dx*t), py-(ay+dy*t))

def poly_gap(A,B):
    """approx min distance between two polygon boundaries"""
    best=1e9
    for P,Q in ((A,B),(B,A)):
        n=len(P); m=len(Q)
        for i in range(n):
            p=P[i]
            for j in range(m):
                d=pt_seg(p,Q[j],Q[(j+1)%m])
                if d<best: best=d
    return best

def blocks(polys_subset, thresh=12.0):
    """union-find over polygons whose gap < thresh"""
    n=len(polys_subset)
    par=list(range(n))
    def find(x):
        while par[x]!=x:
            par[x]=par[par[x]]; x=par[x]
        return x
    def uni(a,b):
        ra,rb=find(a),find(b)
        if ra!=rb: par[ra]=rb
    for i in range(n):
        bi=polys_subset[i]['bb']
        for j in range(i+1,n):
            bj=polys_subset[j]['bb']
            if bi[0]>bj[2]+thresh or bj[0]>bi[2]+thresh or bi[1]>bj[3]+thresh or bj[1]>bi[3]+thresh: continue
            g=poly_gap(polys_subset[i]['pts'], polys_subset[j]['pts'])
            if g<thresh: uni(i,j)
    return [find(i) for i in range(n)]
