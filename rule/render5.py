import sys, json; sys.path.insert(0,'/home/sandbox/work/s')
from v4 import analyse, DIR, DM, P
OPP={'ب':'ق','ق':'ب','ش':'غ','غ':'ش'}
def classify(i, wmin=None):
    S=analyse(i)
    area=P[i]['area']
    # exposure: drawn street, none, green, or plot >= 15 m
    def exposed(d):
        r=S[d]
        if r['first'] in ('street','green',None): return True
        return (r['first_d'] or 0) >= 15.0
    exp=[d for d in S if exposed(d)]
    mains=[d for d in S if S[d]['bnd']]
    # facade: main side first, then drawn street, then widest exposed
    def key(d):
        r=S[d]
        return (1 if d in mains else 0, 1 if r['first']=='street' else 0, r['slen'])
    fa=max(exp or list(S), key=key)
    second=None
    for d in S:
        if d==fa: continue
        if not exposed(d): continue
        if second is None or S[d]['slen']>S[second]['slen']: second=d
    ct=None
    if second:
        ct=S[second].get('corner_type')
        if ct is None and S[second]['first']=='green': ct=S[second].get('corner_type')
    parts=[]
    if second:
        if mains and not (fa in mains and second in mains):
            parts.append("ناصية %s %s"%(DIR[fa],DIR[second]))
        elif ct: parts.append("ناصية %s %s %s"%(ct,DIR[fa],DIR[second]))
        else: parts.append("ناصية %s %s"%(DIR[fa],DIR[second]))
    else:
        parts.append("واجهة %s"%DIR[fa])
    # main
    m_on=[d for d in mains if d in (fa,second)]
    m_back=[d for d in mains if d==OPP.get(fa)]
    if m_on: parts.append("على الرئيسي "+" و".join(DM[d] for d in m_on))
    elif m_back: parts.append("ظهرها الرئيسي "+DM[m_back[0]])
    elif S[fa]['first']=='street': parts.append("غير مجروحة")
    return " ".join(parts), S, fa, second, mains
