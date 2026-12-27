# Turns sticker lettering into outlines, so a saved sticker needs no fonts.
# Needs: npm install --no-save @fontsource/limelight @fontsource/josefin-sans && pip install fonttools brotli
# Run it from the project folder. It writes letters.json, whose paths go into a place's sticker.
# These are the words for Inari. Change them at the bottom for another place.
import math,glob
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F={'big':TTFont(glob.glob('node_modules/@fontsource/limelight/files/limelight-latin-400-normal.woff2')[0]),'txt':TTFont(glob.glob('node_modules/@fontsource/josefin-sans/files/josefin-sans-latin-700-normal.woff2')[0])}
def glyphs(f,t,size,track):
    f=F[f];c=f.getBestCmap();g=f.getGlyphSet();s=size/f['head'].unitsPerEm;x=0;o=[]
    for ch in t:
        n=c.get(ord(ch)) or c[ord(' ')];w=g[n].width*s;o.append((g,n,x,w,s));x+=w+track
    return o,x-track
fmt=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def line(f,t,cx,y,size,track=0):
    gs,w=glyphs(f,t,size,track);d=''
    for g,n,x,_,s in gs:
        p=SVGPathPen(g,fmt);g[n].draw(TransformPen(p,(s,0,0,-s,cx-w/2+x,y)));d+=p.getCommands()
    return d
def arc(f,t,cx,cy,r,size,track=0,mid=-90,inside=False):
    gs,w=glyphs(f,t,size,track);d=''
    for g,n,x,gw,s in gs:
        m=(x+gw/2-w/2)/r
        a=math.radians(mid)+(-m if inside else m);px,py=cx+r*math.cos(a),cy+r*math.sin(a);rot=a+(-math.pi/2 if inside else math.pi/2);c_,s_=math.cos(rot),math.sin(rot)
        p=SVGPathPen(g,fmt);g[n].draw(TransformPen(p,(s*c_,s*s_,s*s_,-s*c_,px-c_*gw/2,py-s_*gw/2)));d+=p.getCommands()
    return d
if __name__=='__main__':
    import json
    out={'name':line('big','INARI',500,838,172,16),'top':arc('txt','FINNISH LAPLAND',500,500,383,58,13),'low':arc('txt','LUMI  •  69°N  27°E',500,500,434,34,7,90,True)}
    json.dump(out,open('letters.json','w'),ensure_ascii=False);print({k:len(v) for k,v in out.items()})
