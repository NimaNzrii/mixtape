"""Run in Blender with Mint stage.blend loaded. Never saves the scene."""
from pathlib import Path
import sys
import bpy

sys.path.insert(0, str(Path(__file__).parent))
scene = bpy.context.scene
body = bpy.data.objects['Body']
scene.frame_set(1)

def coords():
    obj = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    return [obj.matrix_world @ v.co for v in obj.data.vertices]

before = coords()
assert (Path(__file__).parent / 'gravity.py').exists(), 'Gravity bake missing'
from gravity import bake

mod = bake(body, 1, 37)
assert scene.frame_current == 1
assert bake(body, 1, 37) == mod
positions = []
for frame in range(1, 38):
    scene.frame_set(frame)
    positions.append(mod.node_group.nodes['Offset'].vector.z)
scene.frame_set(1)
after = coords()
delta = [q-p for p,q in zip(before, after)]
assert -.026 < min(v.z for v in delta) < -.002
assert max(abs(v.x)+abs(v.y) for v in delta) < 1e-5
assert max(positions)-min(positions) > .0001
assert sum(v.length < 1e-6 for v in delta) > len(delta)*.8
print('PASS: frames, moving vertices, offset range (m)',len(positions),sum(v.length>1e-6 for v in delta),min(positions),max(positions))
