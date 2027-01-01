# The lounge in every colour. Each picture is made twice, once with
# a white cloth and once with a black one; tint.py turns the pair into one see-through picture that takes any table colour.
# usage: python lounge.py <table|room|bowl> <dark|light> <walnut|oak|black> <white|black> [samples] [scale]
import bpy, os, sys, math, random, time
what, mode, woodc, part = sys.argv[1:5]; look='lounge'
samples = int(sys.argv[5]) if len(sys.argv)>5 else 24
scale = float(sys.argv[6]) if len(sys.argv)>6 else 1
dark = mode=='dark'
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=samples
S.cycles.use_denoising=True; S.cycles.max_bounces=6
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'

def lin(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(1,)

def mat(name,color,rough=.6,metal=0,coat=0,sheen=0,noise=None,bump=0,emit=0,spec=.5):
    m=bpy.data.materials.new(name)
    if not m.node_tree: m.use_nodes=True
    nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=lin(color); b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    b.inputs['Coat Roughness'].default_value=.12
    b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Specular IOR Level'].default_value=spec
    if emit:
        b.inputs['Emission Color'].default_value=lin(color); b.inputs['Emission Strength'].default_value=emit
    if noise:
        kind,sc,c2=noise
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping')
        nt.links.new(tc.outputs['Object'],mp.inputs[0])
        ramp=nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color=lin(color); ramp.color_ramp.elements[1].color=lin(c2)
        if kind=='wood':
            mp.inputs['Scale'].default_value=sc
            n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=1.1
            ramp.color_ramp.elements[0].position=.32; ramp.color_ramp.elements[1].position=.68
        else:
            n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=8
            ramp.color_ramp.elements[0].position=.35; ramp.color_ramp.elements[1].position=.65
        nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],ramp.inputs[0]); nt.links.new(ramp.outputs[0],b.inputs['Base Color'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
            nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    return m

def put(o,m,smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o

def outline(a,b,n=128,p=2.35):
    pts=[]
    for i in range(n):
        t=2*math.pi*i/n; c,s=math.cos(t),math.sin(t)
        pts.append((a*abs(c)**(2/p)*(1 if c>=0 else -1), b*abs(s)**(2/p)*(1 if s>=0 else -1)))
    return pts

def slab(pts,z0,z1,bev,m,name='slab'):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i,(x,y) in enumerate(pts): sp.points[i].co=(x,y,0,1)
    sp.use_cyclic_u=True
    cu.extrude=max((z1-z0)/2-bev,.0005); cu.bevel_depth=bev; cu.bevel_resolution=5; cu.offset=-bev
    o=bpy.data.objects.new(name,cu); C.collection.objects.link(o); o.location.z=(z0+z1)/2
    cu.materials.append(m); return o

def ringtube(pts,z,r,m):
    cu=bpy.data.curves.new('tube','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6
    sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i,(x,y) in enumerate(pts): sp.points[i].co=(x,y,z,1)
    sp.use_cyclic_u=True
    o=bpy.data.objects.new('tube',cu); C.collection.objects.link(o); cu.materials.append(m); return o

def plane(x,y,z,sx,sy,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=rot); o=C.object; o.scale=(sx,sy,1); return put(o,m,False)
def box(x,y,z,sx,sy,sz,m,bev=.02,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot); o=C.object; o.scale=(sx,sy,sz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        md=o.modifiers.new('b','BEVEL'); md.width=bev; md.segments=4
    return put(o,m)
def area(loc,to,size,power,color,shape='DISK',spread=180,sy=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.color=lin(color)[:3]; d.shape=shape; d.size=size
    if sy: d.size_y=sy
    d.spread=math.radians(spread)
    o=bpy.data.objects.new('a',d); C.collection.objects.link(o); o.location=loc
    from mathutils import Vector
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def sun(rot,power,color,angle=1):
    d=bpy.data.lights.new('s','SUN'); d.energy=power; d.color=lin(color)[:3]; d.angle=math.radians(angle)
    o=bpy.data.objects.new('s',d); C.collection.objects.link(o); o.rotation_euler=[math.radians(r) for r in rot]; return o
def world(color,power):
    w=bpy.data.worlds.new('w'); S.world=w
    if not w.node_tree: w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=lin(color); bg.inputs[1].default_value=power
def camera(loc,to,lens=50,ortho=None,shift=(0,0)):
    from mathutils import Vector
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); C.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); d.lens=lens; d.sensor_fit='VERTICAL'
    d.shift_x,d.shift_y=shift
    if ortho: d.type='ORTHO'; d.ortho_scale=ortho
    S.camera=o; return o
def leaves(z,n,spreadx,spready,seed=3,cx=0,cy=0,size=1):
    # olive branches above the picture: only their shade is seen
    random.seed(seed); m=mat('leaf','#3d4a2c',.7)
    import bmesh
    me=bpy.data.meshes.new('leaves'); bm=bmesh.new()
    for b in range(n):
        x=cx+random.uniform(-spreadx,spreadx); y=cy+random.uniform(-spready,spready); a=random.uniform(0,6.28); ln=random.uniform(1.0,1.9)*size
        for k in range(15):
            t=k/15; bx=x+math.cos(a)*ln*t; by=y+math.sin(a)*ln*t
            for sd in (-1,1):
                an=a+sd*random.uniform(.5,.95); L=random.uniform(.26,.4)*size; W=L*.16
                dx,dy=math.cos(an),math.sin(an); nx,ny=-dy,dx
                zz=z+random.uniform(-.12,.12)
                v=[bm.verts.new(p) for p in ((bx,by,zz),(bx+dx*L*.45+nx*W,by+dy*L*.45+ny*W,zz),(bx+dx*L,by+dy*L,zz),(bx+dx*L*.45-nx*W,by+dy*L*.45-ny*W,zz))]
                bm.faces.new(v)
            a+=random.uniform(-.09,.09)
    bm.to_mesh(me); o=bpy.data.objects.new('leaves',me); C.collection.objects.link(o); me.materials.append(m); o.visible_camera=False; return o

def hexes(w,h,r):
    out=[]; dx=r*math.sqrt(3); dy=r*1.5; j=0; y=-h
    while y<h:
        x=-w+(dx/2 if j%2 else 0)
        while x<w: out.append((x,y)); x+=dx
        y+=dy; j+=1
    return out


def ring(po,pi,z0,z1,bev,m):
    cu=bpy.data.curves.new('ring','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    for pts in (po,pi):
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for i,(x,y) in enumerate(pts): sp.points[i].co=(x,y,0,1)
        sp.use_cyclic_u=True
    cu.extrude=max((z1-z0)/2-bev,.0005); cu.bevel_depth=bev; cu.bevel_resolution=5
    o=bpy.data.objects.new('ring',cu); C.collection.objects.link(o); o.location.z=(z0+z1)/2; cu.materials.append(m); return o

# ---------- materials of each look
CLOTH=('#dcdcdc','#cccccc') if part=='white' else ('#000000','#000000')
WOOD={'walnut':(('#5b3a26','#341f14'),('#7d5738','#5a3c26')),'oak':(('#a27a50','#7c5936'),('#c8a071','#aa8153')),'black':(('#2b2728','#171415'),('#3b3535','#262121'))}
i=0 if dark else 1
P=dict(felt=CLOTH[0],felt2=CLOTH[1],rim=WOOD[woodc][i][0],rim2=WOOD[woodc][i][1],metal='#d8ac66' if dark else '#c99f5c',
       floor='#3a2a1f' if dark else '#cdb594',floor2='#271b13' if dark else '#b79d7a',rug='#3a3a40' if dark else '#e7dfd1',rug2='#46464d' if dark else '#ddd3c2',rugl='#8d7a5a' if dark else '#a58a62')
W,H=390,844

def table(z=0,a=1.38,b=2.28):
    if look=='lounge':
        if woodc=='walnut' and dark: P.update(rim='#4b372b',rim2='#2a1d17')   # straight down under the lamp, walnut turns orange otherwise
        wood=mat('rim',P['rim'],.62,coat=0,spec=.06,noise=('wood',(7,.9,7),P['rim2']),bump=.12)
        ring(outline(a+.09,b+.09),outline(a+.02,b+.02),z-.2,z+.05,.05,wood)
        slab(outline(a+.02,b+.02),z-.1,z+.012,.004,mat('felt',P['felt'],.95,sheen=.25,noise=('n',260,P['felt2']),bump=.3,spec=.08))
        ringtube(outline(a-.035,b-.035),z+.014,.011,mat('brass',P['metal'],.22,1))
    elif look=='gallery':
        slab(outline(a+.1,b+.1),z-.2,z+.0,.06,mat('rim',P['rim'],.7))
        slab(outline(a+.03,b+.03),z-.1,z+.03,.03,mat('felt',P['felt'],.6,spec=.25))
    else:
        import random as R; R.seed(7)
        slab(outline(a+.12,b+.12),z-.26,z+.0,.07,mat('rim',P['rim'],.55,noise=('n',5,P['rim2']),bump=.35))
        slab(outline(a+.02,b+.02),z-.1,z+.012,.02,mat('felt',P['felt'],.38,noise=('n',3.2,P['felt2']),bump=.08))
        pts=outline(a-.13,b-.13,n=720)
        cols=[mat('s1','#b5603f',.5),mat('s2','#2f6f6c',.5),mat('s3','#dfcfb4' if not dark else '#e6d6bd',.5)]
        acc=0; k=0; last=pts[0]
        for p in pts[1:]+pts[:1]:
            acc+=math.dist(p,last)
            if acc>=.088:
                ang=math.atan2(p[1]-last[1],p[0]-last[0]); box(p[0],p[1],z+.006,.074,.074,.03,cols[[0,2,1,2][k%4]],.006,(0,0,ang+(math.pi/4 if k%4 in(0,2) else 0))); k+=1; acc=0
            last=p

def tiles(z,w=3.4,h=5.6,r=.46,x0=0,y0=0):
    plane(x0,y0,z,w*4,h*2.1,mat('grout','#3a2b2e' if dark else '#e9ddcb',.9))
    ms=[mat('t%d'%i,c,.6,noise=('n',4,P['floor2']),bump=.2) for i,c in enumerate([P['floor'],P['floor2']])]
    random.seed(2)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r*.945,depth=.06); src=C.object
    md=src.modifiers.new('b','BEVEL'); md.width=.018; md.segments=3
    bpy.ops.object.modifier_apply(modifier='b')
    for (x,y) in hexes(w,h,r):
        o=bpy.data.objects.new('t',src.data.copy()); C.collection.objects.link(o); o.location=(x+x0,y+y0,z+.02); put(o,random.choice(ms),False)
    bpy.data.objects.remove(src)

def floor(z=-1.6):
    random.seed(3)
    fm=[mat('fl%d'%k,c1,.6,coat=0,spec=.3,noise=('wood',(.9,7,7),c2),bump=.08) for k,(c1,c2) in enumerate(((P['floor'],P['floor2']),(P['floor2'],P['floor']),(P['floor'],P['rim2'] if dark else P['floor2'])))]
    for j in range(-16,17):
        x=-7+random.uniform(-1.2,0)
        while x<7:
            L=random.uniform(1.6,2.8); box(x+L/2,j*.42,z-.02,L-.012,.408,.04,random.choice(fm),.006); x+=L
def rug(z=-1.6,a=2.42,b=3.3):
    slab(outline(a,b,p=2.2),z,z+.05,.02,mat('rug',P['rug'],.98,sheen=.3,noise=('n',150,P['rug2']),bump=.5,spec=.05))
    for d,w_ in ((.16,.02),(.25,.008),(.78,.008)): 
        o_,i_=outline(a-d,b-d,p=2.2),outline(a-d-w_*2,b-d-w_*2,p=2.2); ring(o_,i_,z+.045,z+.054,.001,mat('rl%s'%d,P['rugl'],.95,sheen=.2,spec=.05))

def lights():
    if look=='lounge':
        if dark:
            world('#565c6e',.22)
            area((0,.5,5.0),(0,.2,0),1.7,260,'#ffdcae',spread=92)
            area((-6,5,3.5),(0,0,-1),3.5,150,'#ffbd80'); area((5,-6,5),(0,-2,-1),4,70,'#aebfe0')
        else: world('#fff8ec',.62); sun((30,-26,20),2.3,'#fff0d8',5); area((-5,3,6),(0,0,0),4,160,'#fff3e0')
    elif look=='gallery':
        if dark: world('#ffffff',.2); area((-3,4.4,7),(0,0,0),3.4,520,'#fff8f0')
        else: world('#ffffff',.85); area((-4,5,7),(0,0,0),3,560,'#ffffff')
    else:
        if dark:
            world('#7d86c8',.5); sun((26,-24,15),.8,'#b9c4f2',1.5); leaves(2.2,34,2.9,4.8,seed=5,size=1.25)
            for (x,y,z,p) in ((-2.5,3.3,.7,60),(2.6,.4,.7,60),(-2.5,-3.0,.5,40),(2.5,-4.2,.3,26)): area((x,y,z),(x*.2,y*.6,-.1),.5,p,'#ffb26b')
        else: world('#dfeaff',.55); sun((26,-28,10),4.4,'#fff1d6',1.2); leaves(2.2,40,2.9,4.8,seed=5,size=1.3)

SIGN=['#c8452f','#d99a2b','#1f7f78','#3c4fae']
def card(x,y,z,rot,face,tilt=0,s=1):
    w,h=.37*s,.54*s
    pts=[]; r=.045*s
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(7): t=math.radians(a0+i*15); pts.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    o=slab(pts,-.004,.004,.0015,mat('paper','#f7f1e6',.55)); o.location=(x,y,z); o.rotation_euler=(tilt,0,rot)
    col=mat('ink',SIGN[face%4],.5); q=[]
    k=face%4; R=.115*s
    if k==0: q=[(R*.95*(16*math.sin(t)**3)/17,R*.95*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17) for t in [i/60*6.283 for i in range(60)]]
    if k==1: q=[(R*math.cos(i/48*6.283),R*math.sin(i/48*6.283)) for i in range(48)]
    if k==2: q=[(0,R*1.1),(-R*1.05,-R*.8),(R*1.05,-R*.8)]
    if k==3: q=[(-R*.9,-R*.9),(R*.9,-R*.9),(R*.9,R*.9),(-R*.9,R*.9)]
    i=slab(q,.0042,.0062,.0005,col); i.parent=o
    fnt=bpy.data.fonts.load(os.path.abspath('fonts/Figtree_wght_700.ttf'),check_existing=True)
    for sg in (0,1):
        t=bpy.data.curves.new('n','FONT'); t.body='7429'[k]; t.font=fnt; t.size=.1*s; t.align_x='CENTER'; t.align_y='CENTER'; t.extrude=.0006; t.materials.append(col)
        n=bpy.data.objects.new('n',t); C.collection.objects.link(n); n.parent=o; n.location=((-1 if sg==0 else 1)*.135*s,(1 if sg==0 else -1)*.205*s,.0056); n.rotation_euler=(0,0,math.pi*sg)
    return o
def lathe(prof,loc,m,seg=72):
    import bmesh
    me=bpy.data.meshes.new('l'); bm=bmesh.new(); rows=[]
    for (r,z) in prof: rows.append([bm.verts.new((r*math.cos(i/seg*6.28319),r*math.sin(i/seg*6.28319),z)) for i in range(seg)])
    for a_,b_ in zip(rows,rows[1:]):
        for i in range(seg): bm.faces.new((a_[i],a_[(i+1)%seg],b_[(i+1)%seg],b_[i]))
    bm.normal_update(); bm.to_mesh(me); o=bpy.data.objects.new('l',me); C.collection.objects.link(o); o.location=loc; put(o,m); return o
def sphere(x,y,z,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(x,y,z)); return put(C.object,m)
def glass(color,rough=0):
    m=mat('glass',color,rough); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.45; return m
def tea(x,y,z,s=1):
    prof=[(0,0),(.1,0),(.105,.02),(.085,.1),(.095,.17),(.12,.25)]; prof=[(r*s,h*s) for r,h in prof]
    lathe(prof,(x,y,z+.02),glass('#ffffff')); lathe([(0,.012*s),(.09*s,.012*s),(.073*s,.1*s),(.085*s,.17*s),(.098*s,.2*s),(0,.2*s)],(x,y,z+.02),glass('#b5491a'))
    lathe([(0,0),(.17*s,0),(.2*s,.025*s),(.19*s,.03*s),(.16*s,.012*s),(0,.012*s)],(x,y,z+.004),mat('sau','#f6f1e8',.25,coat=.5))

def render(path,w,h):
    S.render.resolution_x=int(w*scale); S.render.resolution_y=int(h*scale); S.render.resolution_percentage=100
    S.render.image_settings.file_format='PNG'; S.render.filepath=path
    t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',path,round(time.time()-t,1),'s')
os.makedirs('r2',exist_ok=True); out=os.path.abspath(f'r2/{what}-{mode}-{woodc}-{part}.png')

if what=='table':
    # seen from straight above; the middle of the table is at 195,345 of 390x844
    floor(); rug(); table(); lights()
    camera((0,-.77,26),(0,-.77001,0),ortho=8.44)
    render(out,W,H)

if what=='room':
    table(0,1.9,1.9) if look!='lounge' else table(0,1.9,1.9)
    wallc={('lounge','dark'):'#1e1e22',('lounge','light'):'#e9e2d6',('gallery','dark'):'#1a1a1d',('gallery','light'):'#f1f1f0',('terrace','dark'):'#6b5fa0',('terrace','light'):'#a9cfe6'}[(look,mode)]
    random.seed(4)
    for i,(x,y,r,f) in enumerate(((-.55,-.25,.5,0),(-.2,-.1,.15,1),(.18,-.12,-.18,2),(.52,-.3,-.5,3))): card(x,y,.03+i*.01,r,f,s=1.55)
    tea(-1.0,.75,.012,1.5); tea(1.12,.62,.012,1.5)
    if look=='lounge':
        floor(-1.5)
        wd=mat('slat',P['rim'],.45,noise=('wood',(9,9,.7),P['rim2']),bump=.1)
        plane(0,4.2,1,14,8,mat('wall',wallc,.9),(math.pi/2,0,0))
        for i in range(-22,23): box(i*.24,4.1,-.2,.13,.1,3.2,wd,.01)
        br=mat('br',P['metal'],.25,1)
        lathe([(.04,.62),(.1,.6),(.42,.34),(.62,.02),(.61,.0),(.4,.3),(.06,.56)],(0,.3,1.78),br); lathe([(.008,0),(.008,3)],(0,.3,2.3),br)
        sphere(0,.3,1.74,.17,mat('bulb','#ffe2b8',.5,emit=18 if dark else 5))
        if dark: world('#4a5060',.2); area((0,.3,1.7),(0,.3,0),.9,120,'#ffd6a0',spread=160); area((-2.6,2.7,3.4),(-2.2,4.2,.4),1.2,150,'#ffbf85'); area((2.6,2.7,3.4),(2.2,4.2,.4),1.2,150,'#ffbf85'); area((-2.5,-4,4.5),(0,.3,1.6),2.5,170,'#ffe3c0')
        else: world('#fff8ec',.7); sun((48,-18,35),2.6,'#fff0d8',3); area((0,-5,5),(0,0,0),4,180,'#fff6ea')
    elif look=='gallery':
        plane(0,0,-1.5,40,40,mat('floor',P['floor'],.75)); plane(0,5,1,40,20,mat('wall',wallc,.9),(math.pi/2,0,0))
        sphere(.0,3.4,1.25,.85,mat('ball','#e4552f',.55)); box(-2.1,3.6,.0,1.1,1.1,3,mat('bx','#1d7a5a' ,.6),.03); lathe([(0,1.9),(.85,-1.5)],(2.1,3.6,0),mat('cone','#e9b23a',.6))
        if dark: world('#ffffff',.22); area((-3,-1,6),(0,2,0),2.5,700,'#fff8f0')
        else: world('#ffffff',.8); area((-4,-2,7),(0,1,0),2.5,650,'#ffffff')
    else:
        tiles(-1.5,5,5.4)
        sk=plane(0,60,12,160,60,mat('sky','#ffffff',1),(math.pi/2,0,0)); m=sk.active_material; nt=m.node_tree
        tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); em=nt.nodes.new('ShaderNodeEmission')
        nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Y'],rp.inputs[0]); nt.links.new(rp.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
        cs=(['#f0a27a','#b06f8f','#4a4a86'] if dark else ['#eaf4f6','#b9dcea','#79b6d8']); e=rp.color_ramp.elements; e[0].color=lin(cs[0]); e[0].position=.33; e[1].color=lin(cs[2]); e[1].position=.62; n_=e.new(.43); n_.color=lin(cs[1]); em.inputs[1].default_value=.75 if dark else 1.1
        plane(0,33,-1.9,160,55,mat('sea','#4a5a98' if dark else '#1f6f97',.5,noise=('n',.5,'#6a76b4' if dark else '#2f86ad'),spec=.15))
        st=mat('wall','#cdbba6' if dark else '#f3eadc',.8,noise=('n',3,'#b5a28e' if dark else '#e6dac6'),bump=.3); box(0,4.9,-1.3,16,.4,.6,st,.06)
        if dark:
            world('#8a8fd0',.45); sun((40,-20,30),.5,'#c9ccf5',2)
            for (x,y) in ((-2.6,4.7),(2.5,4.7),(0.1,1.15)):
                z_=-.45 if y>2 else .28; sphere(x,y,z_,.2 if y>2 else .15,mat('lan','#ffc27d',.5,emit=7)); area((x,y-.1,z_+.35),(x*.4,0,-.2),.4,38,'#ffb26b')
        else: world('#dfeaff',.55); sun((42,-22,30),4.2,'#fff1d6',1.2); leaves(2.6,26,3.2,3,seed=8,cy=-1,size=1.3)
    camera((0,-6.5,2.75),(0,.75,.93),lens=37.5)
    render(out,390,470)

def pin(x,y,z,s,body,band):
    pr=[(0,0),(.058,0),(.07,.03),(.118,.24),(.121,.30),(.105,.42),(.062,.56),(.046,.64),(.047,.70),(.062,.79),(.064,.85),(.05,.92),(.025,.955),(0,.965)]
    lathe([(r*s*.86,h*s*.86) for r,h in pr],(x,y,z),body,48)
    for h,r in ((.60,.0535),(.665,.0475)):
        lathe([(r*s*.86,(h-.014)*s*.86),((r+.004)*s*.86,h*s*.86),(r*s*.86,(h+.014)*s*.86)],(x,y,z),band,48)

if what=='bowl':
    LW={'walnut':('#8d6a4b','#6b4b32'),'oak':('#b8976f','#977650'),'black':('#4c4340','#352e2c')} if dark else {'walnut':('#a98260','#8b6544'),'oak':('#d6b78e','#bd9a6f'),'black':('#736661','#5b504c')}
    L=9.2; w=.78
    C_={('lounge','dark'):('#a8713f','#7d4e28','#1c1c20','#f3ece0','#c8452f','#1d5a45'),('lounge','light'):('#d8ab74','#c08f58','#ebe5da','#fbf7ef','#c8452f','#1f6b52'),
        ('gallery','dark'):('#e4552f','#e4552f','#19191c','#ffffff','#19191c','#f4f4f4'),('gallery','light'):('#ea5a33','#ea5a33','#f3f3f2','#ffffff','#1b1b1d','#1b1b1d'),
        ('terrace','dark'):('#c9b8a6','#b3a08e','#7d5850','#f3e9da','#b5603f','#2f6f6c'),('terrace','light'):('#f2e8d9','#e2d5c1','#d09a78','#fffaf0','#b5603f','#2f6f6c')}[(look,mode)]
    C_=(LW[woodc][0],LW[woodc][1])+C_[2:5]+(P['felt'],)
    lane=mat('lane',C_[0],.16 if look=='lounge' else .5 if look=='gallery' else .3,coat=.6 if look=='lounge' else 0,noise=None if look=='gallery' else (('wood',(9,.35,1),C_[1]) if look=='lounge' else ('n',3,C_[1])),bump=0 if look!='terrace' else .06)
    box(0,L/2-2,-.05,w*2,L+4.6,.1,lane,.01)
    mk=mat('mk','#3a2415' if look=='lounge' else C_[4] if look!='gallery' else '#ffffff',.5)
    for i in range(-3,4):
        o=slab([(0,.16),(-.05,-.06),(0,-.01),(.05,-.06)],0,.004,.0005,mk); o.location=(i*.2,2.5+.28*(3-abs(i)),.003)
    gut=mat('gut','#121214' if dark else '#cfc8bb' if look=='lounge' else '#dededd' if look=='gallery' else '#c7a78e',.5)
    for sd in (-1,1): box(sd*(w+.13),L/2-2,-.12,.24,L+4.6,.1,gut,.01)
    body=mat('pin',C_[3],.22,coat=.5); band=mat('band',C_[4],.35)
    for r in range(4):
        for i in range(r+1): pin((i-r/2)*.34,L-1.35+r*.27,0,1.02,body,band)
    ball=mat('ball','#a8a8a8' if part=='white' else '#000000',.12 if look!='gallery' else .4,coat=.9 if look!='gallery' else 0,noise=('n',2.4,'#8a8a8a' if part=='white' else '#000000'))
    b_=sphere(.17,1.55,.2,.2,ball)
    for (dx,dz) in ((-.05,.17),(.03,.185),(-.015,.19)): pass
    side=mat('side',C_[2],.75,noise=('wood',(.4,6,4),P['rim2']) if False else None)
    br=mat('br',P['metal'],.25,1)
    if look=='lounge':
        for sd in (-1,1):
            box(sd*(w+1.05),L/2-2,-.03,1.6,L+4.6,.12,mat('deck',P['rim'],.35,coat=.4,noise=('wood',(8,.5,8),P['rim2'])),.01)
            box(sd*(w+.262),L/2-2,.035,.018,L+4.6,.02,br,0)
            wd=mat('sl',P['rim'],.5,noise=('wood',(9,9,.7),P['rim2']))
            for i in range(26): box(sd*(w+1.75),-1.5+i*.42,1.4,.12,.2,3,wd,.01)
            plane(sd*(w+1.85),L/2-2,1.4,3.4,L+6,side,(0,-sd*math.pi/2,0))
        plane(0,L+.35,1.5,6,4,mat('back',P['felt'],.9),(math.pi/2,0,0))
        box(0,L-1.75,1.72,6,.16,1.15,mat('hood',P['rim'],.4,coat=.4,noise=('wood',(.7,9,9),P['rim2'])),.03); box(0,L-1.84,1.16,2.2,.03,.03,mat('strip','#ffe1b5',.5,emit=14 if dark else 6),0)
        plane(0,L/2,2.9,8,16,mat('ceil','#151517' if dark else '#f2ede3',.9),(math.pi,0,0))
        if dark:
            world('#4a5060',.2); area((0,L-1.5,1.1),(0,L-.6,.3),1.6,42,'#ffe0b4',spread=170)
            for y in (0,2.6,5.2): area((0,y,2.75),(0,y,0),.6,30,'#ffe2c0',spread=110)
        else: world('#fff8ec',.9); area((0,L-1.5,1.1),(0,L-.6,.3),1.6,30,'#fff3e0',spread=170); area((0,2,2.8),(0,2,0),3,120,'#fff6ea')
    elif look=='gallery':
        plane(0,4,-.14,30,30,mat('floor',C_[2],.8)); plane(0,L+1.1,4,30,12,mat('wall',C_[2],.9),(math.pi/2,0,0))
        # the lane turns up into the wall behind the pins, as one sheet of colour
        pr=[(L+.28+math.sin(t)*.7-.0,.7-math.cos(t)*.7) for t in [i/24*math.pi/2 for i in range(25)]]+[(L+.98,5)]
        import bmesh
        me=bpy.data.meshes.new('sw'); bm=bmesh.new(); R_=[[bm.verts.new((x,y,z_)) for x in (-w,w)] for y,z_ in pr]
        for p_,q_ in zip(R_,R_[1:]): bm.faces.new((p_[0],p_[1],q_[1],q_[0]))
        bm.to_mesh(me); o=bpy.data.objects.new('sw',me); C.collection.objects.link(o); put(o,lane)
        if dark: world('#ffffff',.2); area((-4,1,6),(0,6,0),2.5,820,'#fff8f0')
        else: world('#ffffff',.85); area((-4,1,7),(0,5,0),2.5,700,'#ffffff')
    else:
        tiles(-.1,5,9,.34,0,4)
        st=mat('wall','#b9a592' if dark else '#f3eadc',.8,noise=('n',3,'#a38f7d' if dark else '#e6dac6'),bump=.3)
        for sd in (-1,1): box(sd*(w+1.9),4,.25,.45,14,.7,st,.05)
        # an arched wall behind the pins
        box(-2.15,L+.5,1.3,2.2,.4,2.9,st,.05); box(2.15,L+.5,1.3,2.2,.4,2.9,st,.05); 
        arch=[]
        for i in range(25): t=math.pi*i/24; arch.append((1.06*math.cos(t),1.75+1.06*math.sin(t)))
        cu=bpy.data.curves.new('ar','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; pts=[(-3.25,2.74),(-3.25,3.4),(3.25,3.4),(3.25,2.74),(1.06,2.74)]; 
        pts=[(1.06,1.7)]+arch+[(-1.06,1.7),(-1.1,1.7),(-1.1,2.9),(1.1,2.9),(1.1,1.7)]
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
        for i,(x,y) in enumerate(pts): sp.points[i].co=(x,y,0,1)
        sp.use_cyclic_u=True; cu.extrude=.2; o=bpy.data.objects.new('ar',cu); C.collection.objects.link(o); cu.materials.append(st); o.location=(0,L+.5,0); o.rotation_euler=(math.pi/2,0,0)
        box(0,L+.5,3.0,6.5,.5,.5,st,.05)
        sk=plane(0,40,10,120,60,mat('sky','#ffffff',1),(math.pi/2,0,0)); nt=sk.active_material.node_tree
        tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); em=nt.nodes.new('ShaderNodeEmission')
        nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Y'],rp.inputs[0]); nt.links.new(rp.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
        cs=(['#f0a27a','#b06f8f','#4a4a86'] if dark else ['#eaf4f6','#b9dcea','#79b6d8']); e=rp.color_ramp.elements; e[0].color=lin(cs[0]); e[0].position=.33; e[1].color=lin(cs[2]); e[1].position=.7; n_=e.new(.45); n_.color=lin(cs[1]); em.inputs[1].default_value=.8 if dark else 1.1
        plane(0,26,-.5,90,28,mat('sea','#4a5a98' if dark else '#1f6f97',.5,noise=('n',.5,'#6a76b4' if dark else '#2f86ad'),spec=.15))
        if dark:
            world('#8a8fd0',.5); sun((40,-20,30),.5,'#c9ccf5',2)
            for y in (.6,3.0,5.4,7.8):
                for sd in (-1,1): sphere(sd*(w+.62),y,.13,.13,mat('lan','#ffc27d',.5,emit=8)); area((sd*(w+.62),y,.45),(0,y,0),.35,11,'#ffb26b')
            area((0,L-.2,2.2),(0,L-.8,.3),.5,26,'#ffcf9a')
        else: world('#dfeaff',.55); sun((38,-26,20),4.2,'#fff1d6',1.2); leaves(3.6,46,3.4,6,seed=9,cy=3.5,size=1.3)
    camera((0,-2.55,1.62),(0,4.4,.42),lens=30,shift=(0,-.02))
    render(out,W,H)
