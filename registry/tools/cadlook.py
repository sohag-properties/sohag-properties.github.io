import numpy as np, colorsys
from PIL import Image
GREY=np.array([120,130,142.]);DARK=np.array([55,65,81.]);GREEN=np.array([112,168,96.]);ORANGE=np.array([232,160,60.])
def convert(im, crop=True):
    im=im.convert('RGB'); W,H=im.size
    if crop and H/W>1.6:  # phone screenshot: drop status bar + bottom toolbar
        im=im.crop((0,int(H*0.10),W,int(H*0.80)))
    a=np.asarray(im).astype(float)/255
    mx=a.max(2); mn=a.min(2); d=mx-mn
    s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
    r,g,b=a[...,0],a[...,1],a[...,2]
    h=np.zeros_like(mx)
    m=d>1e-6
    rc=(mx==r)&m; gc=(mx==g)&m&~rc; bc=(mx==b)&m&~rc&~gc
    h[rc]=(((g-b)[rc]/d[rc])%6)*60; h[gc]=((b-r)[gc]/d[gc]+2)*60; h[bc]=((r-g)[bc]/d[bc]+4)*60
    alpha=np.clip((mx-0.10)/0.55,0,1)[...,None]
    col=np.zeros(a.shape)+GREY
    colored=s>0.35
    col[colored&(h>=75)&(h<170)]=GREEN
    col[colored&(h>=20)&(h<75)]=ORANGE
    col[(~colored)&(mx>0.75)]=DARK   # white lines/text -> dark
    out=255*(1-alpha)+col*alpha
    return Image.fromarray(out.clip(0,255).astype('uint8'))
if __name__=='__main__':
    import sys
    for n in ['871721_0','549849_0','838751_0','512927_0','662350_0']:
        im=Image.open('/tmp/liveimgs/%s.png'%n); o=convert(im,crop=(n!='662350_0')); o.save('/tmp/liveimgs/%s_new.png'%n)
    H=640
    rows=[]
    for n in ['871721_0','549849_0','512927_0','662350_0']:
        b=Image.open('/tmp/liveimgs/%s.png'%n);a=Image.open('/tmp/liveimgs/%s_new.png'%n)
        rows+= [b.resize((int(b.width*H/b.height),H)),a.resize((int(a.width*H/a.height),H))]
    Wt=sum(r.width for r in rows)+10*len(rows); s=Image.new('RGB',(Wt,H),(150,150,150)); x=0
    for r in rows: s.paste(r,(x,0)); x+=r.width+10
    s.save('/tmp/ba_sheet.png'); print(s.size)
