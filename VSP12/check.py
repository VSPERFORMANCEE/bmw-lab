import bpy,math
from pathlib import Path
base=Path(__file__).resolve().parent.parent
bpy.ops.wm.open_mainfile(filepath=str(base/'output/EA888/EA888.blend'))
sc=bpy.context.scene
def at(k):
    return bpy.data.objects[k]
for frame in (1,31,61,91,121):
    sc.frame_set(frame)
    y=[round(at('Piston '+str(i)).location.y*1000,1) for i in range(1,5)]
    print('Frame',frame,y,'crank',round(at('Crank').rotation_euler.x,2))
    assert all(abs(o.location.x+.214)<1e-6 for o in bpy.data.objects if o.name.startswith('Chain link '))
    assert y==([190.4,97.6,97.6,190.4] if frame in [1,61,121] else [97.6,190.4,190.4,97.6])
    assert abs(at('Crank').rotation_euler.x-2*at('Intake cam').rotation_euler.x)<1e-4
sc.frame_set(15)
sc.render.resolution_percentage=100
sc.cycles.samples=30
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.quality=94
sc.render.filepath=str(base/'ea888/preview.webp')
bpy.ops.render.render(write_still=True)
