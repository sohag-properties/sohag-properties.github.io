import json, glob, math, sys

def decode_fills():
    fills=[]; seen=set()
    for f in sorted(glob.glob('/home/sandbox/work/repo/citymap/c/*.json')):
        dd=json.load(open(f))
        for r in dd.get('f',[]):
            x=0;y=0;pts=[]
            for i in range(1,len(r)-1,2):
                x+=r[i]; y+=r[i+1]
                pts.append((x/10.0,y/10.0))
            if len(pts)<3: continue
            # dedup
            key=(len(pts),round(pts[0][0],1),round(pts[0][1],1),round(sum(p[0] for p in pts),1))
            if key in seen: continue
            seen.add(key)
            fills.append(pts)
    return fills

def area(pts):
    a=0.0
    n=len(pts)
    for i in range(n):
        x1,y1=pts[i]; x2,y2=pts[(i+1)%n]
        a+=x1*y2-x2*y1
    return abs(a)/2.0

def bbox(pts):
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    return min(xs),min(ys),max(xs),max(ys)

def pip(pt, pts):
    x,y=pt; inside=False; n=len(pts)
    j=n-1
    for i in range(n):
        xi,yi=pts[i]; xj,yj=pts[j]
        if ((yi>y)!=(yj>y)) and (x < (xj-xi)*(y-yi)/(yj-yi)+xi):
            inside=not inside
        j=i
    return inside

def load_plots():
    d=json.load(open('/home/sandbox/work/pmap.json'))
    out=[]
    for sec in d['t']:
        for sub in sec.get('s',[]):
            for item in sub.get('l',[]):
                pl=item.get('p')
                if isinstance(pl,list) and pl and isinstance(pl[0],list) and len(pl[0])>=6:
                    for r in pl:
                        if len(r)>=6 and isinstance(r[0],int):
                            out.append(dict(sec=sec['n'],sub=sub['n'],area_name=item['n'],
                                            num=r[0],lat=r[1],lon=r[2],sqm=r[3],x=r[4],y=r[5],
                                            spec=(r[6] if len(r)>6 and isinstance(r[6],str) else '')))
    return out,d
