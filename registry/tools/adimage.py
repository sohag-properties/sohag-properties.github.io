import json,sys
sys.path.insert(0,'/tmp')
sys.path.insert(0,'/tmp/reg/registry/tools'); import rend
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon,Rectangle
import matplotlib.image as mpimg
import arabic_reshaper
from bidi.algorithm import get_display
def ar(s): return get_display(arabic_reshaper.reshape(s))
from matplotlib import font_manager as fm
FP=[f.fname for f in fm.fontManager.ttflist if f.name=='Noto Sans Arabic' ]
fm.fontManager.addfont(FP[0]); plt.rcParams['font.family']=['Noto Sans Arabic','DejaVu Sans']
ORANGE_I=(2,26,8,27,3);GREEN_I=(0,9,15,19,25)
def draw(ax,x0,y0,x1,y1,P,labels=True,fs=9,cell=True):
    faces,texts=rend.load_window(x0,y0,x1,y1)
    ax.set_facecolor(P['bg'])
    for idx,pts in faces:
        if idx in ORANGE_I: ax.add_patch(Polygon(pts,closed=True,fc=P['svc'],ec=P['svc'],lw=0.5))
    for idx,pts in faces:
        if idx in ORANGE_I: continue
        if idx in GREEN_I: ax.add_patch(Polygon(pts,closed=True,fc='none',ec=P['green'],lw=1.0))
        elif idx==18: ax.add_patch(Polygon(pts,closed=True,fc='none',ec=P['pale'],lw=0.5))
        else: ax.add_patch(Polygon(pts,closed=True,fc=P['cell'] if cell else 'none',ec=P['line'],lw=P['lw']))
    if labels:
        seen=[]
        for t,x,y in texts:
            if not t.isdigit() or any(t==a and abs(x-b)<4 and abs(y-c)<4 for a,b,c in seen): continue
            seen.append((t,x,y)); ax.text(x,y,t,ha='center',va='center',fontsize=fs,color=P['txt'])
    ax.set_xlim(x0,x1);ax.set_ylim(y0,y1);ax.set_aspect('equal');ax.set_xticks([]);ax.set_yticks([])
    for s in ax.spines.values(): s.set_color(P['frame']); s.set_linewidth(2)
logo=mpimg.imread('/tmp/sp/icon-192.png')
def frame(P,title,sub):
    fig=plt.figure(figsize=(10.8,13.5),dpi=100); fig.patch.set_facecolor(P['page'])
    ax=fig.add_axes([0.04,0.935,0.1,0.055]); ax.imshow(logo); ax.axis('off')
    fig.text(0.16,0.968,ar('سوهاج الجديدة'),fontsize=24,color=P['head'],fontweight='bold',va='center')
    fig.text(0.96,0.968,ar(title),fontsize=22,color=P['head'],ha='right',va='center',fontweight='bold')
    fig.text(0.96,0.94,ar(sub),fontsize=13,color=P['head2'],ha='right',va='center')
    fig.text(0.5,0.045,'sohag-properties.github.io',fontsize=17,color=P['head'],ha='center')
    fig.text(0.5,0.015,'01112303616',fontsize=20,color=P['head'],ha='center',fontweight='bold')
    fig.text(0.96,0.045,ar('حمّل التطبيق وتواصل'),fontsize=13,color=P['head2'],ha='right')
    return fig

pms=json.load(open('/tmp/pms_now.json'))['t']
def zone_plots(z): return [p for s in pms for ss in s.get('s',[]) for l in ss.get('l',[]) if l['n']==z for p in l['p']]
NAVY=dict(page='#10243d',bg='#1b3a5e',cell='#eaf2fb',line='#7da2c8',lw=1.0,txt='#10243d',svc='#f4b860',green='#7cc48a',pale='#2d527d',frame='#7da2c8',head='#ffffff',head2='#a9c4e0')
GREEN=dict(page='#f3f7ee',bg='#dfe9d3',cell='#ffffff',line='#7f8f70',lw=1.0,txt='#2c3a24',svc='#f6c06b',green='#4f9a52',pale='#c3d0b4',frame='#8b9a7c',head='#2c3a24',head2='#667a58')
def make(zone,num,P,cat,out,overview='corner'):
    pl=zone_plots(zone); pt=[p for p in pl if p[0]==num][0]; X,Y=pt[4],pt[5]
    xs=[p[4] for p in pl if p[4]];ys=[p[5] for p in pl if p[5]]
    bb=(min(xs)-25,min(ys)-25,max(xs)+25,max(ys)+25)
    f=frame(P,zone,cat)
    a=f.add_axes([0.04,0.09,0.92,0.82]); draw(a,X-120,Y-140,X+120,Y+140,P,fs=9)
    ai=f.add_axes([0.62,0.67,0.32,0.23]); draw(ai,*bb,dict(P,bg=P['page']),labels=False)
    ai.add_patch(Rectangle((X-120,Y-140),240,280,fc='none',ec='#ffd166' if P is NAVY else '#c0392b',lw=1.5))
    f.savefig(out,facecolor=f.get_facecolor());plt.close(f)

CATS={'premium':(NAVY,'أراضي متميز'),'middle':(GREEN,'أراضي متوسطة')}
def adimage(zone,plot,category,out):
    """One step: zone name as in plot data (e.g. 'مجاورة 8'), plot number, 'premium'|'middle' -> PNG 1080x1350."""
    P,cat=CATS[category]; make(zone,int(plot),P,cat,out)
if __name__=='__main__':
    z,p,c,o=sys.argv[1:5]; adimage(z,p,c,o); print('wrote',o)
