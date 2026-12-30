import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]); from lib import *
kind,out,w,h,spl=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
reset()
def catcher():
    o=box((30,30,0.3),(0,0,-0.151),mat('floor','808080',1),0); o.is_shadow_catcher=True
catcher()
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
        m=mat(name,'ffffff',0.42); nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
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
        import numpy as np
        N_=512; yy,xx=np.mgrid[0:N_,0:N_]; u,v=(xx-256)/256,(yy-256)/256; r=np.hypot(u,v); an=np.arctan2(v,u)
        rng=np.random.default_rng(3)
        def noise(nx,ny,a,b):
            g=rng.random((ny+2,nx+2)); fx,fy=a%nx,np.clip(b,0,ny); i,j=fx.astype(int),fy.astype(int); tx,ty=fx-i,fy-j
            return (g[j,i]*(1-tx)+g[j,(i+1)%nx]*tx)*(1-ty)+(g[j+1,i]*(1-tx)+g[j+1,(i+1)%nx]*tx)*ty
        def c(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]+[1])
        col=np.zeros((N_,N_,4)); col[:]=c('e96f06')
        def paint(m,k):
            m=np.clip(m,0,1)[...,None]; col[:]=col*(1-m)+c(k)*m
        paint((.95-r)/.02,'fbe6b8'); paint((.87-r)/.02,'f7990f')
        fib=noise(150,9,(an+math.pi)/6.2832*150,r*9)
        col[...,:3]*=(.72+.62*fib)[...,None]
        paint((fib-.72)*3*(r<.82),'ffd36a')
        wob=(noise(30,8,(an+math.pi)/6.2832*30,r*8)-.5)*.05
        seg=np.abs(((an+wob/(r+.2))/(6.2832/9))%1-.5)*(6.2832/9)*r
        paint((seg-(.5*6.2832/9*r-.016))/.008*(r<.87),'fbdc9c')
        paint((.15-r+wob)/.05,'f9e3b0')
        col[...,:3]=np.clip(col[...,:3],0,1); col[...,3]=1
        img=bpy.data.images.new('slice',N_,N_); img.pixels.foreach_set(col.astype(np.float32).ravel()); img.pack()
        m=mat('slice','ffffff',0.22); nt=m.node_tree; N=nt.nodes; L=nt.links; bs=N['Principled BSDF']
        t=N.new('ShaderNodeTexImage'); t.image=img; t.extension='EXTEND'
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.5/.47,.5/.47,1); mp.inputs['Location'].default_value=(.5,.5,0)
        L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs['Vector']); L.new(t.outputs['Color'],bs.inputs['Base Color'])
        L.new(t.outputs['Color'],bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value=0.12
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0.6; bp.inputs['Distance'].default_value=0.04
        L.new(t.outputs['Color'],bp.inputs['Height']); L.new(bp.outputs[0],bs.inputs['Normal'])
        o=lathe([(0,-.05),(.455,-.05),(.47,-.035),(.47,.035),(.455,.05),(0,.05)],m,(-0.86,-0.12,2.56),96)
        o.rotation_euler=(math.radians(90),math.radians(9),math.radians(16))
    if kind=='pandan':
        pl=noisy('pl','2f6a22','5b9a36',scale=(9,9,0.6),nscale=3,rough=0.38,coat=0.3)
        def blade(p0,p1,p2,wd,tw):
            V=[];F=[];n=40
            P=[Vector(p0),Vector(p1),Vector(p2)]
            for i in range(n+1):
                t=i/n; c=P[0]*(1-t)**2+P[1]*2*t*(1-t)+P[2]*t*t
                w=wd*min(1,(1-t)*2.6)**0.8
                side=Vector((math.cos(tw+t*0.7),math.sin(tw+t*0.7),0))
                fold=Vector((0,-0.45*w,0))
                V+= [c-side*w,c+fold,c+side*w]
            for i in range(n):
                k=i*3; F+=[(k,k+1,k+4,k+3),(k+1,k+2,k+5,k+4)]
            me=bpy.data.meshes.new('leaf'); me.from_pydata(V,[],F); me.update()
            o=bpy.data.objects.new('leaf',me); link(o,pl); smooth(o)
        blade((-0.15,0.2,1.7),(-0.45,0.15,3.0),(-1.05,0.0,3.65),0.14,0.25)
        blade((-0.05,0.3,1.7),(-0.2,0.35,3.3),(-0.48,0.3,4.0),0.12,-0.35)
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
        import numpy as np
        yy,xx=np.mgrid[0:512,0:512]; u,v=(xx-256)/256,(yy-256)/256
        rng=np.random.default_rng(5)
        def noise(n):
            g=rng.random((n+2,n+2)); fx,fy=xx*n/512,yy*n/512; i,j=fx.astype(int),fy.astype(int); tx,ty=fx-i,fy-j
            tx,ty=tx*tx*(3-2*tx),ty*ty*(3-2*ty)
            return (g[j,i]*(1-tx)+g[j,i+1]*tx)*(1-ty)+(g[j+1,i]*(1-tx)+g[j+1,i+1]*tx)*ty
        n1,n2,n3=noise(9)-.5,noise(24)-.5,noise(120)-.5
        u2,v2=u+.05*n1+.022*n2,v+.05*noise(11)-.025+.022*n2
        col=np.zeros((512,512,4)); col[:]=base
        def paint(mask,c,k=1.0):
            m=np.clip(mask,0,1)[...,None]*k; col[:]=col*(1-m)+np.array(c)*m
        r=np.hypot(u2,v2); paint((r-.66)/.3,edge)
        def heart(s,cx,cy):
            x,y=(u2-cx)/s,(v2-cy)/(s*.92)
            return np.clip(.5-((x*x+y*y-1)**3-x*x*y**3)*3.2,0,1)
        # tiga tumpuk: dua sabit lalu hati kecil di ujung
        for sz,cy,cut in ((.50,-.22,.13),(.38,.12,.10)):
            paint(heart(sz,0,cy)*(1-heart(sz*.86,0,cy+cut)),milk,.95)
        paint(heart(.23,0,.42),milk,.95)
        paint(1-np.abs(u2)/.018-((v2<-.6)|(v2>.5))*9,milk,.8)
        col[...,:3]=np.clip(col[...,:3]*(1+.16*n3[...,None]+.10*n2[...,None]),0,1); col[...,3]=1
        px=col.astype(np.float32).ravel()
        img.pixels.foreach_set(px); img.pack()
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
for i in range(0):
    o=sphere(0.34,(-7+random.gauss(0,1.5),-1+random.gauss(0,1.8),7+random.gauss(0,0.9)),gobo,(1,0.5,0.08),1); o.rotation_euler=(random.uniform(-1,1),random.uniform(-1,1),random.uniform(0,6)); o.visible_camera=False; o.visible_glossy=False; o.visible_transmission=False
light('SUN',(-6,-5,10),3.6,'ffe0bc',14,(0,0,1))
light('AREA',(-5,-3,3.5),260,'fff0dd',3,(0,0,1.4))
light('AREA',(5,-1,2.5),110,'bcd8ff',2,(0,0,1.4))
light('AREA',(1.5,3.5,4.5),300,'ffc98a',2,(0,0,1.2))
light('AREA',(0,3,7),500,'ffcf95',4,(0,8,2))
tz=1.62 if ICED else 0.85
camera((0,-11.2,4.3 if ICED else 5.0),(0,0,tz),92)
bpy.context.scene.cycles.film_transparent_glass=True
render(out,w,h,spl,world='8a7a6a',wstr=0.7,transparent=True)
