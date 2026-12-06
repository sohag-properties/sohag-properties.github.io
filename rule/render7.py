import sys, json; sys.path.insert(0,'/home/sandbox/work/s')
from v4 import analyse, DIR, DM, P
OPP={'ب':'ق','ق':'ب','ش':'غ','غ':'ش'}
PERP={'ب':('ش','غ'),'ق':('ش','غ'),'ش':('ب','ق'),'غ':('ب','ق')}
def find(a,n):
    for k,q in enumerate(P):
        if q['area']==a and q['num']==n: return k
def classify(i,verbose=False):
    S=analyse(i)
    def exposed(d):
        r=S[d]
        if r['first'] in ('street','green',None): return True
        return (r['first_d'] or 0)>=18
    mains=[d for d in S if S[d]['bnd']]
    exp=[d for d in S if exposed(d)]
    greens=[d for d in exp if S[d]['first']=='green']
    if greens:
        fa=max(greens,key=lambda d:(S[d]['beyond'] or 999))
        adj=[d for d in PERP[fa] if d in greens] or [d for d in PERP[fa] if exposed(d)]
        sec=max(adj,key=lambda d:S[d]['slen']) if adj else None
    else:
        st=[d for d in exp if S[d]['first']=='street']
        fa=max(st or exp or list(S),key=lambda d:S[d]['slen'])
        adj=[d for d in PERP[fa] if exposed(d)]
        sec=max(adj,key=lambda d:S[d]['slen']) if adj else None
    gs=[d for d in (fa,sec) if d and S[d]['first']=='green']
    ct=None
    if gs: ct=S[min(gs,key=lambda d:(S[d]['beyond'] if S[d]['beyond'] is not None else 999))].get('corner_type')
    if ct is None and sec is not None and S[fa]['first']=='green': ct=S[fa].get('corner_type')
    pair=set(d for d in (fa,sec) if d)
    pair_mains=[d for d in mains if d in pair]
    back=[d for d in mains if d==OPP.get(fa)]
    parts=[]
    if sec and ct and not pair_mains: parts.append("ناصية %s %s %s"%(ct,DIR[fa],DIR[sec]))
    elif sec: parts.append("ناصية %s %s"%(DIR[fa],DIR[sec]))
    else: parts.append("واجهة %s"%DIR[fa])
    if pair_mains: parts.append("على الرئيسي "+" و".join(DM[d] for d in pair_mains))
    elif back: parts.append("ظهرها الرئيسي "+DM[back[0]])
    elif S[fa]['first']=='street' and not ct: parts.append("غير مجروحة")
    return " ".join(parts), S, fa, sec, mains
