import sys, json, math, collections, pickle
sys.path.insert(0,'/home/sandbox/work/s')
from final_clf import SI, KI, BI, ST, BD, seg_dist
from pipeline import sides_of
from eng2 import seg_int
P,G,COMP=pickle.load(open('/home/sandbox/work/global.pkl','rb'))
WIDTH_MIN=18.0

def first_along(p,d,maxd=70.0,skip=None):
    px,py=p; ex,ey=px+d[0]*maxd,py+d[1]*maxd; best=None
    for ix in range(int(min(px,ex)//50)-1,int(max(px,ex)//50)+2):
        for iy in range(int(min(py,ey)//50)-1,int(max(py,ey)//50)+2):
            for i in G.get((ix,iy),()):
                if i==skip: continue
                pts=P[i]['pts']; n=len(pts)
                for k in range(n):
                    t=seg_int((px,py),(ex,ey),pts[k],pts[(k+1)%n])
                    if t is not None:
                        dd=t*maxd
                        if best is None or dd<best[0]: best=(dd,i)
    return best

def side(i,s,wmin=WIDTH_MIN):
    m=s['samples'][len(s['samples'])//2]; nx,ny=s['n']
    base=(m[0]+nx*0.6, m[1]+ny*0.6)
    h=SI.cast(base,(nx,ny),40.0); ds=h[0][0] if h else None; j=h[0][1] if h else None
    np_=first_along(base,(nx,ny),70.0,skip=i); dp=np_[0] if np_ else None
    r=dict(slen=round(s['len'],1),faces='open',main=False,across=None,why='',corridor=None)
    if ds is not None and (dp is None or ds<dp):
        r['faces']='street'; a,b,L=ST[j]; hit=(base[0]+nx*ds, base[1]+ny*ds)
        r['bnd']=any(seg_dist(hit,BD[k][0],BD[k][1])<4.0 for k in BI.near(hit,5.0))
        r['corridor']=round(dp,1) if dp is not None else None
        if dp is not None: r['across']=P[np_[1]]['num']
        wide = (dp is not None and dp>=wmin)
        if wide and dp is not None and COMP[np_[1]]!=COMP[i]: r['main']=True; r['why']='wide+block'
        elif wide: r['why']='wide'
        if r['bnd']: r['main']=True; r['why']='bnd'
    elif dp is not None:
        r['faces']='plot'; r['across']=P[np_[1]]['num']; r['corridor']=round(dp,1)
    return r
