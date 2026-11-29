import json,sys
sys.path.insert(0,'/tmp')
import rend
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
pms=json.load(open('/tmp/pms_now.json'))['t']
pl=[p for s in pms for ss in s.get('s',[]) for l in ss.get('l',[]) if l['n']=='مجاورة 8' for p in l['p']]
pt=[p for p in pl if p[0]==15][0]; X,Y=pt[4],pt[5]
xs=[p[4] for p in pl if p[4]];ys=[p[5] for p in pl if p[5]]
bb=(min(xs)-25,min(ys)-25,max(xs)+25,max(ys)+25)
print(bb)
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
A=dict(page='#fbf4e4',bg='#f2e3bd',cell='#fffaf0',line='#6f7886',lw=1.2,txt='#222a35',svc='#f2a94e',green='#5e9a45',pale='#d6c79c',frame='#b99d5a',head='#3a2f16',head2='#7a6a3e')
B=dict(page='#10243d',bg='#1b3a5e',cell='#eaf2fb',line='#7da2c8',lw=1.0,txt='#10243d',svc='#f4b860',green='#7cc48a',pale='#2d527d',frame='#7da2c8',head='#ffffff',head2='#a9c4e0')
C=dict(page='#f3f7ee',bg='#dfe9d3',cell='#ffffff',line='#8b9a7c',lw=1.0,txt='#2c3a24',svc='#f6c06b',green='#4f9a52',pale='#c3d0b4',frame='#8b9a7c',head='#2c3a24',head2='#667a58')
T,S='مجاورة 8 | قطعة 15','القطعة في مركز الصورة، غير معلّمة'
# Look 1: two parts, overview + close
f=frame(A,T,'نظرة عامة على المجاورة + لقطة قريبة (القطعة غير معلّمة)')
a1=f.add_axes([0.04,0.50,0.92,0.41]); draw(a1,*bb,A,labels=False)
a1.text(0.015,0.97,ar('المجاورة كاملة'),transform=a1.transAxes,fontsize=13,va='top',color=A['head'],bbox=dict(fc='white',ec='none',alpha=.8))
a1.add_patch(Rectangle((X-70,Y-48),140,96,fc='none',ec='#c0392b',lw=1.5,ls='--'))
a2=f.add_axes([0.04,0.09,0.92,0.39],adjustable='datalim'); draw(a2,X-70,Y-48,X+70,Y+48,A,fs=11)
a2.text(0.015,0.97,ar('لقطة قريبة'),transform=a2.transAxes,fontsize=13,va='top',color=A['head'],bbox=dict(fc='white',ec='none',alpha=.8))
f.savefig('/tmp/look1.png',facecolor=f.get_facecolor());plt.close(f)
# Look 2: blue, wide single view with inset overview
f=frame(B,T,'منظور واسع حول الموقع + خريطة صغيرة للمجاورة')
a=f.add_axes([0.04,0.09,0.92,0.82]); draw(a,X-85,Y-100,X+85,Y+100,B,fs=11)
ai=f.add_axes([0.62,0.67,0.32,0.23]); draw(ai,*bb,dict(B,bg='#0b1a2c'),labels=False); ai.add_patch(Rectangle((X-85,Y-100),170,200,fc='none',ec='#ffd166',lw=1.5))
f.savefig('/tmp/look2.png',facecolor=f.get_facecolor());plt.close(f)
# Look 3: green, three stacked: overview, medium, close
f=frame(C,T,'ثلاث مستويات: المجاورة، الحي، القطعة')
a=f.add_axes([0.04,0.66,0.92,0.25]); draw(a,*bb,C,labels=False); a.add_patch(Rectangle((X-90,Y-70),180,140,fc='none',ec='#c0392b',lw=1.4,ls='--'))
a=f.add_axes([0.04,0.37,0.45,0.27]); draw(a,X-90,Y-70,X+90,Y+70,C,fs=7); a.add_patch(Rectangle((X-35,Y-27),70,54,fc='none',ec='#c0392b',lw=1.4,ls='--'))
a=f.add_axes([0.51,0.37,0.45,0.27]); draw(a,X-35,Y-27,X+35,Y+27,C,fs=12)
a=f.add_axes([0.04,0.09,0.92,0.26]); draw(a,X-130,Y-45,X+130,Y+45,C,fs=8)
f.savefig('/tmp/look3.png',facecolor=f.get_facecolor());plt.close(f)
