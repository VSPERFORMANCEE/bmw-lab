from pathlib import Path
import bpy,struct,json
base=Path(__file__).resolve().parent.parent/'output'/'EA888'
bpy.ops.wm.open_mainfile(filepath=str(base/'EA888.blend'))
sc=bpy.context.scene
sc.frame_end=121
sc.frame_set(1)
target=base/'EA888.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_visible=True,export_yup=True,export_lights=False,export_cameras=False,export_animations=True,export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True,export_optimize_animation_size=True)
data=target.read_bytes()
assert data[0:4]==b'glTF'
doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
print('Assets',len(doc['nodes']),len(doc['meshes']),len(doc['animations']))
names=[n.get('name') for n in doc['nodes']]
for name in ['Crank','Piston 1','Intake cam','Rotor']:
    assert any(names[c['target']['node']]==name for a in doc['animations'] for c in a['channels'])
assert not any('Front casting' in n for n in names)
print('Verified animation targets')
