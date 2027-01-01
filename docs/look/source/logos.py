# turns words into outlines so the logos need no font
import uharfbuzz as hb, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
def word(text,font,size=100,track=0):
    data=open(f'fonts/{font}.ttf','rb').read(); face=hb.Face(data); f=hb.Font(face); tt=TTFont(f'fonts/{font}.ttf'); gs=tt.getGlyphSet(); upm=face.upem
    b=hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(f,b)
    k=size/upm; x=0; pen=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        g=tt.getGlyphName(i.codepoint); gs[g].draw(TransformPen(pen,(k,0,0,-k,(x+p.x_offset)*k,-p.y_offset*k))); x+=p.x_advance+track*upm
    return dict(d=pen.getCommands(),w=round(x*k,1))
if __name__=='__main__':
    out={}
    fonts=['Figtree_wght_700','Alexandria_wght_500','Alexandria_wght_600','Reem_Kufi_wght_600','Readex_Pro_wght_600','Bricolage_Grotesque_wght_600','El_Messiri_wght_600','Unbounded_wght_500','Gabarito_wght_600','Young_Serif','Rubik_wght_600']
    h='<body style="margin:20px;font:12px sans-serif;background:#fff">'
    for fo in fonts:
        h+=f'<div style="display:inline-block;width:620px;border-bottom:1px solid #ddd;margin:0 10px"><small>{fo}</small><br>'
        for t in ['Layali','ليالي','Diwan','ديوان','After Dinner']:
            try:
                w=word(t,fo,40); h+=f'<svg width="{w["w"]+14}" height="64" viewBox="-4 -42 {w["w"]+8} 64"><path d="{w["d"]}"/></svg>'
            except Exception as e: h+=f'[{e}]'
        h+='</div>'
    open('r/words.html','w').write(h)
