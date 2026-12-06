import sys, json, math, collections, pickle
sys.path.insert(0,'/home/sandbox/work/s')
from v3 import P,G,COMP,first_kind,GREEN,GI
from final_clf import SI, BI, ST, BD, seg_dist
from pipeline import sides_of
from eng2 import seg_int
DIR={'ب':'بحرية','ق':'قبلية','ش':'شرقية','غ':'غربية'}
DM={'ب':'البحري','ق':'القبلي','ش':'الشرقي','غ':'الغربي'}
Mمر=20.0

def beyond(p,d,start,maxd=90.0,skip=None):
    px,py=p[0]+d[0]*start,p[1]+d[1]*start; ex,ey=px+d[0]*maxd,py+d[1]*maxd; best=None
    for ix in range(int(min(px,ex)//50)-1,int(max(px,ex)//50)+2):
        for iy in range(int(min(py,ey)//50)-1,int(max(py,ey)//50)+2):
            for it in G.get((ix,iy),()):
                if it==skip: continue
                pts=P[it]['pts']; n=len(pts)
                for k in range(n):
                    t=seg_int((px,py),(ex,ey),pts[k],pts[(k+1)%n])
                    if t is not None:
                        dd=start+t*maxd
                        if best is None or dd<best[0]: best=(dd,it)
    return best

def analyse(i):
    Sd=sides_of(P[i]['pts']); out={}
    for dd,s in Sd.items():
        m=s['samples'][len(s['samples'])//2]; nx,ny=s['n']
        base=(m[0]+nx*0.6,m[1]+ny*0.6)
        h=SI.cast(base,(nx,ny),40.0); ds=h[0][0] if h else None
        k=first_kind(base,(nx,ny),45.0,skip=i)
        r=dict(dir=dd,slen=round(s['len'],1),street_d=None if ds is None else round(ds,1),
               first=None if not k else k[1], first_d=None if not k else round(k[0],1),
               beyond=None,btype=None,corridor=None,bnd=False,main=False)
        if k and k[1]=='green':
            b=beyond(base,(nx,ny),k[0]+1.0,90.0,skip=i)
            if b:
                r['beyond']=round(b[0],1); r['btype']='plot'; r['corner_type']='ممر' if b[0]<=Mمر else 'صريحة'
                r['across']=P[b[1]]['num']; r['corridor']=round(b[0],1)
            else:
                r['corner_type']='صريحة'
        elif k and k[1]=='plot':
            r['across']=P[k[2]]['num']; r['corridor']=round(k[0],1); r['corner_type']=None
        elif k is None:
            r['corner_type']='صريحة'
        else:
            r['corner_type']=None
        if k and k[1]=='green' and ds is not None and ds<k[0]:
            r['first']='street'; r['first_d']=round(ds,1)
        if ds is not None and (k is None or k[0] is None or ds < k[0]):
            a,b2,L=ST[h[0][1]]; hit=(base[0]+nx*ds,base[1]+ny*ds)
            r['bnd']=any(seg_dist(hit,BD[q][0],BD[q][1])<4.0 for q in BI.near(hit,5.0))
        else:
            r['bnd']=False
        out[dd]=r
    return out
