import sys, json, math, collections
sys.path.insert(0,'/home/sandbox/work/s')
from clf import load_all, Idx, seg_dist
from blocks2 import blocks, StreetIndex
from pipeline import sides_of, pt_seg
from eng2 import seg_int
from geo import bbox

ST,BD=load_all(); SI=Idx(ST); BI=Idx(BD); SIDX=StreetIndex(ST)

def kerb_index():
    k=json.load(open('/home/sandbox/work/dxf_kerb.json')); segs=[]
    from pipeline import T
    for e in k['polys']:
        pts=[T(q) for q in e['pts']]; n=len(pts)
        for i in range(n-1): segs.append((pts[i],pts[i+1]))
    for e in k['lines']: segs.append((T(e['a']),T(e['b'])))
    return Idx(segs,cs=25.0)
KI=kerb_index()

def prep(plots,fills,area):
    fam=[p for p in plots if p['area_name']==area and p.get('poly') is not None]
    polys=[dict(pts=[(q[0],q[1]) for q in fills[p['poly']]], bb=bbox([(q[0],q[1]) for q in fills[p['poly']]]), num=p['num'], spec=p['spec'], sqm=p['sqm']) for p in fam]
    PG=collections.defaultdict(list)
    for i,q in enumerate(polys):
        b=q['bb']
        for ix in range(int(b[0]//50),int(b[2]//50)+1):
            for iy in range(int(b[1]//50),int(b[3]//50)+1): PG[(ix,iy)].append(i)
    comp=blocks([dict(pts=q['pts'],bb=q['bb']) for q in polys], SIDX, maxgap=25.0)
    return fam,polys,PG,comp

def near_plot(PG,polys,p,skip=None,maxr=90):
    return first_plot_along(PG,polys,p,(0.0,0.0),maxr,skip) if False else None

def first_plot_along(PG,polys,p,d,maxd=60.0,skip=None):
    px,py=p; ex,ey=px+d[0]*maxd,py+d[1]*maxd; best=None
    for ix in range(int(min(px,ex)//50)-1,int(max(px,ex)//50)+2):
        for iy in range(int(min(py,ey)//50)-1,int(max(py,ey)//50)+2):
            for i in PG.get((ix,iy),()):
                if i==skip: continue
                pts=polys[i]['pts']; n=len(pts)
                for k in range(n):
                    t=seg_int((px,py),(ex,ey),pts[k],pts[(k+1)%n])
                    if t is not None:
                        dd=t*maxd
                        if best is None or dd<best[0]: best=(dd,i)
    return best

def side(PG,polys,comp,i,s):
    m=s['samples'][len(s['samples'])//2]; nx,ny=s['n']
    base=(m[0]+nx*0.6, m[1]+ny*0.6)
    h=SI.cast(base,(nx,ny),40.0); ds=h[0][0] if h else None; j=h[0][1] if h else None
    np_=first_plot_along(PG,polys,base,(nx,ny),60.0,skip=i); dp=np_[0] if np_ else None
    r=dict(slen=round(s['len'],1),faces=None,main=False,width=None,across=None,why='')
    if ds is not None and (dp is None or ds<dp):
        r['faces']='street'
        a,b,L=ST[j]; hit=(base[0]+nx*ds, base[1]+ny*ds)
        r['bnd']=any(seg_dist(hit,BD[k][0],BD[k][1])<4.0 for k in BI.near(hit,5.0))
        r['corridor']=round(dp,1) if dp is not None else None
        far=(hit[0]+nx*3.0, hit[1]+ny*3.0)
        f=first_plot_along(PG,polys,far,(nx,ny),60.0,skip=i)
        if f:
            r['across']=polys[f[1]]['num']
            if comp[f[1]]!=comp[i]: r['main']=True; r['why']='block'
        w=KI.cast((hit[0]-nx*1.5, hit[1]-ny*1.5),(nx,ny),45.0)
        if len(w)>=2: r['width']=round(w[1][0]-w[0][0],1)
        if r['bnd'] and not r['main']: r['why']='bnd'
        if r['bnd']: r['main']=True
    elif dp is not None:
        r['faces']='plot'; r['across']=polys[np_[1]]['num']
        if comp[np_[1]]!=comp[i]: r['why']='gapdiffblock'
    else:
        r['faces']='open'
    return r
