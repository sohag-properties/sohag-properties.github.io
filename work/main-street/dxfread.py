"""Minimal DXF reader for the street-layer hunt. Requires ezdxf.
Returns layers, and geometry as metre-space segments/polylines/texts."""
import ezdxf

def read_dxf(path):
    doc = ezdxf.readfile(path)
    msp = doc.modelspace()
    layers = {}
    for l in doc.layers:
        layers[l.dxf.name] = dict(color=l.dxf.color, linetype=getattr(l.dxf,'linetype',''))
    lines=[]; polys=[]; texts=[]
    for e in msp:
        t=e.dxftype(); lay=e.dxf.layer
        if t=='LINE':
            a=e.dxf.start; b=e.dxf.end
            lines.append(dict(layer=lay, pts=[(a.x,a.y),(b.x,b.y)]))
        elif t=='LWPOLYLINE':
            pts=[(p[0],p[1]) for p in e.get_points('xy')]
            polys.append(dict(layer=lay, pts=pts, closed=bool(e.closed)))
        elif t=='POLYLINE':
            pts=[(v.dxf.location.x, v.dxf.location.y) for v in e.vertices]
            polys.append(dict(layer=lay, pts=pts, closed=bool(e.is_closed)))
        elif t=='TEXT':
            p=e.dxf.insert
            texts.append(dict(layer=lay, s=e.dxf.text, at=(p.x,p.y)))
        elif t=='MTEXT':
            p=e.dxf.insert
            texts.append(dict(layer=lay, s=e.text, at=(p.x,p.y)))
    return dict(layers=layers, lines=lines, polys=polys, texts=texts)

def summary(d):
    from collections import Counter
    c=Counter()
    for k in ('lines','polys','texts'):
        for o in d[k]: c[(o['layer'],k)]+=1
    return c
