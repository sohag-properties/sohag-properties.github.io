import json, math
P = [[31.6674901,26.4413852],[31.6676242,26.4410481],[31.6689496,26.4408697],
     [31.6697934,26.4412174],[31.6691769,26.4418445],[31.6675784,26.4416802]]
lat0 = sum(p[1] for p in P)/len(P)
mx = 111320*math.cos(math.radians(lat0)); my = 110574
pts = [((p[0]-P[0][0])*mx, (p[1]-P[0][1])*my) for p in P]
def area(pts):
    s = 0
    for i in range(len(pts)):
        x1,y1 = pts[i]; x2,y2 = pts[(i+1)%len(pts)]
        s += x1*y2 - x2*y1
    return abs(s)/2
def perim(pts):
    return sum(math.dist(pts[i], pts[(i+1)%len(pts)]) for i in range(len(pts)))
print('polygon area m2 = %.1f' % area(pts))
print('polygon perimeter m = %.1f' % perim(pts))
d = json.load(open('citymap/nidx.json'))
z = d['z']
cands = {k: v for k, v in z.items() if any(26 <= int(e[0]) <= 40 for e in v if str(e[0]).isdigit())}
print('zones containing numbers 26-40:', len(cands))
for k, v in list(cands.items())[:10]:
    nums = sorted({int(e[0]) for e in v if str(e[0]).isdigit() and 26 <= int(e[0]) <= 40})
    print(' -', k, 'count', len(nums), nums)
