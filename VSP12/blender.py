"""Build the editable EA888 cutaway. Run headless from the project directory."""
import bpy, math, sys, json
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parent.parent
data=json.loads((base/'tmp/ea888/scene.json').read_text(encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='VSP · EA888 Gen 3'
sc.unit_settings.system='METRIC'
sc.unit_settings.length_unit='MILLIMETERS'
sc.render.fps=30
sc.frame_start=1
sc.frame_end=120
sc.render.resolution_x=1440
sc.render.resolution_y=1320
sc.render.resolution_percentage=100
sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.cycles.use_denoising=True
sc.world=bpy.data.worlds.new('Studio')
sc.world.use_nodes=True
bg=sc.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.105,.136,.172,1)
bg.inputs[1].default_value=.65
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
mats={}
for k,(r,g,b,metal,rough) in data['materials'].items():
    mat=bpy.data.materials.new(k)
    mats[k]=mat
    mat.use_nodes=True
    mat.diffuse_color=(r,g,b,1)
    mat.metallic=metal
    mat.roughness=rough
    nodes=mat.node_tree.nodes
    p=nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=mat.diffuse_color
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if k in ('Iron','Alloy','Machined','Hot','Polymer'):
        tex=nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=175
        tex.inputs['Detail'].default_value=2.2
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.17
        bump.inputs['Distance'].default_value=.00021
        tex.location=(-670,0)
        bump.location=(-405,0)
        mat.node_tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        mat.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
geo=[]
def triples(a):
    return list(zip(*[iter(a)]*3))
for j,g in enumerate(data['geo']):
    mesh=bpy.data.meshes.new('EA888 geometry %03d'%j)
    mesh.from_pydata(triples([c*.001 for c in g['p']]),[],triples(g['idx']))
    mesh.update()
    mesh.shade_smooth()
    mesh.normals_split_custom_set_from_vertices(triples(g['n']))
    geo.append(mesh)
root=bpy.data.objects.new('EA888 · 2.0 TSI',None)
sc.collection.objects.link(root)
root.rotation_euler.x=math.pi/2
root.empty_display_size=.01
objs=[]
colls=[]
for i,n in enumerate(data['nodes']):
    parent=n['parent']
    if parent<0:
        col=bpy.data.collections.new(n['name'])
        sc.collection.children.link(col)
        if n['flags']['show']=='outside':
            col.hide_viewport=True
            col.hide_render=True
    else:
        col=colls[parent]
    colls.append(col)
    me=geo[n['geom']] if n['geom']>=0 else None
    o=bpy.data.objects.new(n['name'],me)
    objs.append(o)
    col.objects.link(o)
    o.parent=root if parent<0 else objs[parent]
    o.rotation_mode='ZYX'
    if me is not None:
        if not len(me.materials):
            me.materials.append(mats[n['material']])
        me.name=n['name']
    else:
        o.empty_display_size=.002
    p=n['pose']
    o.location=[v*.001 for v in p[:3]]
    o.rotation_euler=p[3:6]
    o.scale=p[6:]
    if 'frames' in n:
        action=bpy.data.actions.new(n['name']+' · 720°')
        o.animation_data_create()
        o.animation_data.action=action
        for axis,values in enumerate(zip(*n['frames'])):
            if max(values)-min(values)<1e-5:
                prop=['location','rotation_euler','scale'][axis//3]
                getattr(o,prop)[axis%3]=values[0]*(.001 if axis<3 else 1)
                continue
            field=['location','rotation_euler','scale'][axis//3]
            fc=action.fcurves.new(data_path=field,index=axis%3)
            fc.keyframe_points.add(len(values))
            scale=.001 if axis<3 else 1
            fc.keyframe_points.foreach_set('co',[v for j,c in enumerate(values) for v in (j+1,c*scale)])
            for pt in fc.keyframe_points:
                pt.interpolation='LINEAR'
            fc.update()
        if len(action.slots):
            o.animation_data.action_slot=action.slots[0]
studio=bpy.data.collections.new('Studio · Camera and lights')
sc.collection.children.link(studio)
target=Vector((.008,0,.118))
def studio_object(name,dat,loc):
    o=bpy.data.objects.new(name,dat)
    studio.objects.link(o)
    o.location=loc
    o.rotation_euler=(target-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def light(name,loc,energy,w,h,color):
    d=bpy.data.lights.new(name,'AREA')
    d.energy=energy
    d.shape='RECTANGLE'
    d.size=w
    d.size_y=h
    d.color=color
    studio_object(name,d,loc)
light('Key',(-.57,-.61,.87),17,.52,.7,(1,.94,.87))
light('Rim',(.19,.42,.67),22,.64,.19,(.72,.84,1))
light('Fill',(.58,-.52,.23),8,.12,.58,(.71,.85,1))
light('Low',(-.05,-.51,-.28),3,.54,.06,(.75,.9,1))
camera=studio_object('Camera',bpy.data.cameras.new('Studio 74 mm'),(-.71,-1.34,.40))
camera.data.lens=74
camera.data.clip_start=.005
sc.camera=camera
sc.frame_set(15)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_distance=1.02
            space.region_3d.view_location=target
            space.region_3d.view_rotation=camera.rotation_euler.to_quaternion()
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'
            space.shading.show_cavity=True
            space.shading.cavity_type='BOTH'
            space.clip_start=.001
for name,frame in [('1 · ВМТ',1),('3 · ВМТ',31),('4 · ВМТ',61),('2 · ВМТ',91)]:
    sc.timeline_markers.new(name,frame=frame)
sc['Note']='Один цикл за 120 кадров. Эффекты газов и интерфейс доступны в EA888.html.'
sc['Bore_mm']=82.5
sc['Stroke_mm']=92.8
sc['Firing_order']='1-3-4-2'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'output/EA888/EA888.blend'),compress=True)
print('Saved EA888', len(objs),len(bpy.data.actions))
