import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]); from lib import *
kind,out,w,h,spl=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
reset()
wood=noisy('wood','3a1f10','8a5530',scale=(0.35,5,5),nscale=3.2,rough=0.33,bump=0.25,coat=0.25)
for i in range(-4,5): box((14,0.86,0.3),(random.uniform(-1,1),i*0.875,-0.15),wood,0.015)
# latar: dinding plester, rak, botol, tanaman, lampu (buram karena depth of field)
box((24,0.4,14),(0,9,3),noisy('wall','1f3a30','2b4d40',nscale=1.4,rough=0.9),0)
shelf=noisy('shelf','4a2a17','6e4326',scale=(0.4,4,4),rough=0.5)
for z in (1.5,3.4):
    box((11,0.9,0.14),(1.5,8.4,z),shelf)
    x=-3.6
    while x<6.5:
        k=random.random(); c=random.choice(['e7ddc8','a8552f','d8a23a','274f40','cfc4ae'])
        hh=random.uniform(0.45,0.95)
        if k<0.55: lathe([(0,0),(0.24,0),(0.26,0.1),(0.26,hh*0.75),(0.1,hh),(0,hh)],mat('jar',c,0.25,coat=0.5),(x,8.3,z+0.07),32)
        else: lathe([(0,0),(0.2,0),(0.3,0.38),(0.27,0.4),(0,0.36)],mat('cup',c,0.3),(x,8.3,z+0.07),32)
        x+=random.uniform(0.6,1.0)
leaf=mat('leaf','2f5d34',0.45)
def plant(cx,cy,cz,n,spread):
    for i in range(n):
        d=Vector((random.gauss(0,spread),random.gauss(0,spread*0.6),random.gauss(0,spread)))
        o=sphere(0.28,Vector((cx,cy,cz))+d,leaf,(1,0.55,0.12),2); o.rotation_euler=(random.uniform(-1,1),random.uniform(-1,1),random.uniform(0,6))
plant(-4.6,6.6,2.4,140,0.62); lathe([(0,0),(0.55,0),(0.75,1.2),(0,1.2)],mat('pot','a8552f',0.7),(-4.6,6.6,0),40)
for x,z in [(-2.2,4.6),(2.6,5.0),(5.2,4.2),(-5.4,5.2),(0.6,5.6)]: sphere(0.13,(x,6.5,z),mat('bulb','ffd9a0',0.5,emit='ffc170',estr=45))
# properti meja
bean=mat('bean','2e170b',0.32,coat=0.2)
for x,y in [(-1.55,-0.5),(-1.85,-0.15),(-1.5,-0.02),(1.7,-0.75),(-2.0,-0.65)]:
    a=random.uniform(0,6); o=sphere(0.14,(x,y,0.075),bean,(1.25,0.88,0.56),4); o.rotation_euler.z=a
    tube([(x-0.15*math.cos(a),y-0.15*math.sin(a),0.14),(x,y,0.158),(x+0.15*math.cos(a),y+0.15*math.sin(a),0.14)],0.012,mat('gr','120803',0.8))
aren=noisy('aren','5a2c0e','8f511f',nscale=9,rough=0.6,bump=0.9)
for p,r in [((1.75,0.35,0.19),0.4),((2.2,0.05,0.19),1.1),((1.95,0.22,0.56),0.8)]: box((0.42,0.42,0.38),p,aren,0.09,(0,0,r))
ICED=kind in ('aren','pandan','jeruk')
if ICED:
    H=2.55
    def rad(z): return 0.66+0.22*z/H
    glass=bpy.data.materials.new('glass'); glass.use_nodes=True; nt=glass.node_tree; N=nt.nodes; L=nt.links; N.remove(N['Principled BSDF'])
    tr=N.new('ShaderNodeBsdfTransparent'); gl=N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=0.02
    lw=N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=0.12; mx=N.new('ShaderNodeMixShader')
    L.new(lw.outputs['Fresnel'],mx.inputs[0]); L.new(tr.outputs[0],mx.inputs[1]); L.new(gl.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N['Material Output'].inputs[0])
    lathe([(0,0.02),(0.63,0.02),(0.67,0.06),(rad(H),H)],glass)
    lathe([(rad(H)+0.022*math.cos(t),H+0.022*math.sin(t)) for t in [i*math.pi/6 for i in range(13)]],mat('lip','eef8f4',0.02,trans=1))
    lathe([(0,0.04),(0.6,0.04),(0.62,0.15),(0,0.165)],mat('base','ffffff',0.02,trans=1,ior=1.45))
    def liquid(name,stops,seed):
        m=mat(name,'ffffff',0.22); nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
        g=N.new('ShaderNodeNewGeometry'); sx=N.new('ShaderNodeSeparateXYZ'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.6; no.inputs['Detail'].default_value=7; no.inputs['Distortion'].default_value=1.4
        add=N.new('ShaderNodeMath'); add.operation='MULTIPLY_ADD'; add.inputs[1].default_value=1.5; add.inputs[2].default_value=-0.75
        su=N.new('ShaderNodeMath'); su.operation='ADD'; dv=N.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=2.2
        L.new(g.outputs['Position'],sx.inputs[0]); L.new(g.outputs['Position'],no.inputs['Vector']); L.new(no.outputs['Fac'],add.inputs[0]); L.new(sx.outputs['Z'],su.inputs[0]); L.new(add.outputs[0],su.inputs[1]); L.new(su.outputs[0],dv.inputs[0])
        rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements
        while len(e)<len(stops): e.new(0.5)
        for el,(p,c) in zip(e,stops): el.position=p; el.color=hexc(c)
        L.new(dv.outputs[0],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color']); L.new(rp.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=0.14
        return m
    S={'aren':[(0.04,'2a1006'),(0.2,'6b3214'),(0.36,'d8b48a'),(0.62,'e8d3b4'),(0.86,'8a5028')],
       'pandan':[(0.05,'5d8a3a'),(0.25,'a9c97a'),(0.55,'eef0d8'),(0.75,'d9c3a0'),(0.9,'6a3a1c')],
       'jeruk':[(0.05,'f07d0a'),(0.5,'f59b1c'),(0.66,'a8500f'),(0.8,'3a1606'),(0.95,'220d04')]}[kind]
    top=2.14
    lathe([(0,0.175),(0.5,0.175),(rad(0.22)-0.052,0.22),(rad(top)-0.045,top),(0,top)],liquid('liq',S,1))
    ice=mat('ice','f4fbff',0.09,trans=0.92,ior=1.31)
    for x,y,z in [(-0.3,-0.2,2.14),(0.3,-0.1,2.2),(-0.02,0.34,2.17),(0.05,-0.42,1.96)]:
        o=box((0.46,0.46,0.42),(x,y,z),ice,0.11,(random.uniform(-0.5,0.5),random.uniform(-0.5,0.5),random.uniform(0,3)))
    tube([(0.1,0.05,0.3),(0.35,0.12,1.9),(0.72,0.25,3.55)],0.062,mat('straw','1d4a3b',0.5))
    drop=mat('drop','ffffff',0.0,trans=1,ior=1.33)
    for i in range(900):
        a=random.uniform(0,6.283); z=random.triangular(0.15,2.05,0.5); r=rad(z)+0.012
        s=random.choice([0.008,0.01,0.012,0.012,0.017,0.026]) 
        sphere(s,(r*math.cos(a),r*math.sin(a),z),drop,(1,1,1.15),1)
    if kind=='jeruk':
        peel=noisy('peel','e8780a','ff9a1a',nscale=30,rough=0.4,bump=0.4); pulp=noisy('pulp','ffab2a','ffd060',nscale=14,rough=0.2)
        c=Vector((-0.86,-0.1,2.55))
        for rr,d,m in [(0.46,0.11,peel),(0.4,0.13,mat('pith','fff0cf',0.5)),(0.36,0.14,pulp)]:
            o=lathe([(0,-d/2),(rr,-d/2),(rr,d/2),(0,d/2)],m,c,64); o.rotation_euler=(math.radians(90),0,math.radians(18))
            for p in o.data.polygons: p.use_smooth=False
    if kind=='pandan':
        pl=mat('pl','3f7a2c',0.4)
        for dx,tip in [(-0.2,(-1.05,0.1,3.5)),(-0.05,(-0.55,0.3,3.8))]:
            tube([(dx-0.2,0.2,1.9),((dx-0.45),0.2,2.8),tip],0.035,pl)
else:
    cer=noisy('cer','e9e2d2','f4efe4',nscale=40,rough=0.16,coat=0.6,pos=(0.3,0.55))
    lathe([(0,0.02),(0.95,0.02),(1.5,0.17),(1.57,0.24),(1.5,0.265),(1.05,0.13),(0,0.13)],cer)
    lathe([(0,0.14),(0.56,0.14),(0.66,0.2),(0.98,0.72),(1.08,1.4),(1.05,1.46),(0.99,1.42),(0.9,0.76),(0.62,0.34),(0,0.3)],cer)
    tube([(0.98,0,1.18),(1.48,0,1.12),(1.42,0,0.62),(0.86,0,0.48)],0.095,cer)
    if kind=='latte':
        m=mat('crema','a86a34',0.3); nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
        img=bpy.data.images.new('art',512,512); px=[]
        def lin(h): return [int(h[i:i+2],16)/255 for i in (0,2,4)]+[1]
        base,edge,milk=lin('a9672f'),lin('6b3514'),lin('f6e8d2')
        def mix(a,b,t):
            t=max(0.0,min(1.0,t)); return [a[i]*(1-t)+b[i]*t for i in range(4)]
        def heart(u,v,s,cy):
            x,y=u/s,(v-cy)/s
            return (x*x+y*y-1)**3-x*x*y**3
        for y in range(512):
            for x in range(512):
                u,v=(x-256)/256,(y-256)/256; r=math.hypot(u,v)
                c=mix(base,edge,(r-0.74)/0.22)
                wob=0.008*math.sin(9*math.atan2(v,u))
                # hati tiga lapis
                for s,cy,col in ((0.56,-0.02,milk),(0.44,0.0,base),(0.35,0.01,milk)):
                    c=mix(c,col,0.5-heart(u+wob,v,s,cy)*14)
                px.extend(c)
        img.pixels=px; img.pack()
        t=N.new('ShaderNodeTexImage'); t.image=img; t.extension='EXTEND'
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(0.5/0.99,0.5/0.99,1); mp.inputs['Location'].default_value=(0.5,0.5,0)
        L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector']); L.new(t.outputs['Color'],b.inputs['Base Color'])
        liq=m
    else:
        liq=noisy('black','0e0502','3a1a08',nscale=2,rough=0.04,pos=(0.45,0.8))
    lathe([(0,1.3),(0.5,1.3),(0.99,1.3)],liq)
    if kind=='tubruk':
        fo=mat('fo','8a5a30',0.3)
        for i in range(120):
            a=random.uniform(0,6.283); r=random.triangular(0.55,0.98,0.95); sphere(random.uniform(0.008,0.028),(r*math.cos(a),r*math.sin(a),1.3),fo,(1,1,0.6),1)
# cahaya jendela dari kiri, dengan bayangan daun
gobo=mat('gobo','101010',1)
for i in range(70):
    o=sphere(0.34,(-7+random.gauss(0,1.5),-1+random.gauss(0,1.8),7+random.gauss(0,0.9)),gobo,(1,0.5,0.08),1); o.rotation_euler=(random.uniform(-1,1),random.uniform(-1,1),random.uniform(0,6)); o.visible_camera=False; o.visible_glossy=False; o.visible_transmission=False
light('SUN',(-9,-2,9),4.2,'ffd2a0',1.2,(0,0,1))
light('AREA',(-5,-3,3.5),260,'fff0dd',3,(0,0,1.4))
light('AREA',(5,-1,2.5),110,'bcd8ff',2,(0,0,1.4))
light('AREA',(1.5,3.5,4.5),300,'ffc98a',2,(0,0,1.2))
light('AREA',(0,3,7),500,'ffcf95',4,(0,8,2))
tz=1.62 if ICED else 0.85
camera((0,-11.2,4.3 if ICED else 5.0),(0,0,tz),85,fstop=0.28,focus=(0,-0.75,tz))
render(out,w,h,spl,world='2a2019')
