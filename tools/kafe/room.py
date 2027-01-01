import sys; sys.path.insert(0,__file__.rsplit('/',1)[0]); from lib import *
out,w,h,spl=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
reset()
wood=noisy('wood','3b2c24','6e5546',scale=(0.4,6,6),nscale=2,rough=0.4,bump=0.15)
dark=noisy('dark','1c1718','332a29',scale=(6,6,0.4),nscale=2,rough=0.45)
wall=noisy('wall','1b3272','223f8c',nscale=3,rough=0.92,bump=0.25)
plaster=noisy('pl','ccd5e0','dfe6ee',nscale=4,rough=0.9,bump=0.3)
brick=[mat('br%d'%i,c,0.85) for i,c in enumerate(['dfe3e8','d2d8e0','e8ebef','c9d0da'])]
cream=mat('cr','ece5d5',0.25,coat=0.5); brass=mat('brass','c8963e',0.28,1); black=mat('bk','141414',0.45)
leaf=[mat('lf%d'%i,c,0.5) for i,c in enumerate(['2f6b37','3f7f3a','24542d'])]
clay=mat('clay','e6e2da',0.6)
# alas dan lantai tegel
box((10.4,10.4,0.7),(0,0,-0.36),noisy('base','151210','241e19',rough=0.8),0.08)
planks=[noisy('fl%d'%i,c1,c2,scale=(0.5,6,6),nscale=2.2,rough=0.3,bump=0.12,coat=0.25) for i,(c1,c2) in enumerate([('8d7d6e','b9a995'),('968777','c4b5a2'),('83735f','ad9c86'),('9c8d7c','c9bba8')])]
for j in range(20):
    y=-4.75+j*0.5; x=-5.0-random.uniform(0,1.8)
    while x<5.0:
        ln=random.uniform(1.8,3.2); x0,x1=max(x,-5.0),min(x+ln,5.0); x+=ln
        if x1-x0>0.05: box((x1-x0-0.012,0.488,0.08),((x0+x1)/2,y,0.02),random.choice(planks),0.008)
# dinding belakang (y=5) dan kiri (x=-5)
box((10.4,0.35,5.6),(0,5.15,2.8),wall,0.03); box((0.35,10.4,5.6),(-5.15,0,2.8),plaster,0.03)
# panel bata di dinding kiri
for r in range(13):
    for c in range(9):
        y=-0.2+c*0.56+(0.28 if r%2 else 0)
        box((0.1,0.52,0.2),(-4.93,y,0.22+r*0.23),random.choice(brick),0.025)
# jendela di dinding kiri, cahaya sore
def luar():
    # pemandangan luar jendela: pepohonan buram dan langit sore
    m=mat('sky','cfe6ff',0.5,emit='cfe6ff',estr=2.0); nt=m.node_tree; N=nt.nodes; L=nt.links; bs=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.1; n.inputs['Detail'].default_value=7; n.inputs['Roughness'].default_value=0.7
    rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=0.25; e[0].color=hexc('4f7f62'); e[1].position=0.75; e[1].color=hexc('eef6ff')
    k=e.new(0.5); k.color=hexc('a9ccdc')
    L.new(tc.outputs['Object'],n.inputs['Vector']); L.new(n.outputs['Fac'],rp.inputs[0]); L.new(rp.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Base Color'].default_value=(0,0,0,1)
    return m
box((0.12,2.9,2.7),(-4.95,-2.6,2.7),luar(),0)
for dy in (-1.45,0,1.45): box((0.2,0.09,2.8),(-4.86,-2.6+dy,2.7),dark,0.01)
for dz in (-1.37,0,1.37): box((0.2,3.0,0.09),(-4.86,-2.6,2.7+dz),dark,0.01)
box((0.55,3.2,0.14),(-4.72,-2.6,1.24),wood,0.02)
def plant(x,y,z,s,n=90,h=1.0):
    lathe([(0,0),(0.22*s,0),(0.32*s,0.5*s),(0.34*s,0.52*s),(0,0.5*s)],clay,(x,y,z),40)
    for i in range(n):
        d=Vector((random.gauss(0,0.22*s),random.gauss(0,0.22*s),0.55*s+abs(random.gauss(0,0.42*s*h))))
        o=sphere(0.17*s,Vector((x,y,z))+d,random.choice(leaf),(1,0.55,0.1),2); o.rotation_euler=(random.uniform(-0.9,0.9),random.uniform(-0.9,0.9),random.uniform(0,6))
plant(-4.72,-3.6,1.31,0.55,40,0.6); plant(-4.72,-1.6,1.31,0.45,30,0.5)
plant(-4.1,4.1,0.06,1.7,220,1.5); plant(4.3,4.2,0.06,1.3,150,1.3); plant(-4.3,-4.6,0.06,1.2,120,1.1)
plant(-4.4,1.3,0.06,1.1,110,1.0)
# bar
for i in range(26): box((0.17,0.12,1.55),(-1.9+i*0.21,1.95,0.84),wood,0.05)
box((5.5,1.05,1.55),(0.72,2.55,0.84),dark,0.02)
box((5.9,1.5,0.16),(0.72,2.38,1.7),noisy('terr','cfc8b8','efe9dc',nscale=22,rough=0.15,coat=0.5),0.03)
# mesin espresso
box((1.5,0.8,0.85),(-0.7,2.55,2.21),mat('chrome','d8d8da',0.14,1),0.1); box((1.3,0.1,0.3),(-0.7,2.12,2.42),black,0.02)
for dx in (-0.36,0.36):
    lathe([(0,0),(0.13,0),(0.13,0.18),(0,0.18)],black,(-0.7+dx,2.1,2.05),24)
    lathe([(0,0),(0.1,0),(0.13,0.2),(0.11,0.2),(0,0.02)],cream,(-0.7+dx,2.0,1.79),24)
for i in range(6): lathe([(0,0),(0.1,0),(0.14,0.19),(0.12,0.19),(0,0.03)],cream,(-1.22+i*0.21,2.62,2.64),24)
# penggiling, toples biji, etalase kue
box((0.45,0.45,0.6),(0.55,2.55,2.08),black,0.06); lathe([(0,0),(0.12,0),(0.26,0.4),(0,0.4)],mat('g','ffffff',0.02,trans=0.95),(0.55,2.55,2.38),32)
for i in range(70): sphere(0.045,(0.55+random.gauss(0,0.06),2.55+random.gauss(0,0.06),2.45+random.random()*0.18),mat('bn','3a1d0c',0.4),(1.2,0.85,0.7),2)
box((1.7,0.9,0.06),(2.4,2.3,1.82),brass,0.01)
glassm=mat('gm','ffffff',0.01,trans=1,ior=1.05)
box((1.7,0.02,0.7),(2.4,1.86,2.2),glassm,0); box((1.7,0.9,0.02),(2.4,2.3,2.55),glassm,0)
for x in (1.57,3.23):
    for y in (1.87,2.73): box((0.035,0.035,0.74),(x,y,2.2),brass,0.005)
bread=noisy('bread','a5581c','d9912f',nscale=6,rough=0.55,bump=0.6)
for i,x in enumerate([1.85,2.4,2.95]):
    lathe([(0,0),(0.24,0),(0.26,0.05),(0,0.05)],cream,(x,2.3,1.86),32)
    if i==1: box((0.3,0.26,0.16),(x,2.3,2.0),bread,0.04,(0,0,0.4))
    else: sphere(0.17,(x,2.3,2.0),bread,(1.25,0.9,0.65))
# rak di dinding belakang
for z in (2.95,3.95):
    box((4.6,0.5,0.1),(1.2,4.75,z),wood,0.02)
    for x in (-0.9,3.3): box((0.06,0.45,0.06),(x,4.77,z-0.14),brass,0.01)
    x=-0.85
    while x<3.3:
        k=random.random()
        if k<0.3: lathe([(0,0),(0.17,0),(0.18,0.45),(0.07,0.56),(0.07,0.68),(0,0.68)],mat('b',random.choice(['5a3214','23443a','d8cbb0']),0.12,coat=0.6),(x,4.72,z+0.05),28)
        elif k<0.62:
            for s in range(random.randint(1,3)): lathe([(0,0),(0.11,0),(0.17,0.2),(0.15,0.2),(0,0.03)],cream,(x,4.72,z+0.05+s*0.13),24)
        elif k<0.8: plant(x,4.72,z+0.05,0.5,30,0.5)
        else: box((0.32,0.25,0.46),(x,4.75,z+0.28),mat('bag','b98a55',0.9),0.05)
        x+=0.46
# papan menu dan papan nama
box((1.9,0.08,2.0),(-2.6,4.93,3.45),wood,0.03); box((1.72,0.1,1.82),(-2.6,4.9,3.45),mat('board','161a18',0.9),0.01)
def text(body,loc,size,m,rot=(math.radians(90),0,0),ext=0.02):
    cu=bpy.data.curves.new('t','FONT'); cu.body=body; cu.size=size; cu.align_x='CENTER'; cu.extrude=ext; cu.bevel_depth=0.004
    o=bpy.data.objects.new('t',cu); o.location=loc; o.rotation_euler=rot; link(o,m); return o
chalk=mat('chalk','e8e2d2',0.9)
def label(body,x,z,size,align):
    o=text(body,(x,4.82,z),size,chalk,ext=0.004); o.data.bevel_depth=0; o.data.align_x=align
label('MENU',-2.6,4.02,0.3,'CENTER')
for i,(n,hg) in enumerate([('Gula aren','22'),('Latte','25'),('Tubruk','12'),('Pandan','24'),('Jeruk','23')]):
    z=3.62-i*0.255; label(n,-3.37,z,0.19,'LEFT'); label(hg,-1.83,z,0.19,'RIGHT')
text('Kedai Teduh',(1.2,4.95,4.55),0.62,mat('neon','f4f7ff',0.4,emit='e8f0ff',estr=5))
# lampu gantung
shade=mat('sh','f2efe6',0.3,0.5,coat=0.5)
for x in (0.9,2.7):
    tube([(x,2.3,6.2),(x,2.3,4.0),(x,2.3,3.75)],0.012,black)
    lathe([(0.04,0.34),(0.12,0.32),(0.38,0),(0.35,0),(0.1,0.27),(0.02,0.29)],shade,(x,2.3,3.45),40)
    sphere(0.11,(x,2.3,3.52),mat('bl','ffd9a0',0.4,emit='ffbe70',estr=25))
    light('POINT',(x,2.3,3.35),45,'ffbe78')
# bangku bar
for x in (-1.0,0.5,2.0,3.3):
    lathe([(0,0),(0.3,0),(0.32,0.05),(0.3,0.12),(0,0.12)],wood,(x,1.15,1.05),40)
    for a in range(4):
        t=a*math.pi/2+0.8; tube([(x+0.34*math.cos(t),1.15+0.34*math.sin(t),0.08),(x+0.19*math.cos(t),1.15+0.19*math.sin(t),1.07)],0.028,black)
    lathe([(0.255,0),(0.285,0),(0.285,0.03),(0.255,0.03)],brass,(x,1.15,0.45),40)
# meja dan kursi
def cup(x,y,z):
    lathe([(0,0),(0.19,0),(0.22,0.03),(0,0.02)],cream,(x,y,z),32); lathe([(0,0.02),(0.09,0.02),(0.13,0.17),(0.115,0.17),(0,0.05)],cream,(x,y,z),32)
    lathe([(0,0.14),(0.11,0.14)],mat('cf','7a431c',0.15),(x,y,z),32)
def chair(x,y,ang):
    R=lambda dx,dy,z:(x+dx*math.cos(ang)-dy*math.sin(ang),y+dx*math.sin(ang)+dy*math.cos(ang),z)
    box((0.72,0.72,0.1),R(0,0,0.82),wood,0.04,(0,0,ang))
    for dx in (-0.3,0.3):
        for dy in (-0.3,0.3): tube([R(dx*1.15,dy*1.15,0.08),R(dx,dy,0.8)],0.035,dark)
    for dx in (-0.3,0.3): tube([R(dx,0.32,0.82),R(dx,0.38,1.75)],0.035,dark)
    tube([R(-0.34,0.38,1.7),R(0,0.46,1.78),R(0.34,0.38,1.7)],0.06,wood); tube([R(-0.3,0.36,1.3),R(0,0.43,1.34),R(0.3,0.36,1.3)],0.035,wood)
def table(x,y):
    lathe([(0,0),(0.78,0),(0.8,0.04),(0.78,0.09),(0,0.09)],wood,(x,y,1.22),64)
    lathe([(0,0),(0.42,0),(0.4,0.06),(0.07,0.1),(0.06,1.16),(0,1.16)],black,(x,y,0.06),40)
    cup(x-0.3,y+0.1,1.31); cup(x+0.32,y-0.2,1.31)
    lathe([(0,0),(0.09,0),(0.12,0.2),(0,0.2)],clay,(x+0.05,y+0.32,1.31),24)
    for i in range(14): sphere(0.06,(x+0.05+random.gauss(0,0.05),y+0.32+random.gauss(0,0.05),1.56+random.random()*0.12),random.choice(leaf),(1,0.6,0.15),1)
for (x,y) in [(-2.4,-1.3),(1.9,-2.5)]:
    table(x,y); chair(x-1.15,y,math.radians(90)); chair(x+1.15,y,math.radians(-90))
# karpet, bangku panjang
box((3.2,2.6,0.02),(1.9,-2.5,0.07),noisy('rug','14234f','27407f',nscale=30,rough=1,bump=0.6),0.01)
box((0.85,2.9,0.6),(-4.5,-2.6,0.36),wood,0.04)
for i in range(3): box((0.75,0.84,0.2),(-4.5,-3.5+i*0.9,0.75),noisy('cush','2450c8','3566dc',nscale=40,rough=0.95,bump=0.5),0.08)
# cahaya
light('SUN',(-9,-6,8),2.8,'fff1de',2,(0,0,0))
light('AREA',(-4.3,-2.6,3.0),220,'e8f1ff',2.4,(2,-2,0))
light('AREA',(8,-8,9),550,'cfe0ff',7,(0,0,1))
light('AREA',(0,0,9),260,'f4f6ff',6,(0,0,0))
view=sys.argv[5] if len(sys.argv)>5 else 'iso'
if view=='masuk':
    # animasi "masuk ke kedai" (digulir): dari luar, pintu terbuka, terang, berhenti di depan bar (61 frame).
    # out = folder hasil; argumen ke-6 (opsional) = daftar nomor frame, mis. 0,20,40
    from math import radians
    for o in list(bpy.context.scene.objects):
        if o.type=='LIGHT' and o.data.type=='SUN': o.data.energy=0.0
    dinding=mat('depan','16234f',0.7)
    sebelum=set(bpy.context.scene.objects)
    # lantai sambungan, aspal, dinding samping
    dalam_extra=[box((13,2.5,0.5),(0.5,-6.4,-0.27),wood,0.02).name]
    box((30,14,0.5),(0.5,-14.6,-0.25),noisy('aspal','15161c','24262f',nscale=14,rough=0.55),0.02)
    dalam_extra.append(box((0.35,14,12),(6.6,0,6),wall,0.03).name)
    dalam_extra.append(box((10.4,0.35,6.06),(0,5.151,8.57),wall,0).name)
    dalam_extra.append(box((0.35,10.4,6.06),(-5.151,0,8.57),plaster,0).name)
    # muka kedai: pintu di x 0..2, jendela di kiri dan kanan
    Y=-7.4
    for x0,x1,z0,z1 in [(-12,-4.4,0,9),(-4.4,-1.0,0,0.9),(-4.4,-1.0,3.5,9),(-1.0,0,0,9),(0,2,3.7,9),(2,3.0,0,9),(3.0,5.4,0,0.9),(3.0,5.4,3.5,9),(5.4,13,0,9)]:
        box((x1-x0,0.35,z1-z0),((x0+x1)/2,Y,(z0+z1)/2),dinding,0.02)
    for cx,wd in [(-2.7,3.4),(4.2,2.4)]:
        for dx in (-wd/2,0,wd/2): box((0.09,0.2,2.7),(cx+dx,Y,2.2),wood,0.01)
        for z in (0.9,3.5): box((wd+0.1,0.5,0.12),(cx,Y-0.08,z),wood,0.02)
    for x in (-0.05,2.05): box((0.12,0.5,3.75),(x,Y,1.86),wood,0.02)
    box((2.22,0.5,0.14),(1,Y,3.74),wood,0.02)
    text('Kedai Teduh',(1.0,Y-0.22,4.45),0.6 if h>w else 0.72,mat('neon2','fff1c4',0.4,emit='ffe9a8',estr=6))
    pintu=bpy.data.objects.new('engsel',None); bpy.context.collection.objects.link(pintu); pintu.location=(0.02,Y,0)
    def bagian(size,loc,m):
        o=box(size,loc,m,0.02); o.parent=pintu
    for x in (0.1,1.86): bagian((0.2,0.12,3.62),(x,0,1.83),wood)
    for z,t in [(0.4,0.8),(3.52,0.24),(1.9,0.12)]: bagian((1.6,0.12,t),(0.98,0,z),wood)
    bagian((0.07,0.12,0.62),(1.72,-0.12,1.75),brass)
    for x in (-1.6,3.6): plant(x,-8.2,0,0.9)
    light('AREA',(1,-8.4,5.6),90,'ffe2b0',1.2,(1,-7.6,0))
    light('AREA',(-6,-14,8),350,'8fa8ff',6,(0,-7,1))
    # Tiga lapisan beresolusi tinggi yang digerakkan di halaman web (bukan puluhan frame):
    #   muka.png  = dinding depan, pintu dan jendela berlubang (transparan)
    #   pintu.png = daun pintu saja, digambar tertutup (transparan)
    #   dalam.png = isi ruangan
    import json
    from bpy_extras.object_utils import world_to_camera_view
    datar=w>h
    depan=[o for o in bpy.context.scene.objects if o.type in ('MESH','FONT','CURVE') and o not in sebelum]
    daun=[o for o in depan if o.parent==pintu]
    # lantai sambungan dan dinding samping termasuk isi ruangan, bukan muka kedai
    isi_tambahan=[o for o in depan if o.name in dalam_extra]
    muka=[o for o in depan if o not in daun and o not in isi_tambahan]
    semua=[o for o in bpy.context.scene.objects if o.type in ('MESH','FONT','CURVE')]
    def tampil(daftar):
        for o in semua: o.hide_render = o not in daftar
    def bidik(cam,loc,tgt,lens):
        cam.location=loc; cam.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); cam.data.lens=lens
    luar=((1.0,-16.5,2.7),(1.0,-7.4,2.6),40*(0.72 if datar else 1))
    x=0.95 if datar else 1.18
    masuk_cam=((x,-6.4,2.75),(x,2.5,2.15 if datar else 2.0),30*(0.8 if datar else 1.08))
    cam=camera(luar[0],luar[1],lens=luar[2])
    sc=bpy.context.scene
    sc.render.film_transparent=True
    tampil(muka)
    sc.render.image_settings.color_mode='RGBA'
    render(f'{out}/muka.png',w,h,spl,world='0c1230',wstr=0.5,exposure=0.3,transparent=True)
    tampil(daun); sc.render.filepath=f'{out}/pintu.png'; bpy.ops.render.render(write_still=True)
    bpy.context.view_layer.update()
    def P(px,pz):
        v=world_to_camera_view(sc,cam,Vector((px,-7.4,pz))); return [round(v.x,4),round(1-v.y,4)]
    json.dump({'engsel':P(0.02,1.83),'tengah':P(1.0,1.9),'kiri':P(0.0,3.7),'kanan':P(2.0,0.0)},open(f'{out}/layout.json','w'))
    tampil([o for o in semua if o not in muka and o not in daun])
    sc.render.film_transparent=False; sc.render.image_settings.color_mode='RGB'
    bidik(cam,*masuk_cam); sc.view_settings.exposure=1.0
    sc.render.filepath=f'{out}/dalam.png'; bpy.ops.render.render(write_still=True)
elif view=='iso':
    camera((17,-20,17),(0,0,2.0),ortho=15.6)
    render(out,w,h,spl,world='223830',wstr=0.55,transparent=True)
else:
    # pemandangan setinggi mata untuk tiap tempat duduk
    loc,tgt,lens,fokus={'bar':((-2.9,-3.6,3.1),(0.9,2.4,1.85),34,(0.5,1.3,1.2)),
        'meja':((1.0,-4.6,3.2),(-2.7,-0.7,1.45),36,(-2.4,-1.3,1.4)),
        'jendela':((0.3,-5.4,3.0),(-4.6,-2.3,1.75),38,(-4.2,-2.6,1.3))}[view]
    # tembok samping agar tepi gambar tidak kosong
    box((0.35,14,7),(6.6,0,3.5),wall,0.03); box((14,0.35,7),(0,-7.4,3.5),wall,0.03)
    light('AREA',(1.5,-3,5.2),130,'eef2ff',4,(-1,0,0))
    camera(loc,tgt,lens,fstop=0.5,focus=fokus)
    render(out,w,h,spl,world='46506a',wstr=0.6,exposure=0.25)
