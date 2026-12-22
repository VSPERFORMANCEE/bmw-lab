import bpy
from pathlib import Path
p=Path(__file__).resolve().parent.parent/'output/EA888/EA888.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30
bpy.ops.import_scene.gltf(filepath=str(p))
piston=bpy.data.objects['Piston 1']
positions=[]
for i in [0,30,60,90,120]:
    sc.frame_set(i)
    location=piston.matrix_world.translation
    print(i,list(location))
    positions.append(location.z)
assert abs(max(positions)-min(positions)-.0928)<.0002
print('GLB animation verified')
