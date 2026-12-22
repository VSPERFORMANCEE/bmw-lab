import sys,bpy,math
from pathlib import Path
base=Path(__file__).resolve().parent.parent/'output/VSP12/3D'
for key in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.fps=30
    bpy.ops.import_scene.gltf(filepath=str(base/(key+'.glb')))
    n=int(''.join(i for i in key if i.isdigit()))
    assert len([o for o in bpy.data.objects if o.name.startswith('Piston ') and o.type=='EMPTY'])==n
    p=bpy.data.objects['Piston 1']
    sc.frame_set(0)
    a=p.matrix_world.translation.copy()
    sc.frame_set(30)
    b=p.matrix_world.translation.copy()
    assert abs((a-b).length-.078)<.00015
    sc.frame_set(120)
    assert (p.matrix_world.translation-a).length<.00015
    print('PASS',key,n,flush=True)
