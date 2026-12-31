"""Run with Blender 5.2 in background. Creates orthographic views and posters."""
import sys, math, argparse
from pathlib import Path
import bpy
from mathutils import Vector

def render(name, args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str((args.models / (name+'.glb')).resolve()))
    scene=bpy.context.scene
    rig=next(o for o in scene.objects if o.type=='ARMATURE')
    guga=name=='guga'
    size=4.05 if guga else 1.167
    scene.render.engine='CYCLES'
    scene.cycles.device='CPU'
    scene.cycles.samples=args.samples
    scene.cycles.max_bounces=4
    scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=92
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=args.size
    scene.world=bpy.data.worlds.new('Studio')
    scene.world.color=(.54,.54,.54)
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    def lamp(pos,power,extent,color):
        bpy.ops.object.light_add(type='AREA',location=Vector(pos)*size)
        obj=bpy.context.object
        obj.data.energy=power*size*size
        obj.data.size=extent*size
        obj.data.color=color
        obj.rotation_euler=(Vector((0,0,size*.55))-obj.location).to_track_quat('-Z','Y').to_euler()
    lamp((-.78,-1.,1.26),31,1.23,(1.,.865,.77))
    lamp((.57,-.79,.74),13,.95,(.77,.88,1.))
    lamp((.51,.45,1.14),53,.97,(1.,.78,.57))
    lamp((-.63,.35,.61),26,.93,(.52,.74,1.))
    lamp((-.18,-.56,.26),3,.60,(1.,.87,.81))
    bpy.ops.object.camera_add()
    cam=scene.camera=bpy.context.object
    cam.data.type='ORTHO'
    cam.data.ortho_scale=size*(1.08 if guga else 1.12)
    rig.animation_data_create()
    for track in rig.animation_data.nla_tracks: track.mute=True
    for shot in args.shots:
        action='Idle'
        frame=0
        yaw=dict(side=90,back=180,hero=(4 if guga else 7)).get(shot,0)
        ycenter=.5
        cam.data.ortho_scale=size*(1.08 if guga else 1.12)
        scene.render.image_settings.file_format='WEBP'
        if shot=='hero' and guga:
            action='Wave'
            frame=31
        elif shot.startswith('eye'):
            if not guga:continue
            ycenter=2.59/size
            cam.data.ortho_scale=2.
            for o in scene.objects:
                if o.type=='MESH' and o.data.shape_keys and 'Blink' in o.data.shape_keys.key_blocks:
                    o.data.shape_keys.key_blocks['Blink'].value=int(shot[3:])/100
            scene.render.image_settings.file_format='PNG'
        elif shot in bpy.data.actions:
            action=shot
            frame=24
        rig.animation_data.action=bpy.data.actions[action]
        rig.animation_data.action_slot=rig.animation_data.action.slots[0]
        scene.frame_set(frame)
        phi=math.radians(yaw)
        cam.location=(math.sin(phi)*3*size,-math.cos(phi)*3*size,size*ycenter)
        cam.rotation_euler=(math.pi/2,0,phi)
        suffix='.png' if shot.startswith('eye') else '.webp'
        scene.render.filepath=str((args.out/(name+'-'+shot+suffix)).resolve())
        bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('models',type=Path)
    p.add_argument('out',type=Path)
    p.add_argument('--size',type=int,default=1200)
    p.add_argument('--samples',type=int,default=32)
    p.add_argument('--shots',nargs='+',default=['front','side','back','hero'])
    p.add_argument('--names',nargs='+',choices=['wu','guga'],default=['wu','guga'])
    args=p.parse_args(sys.argv[sys.argv.index('--')+1:])
    args.out.mkdir(parents=True,exist_ok=True)
    for name in args.names:render(name,args)
