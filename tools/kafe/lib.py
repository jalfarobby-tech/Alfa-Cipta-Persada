import bpy, bmesh, math, random
from mathutils import Vector
random.seed(11)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene
def hexc(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]+[1]
def mat(name,color='ffffff',rough=0.5,metal=0,trans=0,ior=1.45,emit=None,estr=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=hexc(color); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior; I['Coat Weight'].default_value=coat
    if emit: I['Emission Color'].default_value=hexc(emit); I['Emission Strength'].default_value=estr
    return m
def noisy(name,c1,c2,scale=(1,1,1),nscale=5,rough=0.5,bump=0.0,detail=8,coat=0,pos=(0.35,0.65)):
    m=mat(name,c1,rough,coat=coat); nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=nscale; no.inputs['Detail'].default_value=detail
    rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position,e[0].color=pos[0],hexc(c1); e[1].position,e[1].color=pos[1],hexc(c2)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],no.inputs['Vector']); L.new(no.outputs['Fac'],rp.inputs[0]); L.new(rp.outputs[0],b.inputs['Base Color'])
    if bump:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=0.05
        L.new(no.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def link(o,m=None):
    bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth=True
    return o
def box(size,loc,m,bev=0.02,rot=(0,0,0),name='b'):
    me=bpy.data.meshes.new(name); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=size,verts=bm.verts); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot; link(o,m)
    if bev:
        md=o.modifiers.new('bv','BEVEL'); md.width=min(bev,min(size)*0.45); md.segments=3; smooth(o)
    return o
def lathe(pts,m,loc=(0,0,0),seg=96,name='l'):
    me=bpy.data.meshes.new(name); V=[]; F=[]
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in pts: V.append((r*math.cos(a),r*math.sin(a),z))
    n=len(pts)
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): F.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me.from_pydata(V,[],F); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); o.location=loc; link(o,m); return smooth(o)
def sphere(r,loc,m,scale=(1,1,1),sub=3):
    me=bpy.data.meshes.new('s'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('s',me); o.location=loc; o.scale=scale; link(o,m); return smooth(o)
def tube(points,r,m):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(points)-1)
    for bp,p in zip(sp.bezier_points,points): bp.co=p; bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new('c',cu); link(o,m); return o
def light(kind,loc,energy,color='ffffff',size=1,target=None):
    l=bpy.data.lights.new('L',kind); l.energy=energy; l.color=hexc(color)[:3]
    if kind=='AREA': l.size=size
    if kind=='SUN': l.angle=math.radians(size)
    o=bpy.data.objects.new('L',l); o.location=loc; bpy.context.collection.objects.link(o)
    if target is not None: o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def camera(loc,target,lens=70,fstop=None,focus=None,ortho=None):
    c=bpy.data.cameras.new('C'); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    o=bpy.data.objects.new('C',c); o.location=loc; bpy.context.collection.objects.link(o)
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    bpy.context.scene.camera=o; return o
def render(path,w,h,samples,world='20140d',wstr=1.0,exposure=0,transparent=False):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=0.02; s.cycles.use_denoising=True
    s.cycles.max_bounces=10; s.cycles.transmission_bounces=10; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc(world); bg.inputs[1].default_value=wstr
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG'; s.render.filepath=path
    bpy.ops.render.render(write_still=True)
