import sys, json, math, collections, pickle
sys.path.insert(0,'/home/sandbox/work/s')
from final_clf import SI, KI, BI, ST, BD, seg_dist
from pipeline import sides_of, T
from eng2 import seg_int
P,G,COMP=pickle.load(open('/home/sandbox/work/global.pkl','rb'))
_g=json.load(open('/home/sandbox/work/dxf_green.json'))
GREEN=[]; GB=[]; GI=collections.defaultdict(list)
for e in _g['polys']:
    pts=[T(q) for q in e['pts']]; n=len(pts)
    if n<3: continue
    idx=len(GREEN); GREEN.append(e['layer'])
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    for ix in range(int(min(xs)//50),int(max(xs)//50)+1):
        for iy in range(int(min(ys)//50),int(max(ys)//50)+1): GI[(ix,iy)].append((idx,pts))
def first_kind(p,d,maxd=45.0,skip=None):
    px,py=p; ex,ey=px+d[0]*maxd,py+d[1]*maxd; best=None
    for ix in range(int(min(px,ex)//50)-1,int(max(px,ex)//50)+2):
        for iy in range(int(min(py,ey)//50)-1,int(max(py,ey)//50)+2):
            for kind,src in (('plot',G.get((ix,iy),())),('green',[q[1] for q in GI.get((ix,iy),())])):
                for it in src:
                    if kind=='plot':
                        if it==skip: continue
                        pts=P[it]['pts']
                    else: pts=it
                    n=len(pts)
                    for k in range(n):
                        t=seg_int((px,py),(ex,ey),pts[k],pts[(k+1)%n])
                        if t is not None:
                            dd=t*maxd
                            if best is None or dd<best[0]: best=(dd,kind,it)
    return best
