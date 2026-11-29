import json,glob,collections,sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
meta=json.load(open('/tmp/sp/citymap/meta.json')); pal=meta['pal']
def load_window(x0,y0,x1,y1):
    faces=[];texts=[]
    for p in glob.glob('/tmp/sp/citymap/c/*.json'):
        d=json.load(open(p))
        for r in d['f']:
            x=y=0;pts=[]
            for i in range(1,len(r),2):
                x+=r[i];y+=r[i+1];pts.append((x/10,y/10))
            xs=[a for a,b in pts];ys=[b for a,b in pts]
            if max(xs)>=x0 and min(xs)<=x1 and max(ys)>=y0 and min(ys)<=y1: faces.append((r[0],pts))
        for r in d['t']:
            if x0<=r[1]/10<=x1 and y0<=r[2]/10<=y1: texts.append((r[0].strip(),r[1]/10,r[2]/10))
    return faces,texts
if __name__=='__main__':
    pms=json.load(open('/tmp/pms_now.json'))['t']
    zone,num=sys.argv[1],int(sys.argv[2])
    pt=None
    for s in pms:
        for ss in s.get('s',[]):
            for l in ss.get('l',[]):
                if l['n']==zone:
                    for p in l['p']:
                        if p[0]==num: pt=p
    print('plot',pt)
    X,Y=pt[4],pt[5]
    faces,texts=load_window(X-120,Y-90,X+120,Y+90)
    print(len(faces),len(texts),collections.Counter(i for i,_ in faces).most_common(12))
    json.dump({'X':X,'Y':Y},open('/tmp/_pt.json','w'))

def render(X,Y,out,hw=120,hh=90,W=1040,H=780):
    faces,texts=load_window(X-hw,Y-hh,X+hw,Y+hh)
    fig=plt.figure(figsize=(W/100,H/100),dpi=100); ax=fig.add_axes([0,0,1,1]); ax.set_facecolor('white'); fig.patch.set_facecolor('white')
    GREY='#8a95a3'; GREEN='#7fb069'; ORANGE='#f6c06b'
    order=sorted(faces,key=lambda f:{2:0,26:0,8:0}.get(f[0],1))
    for idx,pts in order:
        if idx in (2,26,8,27,3):
            ax.add_patch(Polygon(pts,closed=True,fc=ORANGE,ec=ORANGE,lw=0.6))
        elif idx in (0,9,15,19,25):
            ax.add_patch(Polygon(pts,closed=True,fc='none',ec=GREEN,lw=0.9))
        elif idx==18:
            ax.add_patch(Polygon(pts,closed=True,fc='none',ec='#c3cad3',lw=0.5))
        else:
            ax.add_patch(Polygon(pts,closed=True,fc='none',ec=GREY,lw=0.8))
    seen=[]
    for t,x,y in texts:
        if not t.isdigit(): continue
        if any(t==a and abs(x-b)<4 and abs(y-c)<4 for a,b,c in seen): continue
        seen.append((t,x,y))
        ax.text(x,y,t,ha='center',va='center',fontsize=9,color='#2b3440')
    ax.set_xlim(X-hw,X+hw);ax.set_ylim(Y-hh,Y+hh);ax.set_aspect('equal');ax.axis('off')
    fig.savefig(out,facecolor='white');plt.close(fig)
