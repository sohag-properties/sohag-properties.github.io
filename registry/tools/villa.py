import sys; sys.path.insert(0,'/tmp/reg/registry/tools')
import adimage as A
from adimage import *
import matplotlib.image as mpimg
villa=mpimg.imread('/downloads/villa_model.png')
pl=A.zone_plots('فيلات منطقة 127 فدان'); pt=[p for p in pl if p[0]==27][0]; X,Y=pt[4],pt[5]
xs=[p[4] for p in pl if p[4]];ys=[p[5] for p in pl if p[5]]
bb=(min(xs)-25,min(ys)-25,max(xs)+25,max(ys)+25); print(pt,bb)
PALS={
 'v1_sand':dict(page='#f6ece0',bg='#ead7bd',cell='#fffaf2',line='#9a6b45',lw=1.2,txt='#4a2f1a',svc='#d9824b',green='#6f9a4a',pale='#d9c4a2',frame='#b4835a',head='#4a2f1a',head2='#8a6a4a',mk='#b03a2e'),
 'v2_emerald':dict(page='#0d2a26',bg='#14403a',cell='#e6f4ee',line='#6fb5a3',lw=1.1,txt='#0d2a26',svc='#e8b25a',green='#8fd694',pale='#24574f',frame='#6fb5a3',head='#ffffff',head2='#a8d4c8',mk='#ffd166'),
 'v3_charcoal':dict(page='#1d1f24',bg='#2c2f36',cell='#f4efe3',line='#c9a24a',lw=1.1,txt='#1d1f24',svc='#c9a24a',green='#9bbf7a',pale='#444852',frame='#c9a24a',head='#f1e3b5',head2='#b9a56a',mk='#ff6b5a'),
}
for name,P in PALS.items():
    f=frame(P,'فيلات منطقة 127 فدان','فيلات')
    a=f.add_axes([0.04,0.74,0.92,0.17]); draw(a,*bb,dict(P,bg=P['page']),labels=False)
    a.add_patch(Rectangle((X-150,Y-180),300,360,fc='none',ec=P['mk'],lw=1.6))
    a=f.add_axes([0.04,0.09,0.36,0.63]); a.imshow(villa); a.axis('off')
    f.text(0.22,0.095,ar('صورة توضيحية لنموذج فيلا، وليست الفيلا الفعلية'),ha='center',va='bottom',fontsize=10,color='white',bbox=dict(fc='#000000',alpha=.55,ec='none'))
    a=f.add_axes([0.42,0.09,0.54,0.63]); draw(a,X-150,Y-180,X+150,Y+180,P,fs=8)
    f.text(0.69,0.715,ar('موقع القطعة بالنسبة للمنطقة (غير معلّمة)'),ha='center',fontsize=11,color=P['head2'])
    f.savefig(f'/tmp/{name}.png',facecolor=f.get_facecolor());plt.close(f)
    print(name)
