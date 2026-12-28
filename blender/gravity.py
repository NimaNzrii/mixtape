"""Blender 4.5: bake secondary motion on a Mint/VRoid Body in metre units.
Run on a copy: blender -b stage.blend -P gravity.py -- output.blend
Rebake after changing animation. No handlers, downloads or external packages.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

NAME = 'Mint Gravity'


def bake(body, start, end, frequency=4.4, damping=.58, limit=.024):
    scene = bpy.context.scene
    rig = body.find_armature()
    if not rig or not (start <= end and 1 <= frequency <= 12 and
                       .1 <= damping <= 1 and 0 < limit <= .05):
        raise ValueError('Check rig, frame range and spring settings')
    chest = rig.pose.bones['J_Bip_C_UpperChest']
    groups = [body.vertex_groups[f'J_Sec_{side}_Bust{i}'].index
              for side in 'LR' for i in (1, 2)]
    weights = [(v.index, min(1., sum(g.weight for g in v.groups if g.group in groups)))
               for v in body.data.vertices]
    if not any(w for _, w in weights):
        raise ValueError('Empty secondary weights')
    mod = body.modifiers.get(NAME)
    if mod and (mod.type != 'NODES' or not mod.node_group or
                not mod.node_group.get('mint_spring')):
        raise ValueError('Modifier name in use')
    if not mod:
        mod = body.modifiers.new(NAME, 'NODES')
        tree = bpy.data.node_groups.new(NAME, 'GeometryNodeTree')
        tree['mint_spring'] = True
        mod.node_group = tree
        for direction in ('INPUT', 'OUTPUT'):
            tree.interface.new_socket(name='Geometry', in_out=direction,
                                      socket_type='NodeSocketGeometry')
        def node(kind, x, y):
            n = tree.nodes.new(kind)
            n.location = x, y
            return n
        src = node('NodeGroupInput', -500, 300)
        dst = node('NodeGroupOutput', 350, 300)
        move = node('GeometryNodeSetPosition', 100, 300)
        mask = node('GeometryNodeInputNamedAttribute', -550, -100)
        mask.data_type = 'FLOAT'
        mask.inputs['Name'].default_value = NAME
        scale = node('ShaderNodeVectorMath', -180, 0)
        scale.operation = 'SCALE'
        offset = node('FunctionNodeInputVector', -550, 100)
        offset.name = 'Offset'
        link = tree.links.new
        link(src.outputs[0], move.inputs['Geometry'])
        link(mask.outputs['Attribute'], scale.inputs['Scale'])
        link(offset.outputs[0], scale.inputs[0])
        link(scale.outputs[0], move.inputs['Offset'])
        link(move.outputs[0], dst.inputs[0])
    tree = mod.node_group
    offset = tree.nodes['Offset']
    tree.animation_data_clear()
    group = body.vertex_groups.get(NAME) or body.vertex_groups.new(name=NAME)
    group.remove(list(range(len(weights))))
    for i, weight in weights:
        if weight:
            group.add([i], weight, 'REPLACE')
    fps = scene.render.fps / scene.render.fps_base
    omega = math.tau * frequency
    steps = max(1, math.ceil(omega * 6 / fps))
    dt = 1 / (fps * steps)
    gravity = scene.gravity.copy() if scene.use_gravity else Vector()
    x = gravity / omega**2
    velocity = Vector()
    previous = speed = None
    old = scene.frame_current
    try:
        # ponytail: single damped mode; use cloth/soft bodies for collisions.
        for f in range(start, end + 1):
            scene.frame_set(f)
            pos = rig.matrix_world @ chest.head
            next_speed = (pos - previous) * fps if previous is not None else None
            accel = (next_speed - speed) * fps if speed is not None else Vector()
            previous, speed = pos, next_speed
            for _ in range(steps):
                velocity += (gravity - accel - x * omega**2 - velocity * (2*damping*omega)) * dt
                x += velocity * dt
                if x.length > limit:
                    x.length = limit
                    velocity -= x.normalized() * max(0., velocity.dot(x.normalized()))
            offset.vector = body.matrix_world.to_3x3().inverted() @ x
            offset.keyframe_insert('vector', frame=f)
    finally:
        scene.frame_set(old)
    return mod


if __name__ == '__main__':
    path = Path(sys.argv[sys.argv.index('--')+1]).resolve()
    if path.exists() or path.suffix != '.blend':
        raise ValueError('Choose a new .blend output')
    scene = bpy.context.scene
    bake(bpy.data.objects['Body'], scene.frame_start, scene.frame_end)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), copy=True)
