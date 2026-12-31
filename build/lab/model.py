"""Build the external geometry for the two props with Blender 5.x.
   blender -b -t 2 --factory-startup --python-exit-code 1 -P model.py
"""
from pathlib import Path
import sys
from math import sin, cos, pi
import bpy, bmesh
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from profiles import DOME,TOY,WING
out=here.parents[1]/'web'/'models'/'inventions'
out.mkdir(exist_ok=True,parents=True)
def tone(h):
    def lin(v):
        v=int(v,16)/255
        return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
    return (*[lin(h[i:i+2])for i in (0,2,4)],1)
def mat(hex,rough=.36,metal=.04,lamp=None):
    m=bpy.data.materials.new(hex)
    m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=tone(hex)
    sh.inputs['Roughness'].default_value=rough
    sh.inputs['Metallic'].default_value=metal
    if lamp:
        sh.inputs['Emission Color'].default_value=tone(lamp)
        sh.inputs['Emission Strength'].default_value=.05
    return m
white=mat('f6f8ff',.31)
charcoal=mat('343949')
panel=mat('171b2c',.19)
storm=mat('202439')
ice=mat('c1d1e7',.25,.48)
chrome=mat('7989a1',.24,.49)
yellow=mat('ffb42b',.29,.13)
berry=mat('cf2332',.21,0,'ff4732')
cream=mat('fffaf0')
cyan=mat('5adbe4',.27)
def mesh(name,coords,faces,material,smooth=True):
    data=bpy.data.meshes.new(name)
    data.from_pydata(coords,[],faces)
    tmp=bmesh.new()
    tmp.from_mesh(data)
    bmesh.ops.remove_doubles(tmp,verts=tmp.verts[:],dist=1e-5)
    bmesh.ops.recalc_face_normals(tmp,faces=tmp.faces[:])
    tmp.to_mesh(data); tmp.free()
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material)
    for p in obj.data.polygons:p.use_smooth=smooth
    return obj
def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
def lathe(name,profile,m,steps=64):
    pts=[(x*cos(j*2*pi/steps),x*sin(j*2*pi/steps),z) for x,z in profile for j in range(steps)]
    faces=[(i*steps+j,i*steps+(j+1)%steps,(i+1)*steps+(j+1)%steps,(i+1)*steps+j)for i in range(len(profile)-1) for j in range(steps)]
    return mesh(name,pts,faces,m)
def ell(name,x,y,z,rx,ry,rz,m,n=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(n//2,8),location=(x,y,z))
    o=bpy.context.object
    o.name=name
    o.scale=rx,ry,rz
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
def bevel(o,r):
    mod=o.modifiers.new('fillet','BEVEL')
    mod.width=r; mod.segments=4; mod.harden_normals=True
    o.modifiers.new('surface','WEIGHTED_NORMAL')
    return o
def box(name,x,y,z,w,d,h,r,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.name=name
    o.dimensions=w,d,h
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    return bevel(o,r)
def merge(static):
    bpy.ops.object.select_all(action='DESELECT')
    for o in list(bpy.context.scene.objects):
        if o.name in static:continue
        o.select_set(True)
        bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.join()
    o=bpy.context.object
    o.name='Shell'
    bpy.context.scene.cursor.location=(0,0,0)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def export(n):
    bpy.ops.export_scene.gltf(filepath=str(out/f'invention-{n:04d}.glb'),export_texcoords=False,export_apply=True,
      export_format='GLB',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=7,
      export_draco_position_quantization=14,export_draco_normal_quantization=10)
clear()
lathe('Base',[(0,0),(.68,0),(.746,.006),(.778,.019),(.803,.046),(.808,.056),(.808,.117),(.787,.13),(0,.13)],charcoal)
lathe('Seam',[(.792,.071),(.813,.078),(.813,.085),(.792,.094)],panel)
lathe('Rim',[(.803,.096),(.823,.099),(.824,.111),(.801,.12)],ice)
lathe('Dome',DOME,white)
ell('Trim',0,0,.706,.398,.254,.081,chrome,48)
ell('Touch',0,0,.719,.374,.241,.081,panel,48)
for dy in (-.044,0,.044):
    ell('Etch',-.018,dy,.798,.034,.006,.003,chrome,16)
ell('Bezel',0,-.815,.32,.046,.018,.046,charcoal)
ell('Lamp',0,-.83,.321,.031,.014,.031,berry)
box('Case',.837,0,.223,.025,.194,.085,.012,chrome)
box('Socket',.851,0,.223,.009,.163,.055,.004,panel)
box('Tab',.856,0,.223,.005,.119,.014,.002,ice)
for i in range(-5,6):
    a=i*.108
    o=box('Slot',.815*sin(a),.815*cos(a),.299,.031,.011,.090,.005,chrome)
    o.rotation_euler.z=-a
merge({'Lamp'})
export(16)
clear()
lathe('Rubber',[(0,0),(.27,0),(.301,.014),(.31,.048),(.301,.084),(.265,.096),(0,.096)],charcoal)
lathe('Disk',[(.28,.023),(.322,.03),(.326,.08),(.309,.102),(.27,.109)],yellow)
lathe('Body',TOY,storm)
lathe('Cap',[(.485,1.225),(.508,1.244),(.511,1.263),(.503,1.298),(.49,1.305)],panel)
lathe('Inset',[(.496,1.218),(.507,1.22),(.507,1.228),(.499,1.23)],chrome)
# Conform the white patch to the rounded outside, keeping it clear of the shell.
def radius(z):
    for (x1,z1),(x2,z2) in zip(TOY,TOY[1:]):
        if z1<=z<=z2: return x1+(x2-x1)*(z-z1)/(z2-z1)+.005
def patch(r,a):
    z=.661+.523*r*sin(a)
    theta=1.020*r*cos(a)
    return radius(z)*sin(theta),-radius(z)*cos(theta),z
pad=[patch(i/16,2*pi*j/72) for i in range(17) for j in range(72)]
faces=[(i*72+j,(i+1)*72+j,(i+1)*72+(j+1)%72,i*72+(j+1)%72) for i in range(16) for j in range(72)]
mesh('Belly',pad,faces,cream)
ell('Trim',0,-.515,.74,.173,.046,.173,charcoal)
ell('Band',0,-.55,.74,.146,.03,.146,ice)
# Named empty places the red signal button on an independent pivot.
bpy.ops.object.empty_add(type='PLAIN_AXES',location=(0,0,0))
p=bpy.context.object;p.name='Pulse'
b=ell('Button',0,-.574,.74,.128,.06,.128,berry)
b.parent=p
for s in (1,-1):
    coords=[(s*x,y,z) for y in(-.071,.071) for x,z in WING]
    faces=[(0,1,2,3),(4,5,6,7)]+[(i,i+4,(i+1)%4+4,(i+1)%4)for i in range(4)]
    bevel(mesh('Flipper',coords,faces,panel,False),.04)
    tip=box('Edging',s*.710,0,.325,.051,.145,.156,.021,yellow)
    tip.rotation_euler.y=s*.129
    ell('Pin',s*.555,-.063,.42,.024,.014,.024,ice,16)
    # Small toy eyes, inspired by the two white markings on the penguin hood.
    eye=ell('Eye',s*.134,-.425,1.47,.064,.034,.077,cream)
    eye.rotation_euler.z=s*.32; eye.rotation_euler.x=-.44
    ell('Iris',s*.136,-.457,1.484,.027,.014,.034,panel)
    ell('Highlight',s*.136+.008,-.468,1.497,.009,.007,.01,white,16)
for i in range(3):
    box('Tab',0,.495,.62+.076*i,.218,.041,.032,.014,chrome)
box('Tag',0,.496,.973,.253,.044,.089,.019,cyan)
merge({'Pulse','Button'})
export(17)

from profiles import CENTER,RX,RZ,WIDTH,HEIGHT,DEPTH,HINGE,rim

def axis(name,x,y,z):
    bpy.ops.object.empty_add(type='PLAIN_AXES',location=(x,y,z))
    p=bpy.context.object;p.name=name
    return p
def attach(o,p):
    o.parent=p
    o.matrix_parent_inverse=p.matrix_world.inverted()
    return o

def disc(name,x,y,z,r,depth,material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=(x,y,z),rotation=(pi/2,0,0))
    o=bpy.context.object
    o.name=name
    o.data.materials.append(material)
    return bevel(o,min(.012,depth*.21))
clear()
glass=mat('adcfec',.14)
glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.17
glass.surface_render_method='BLENDED'
indigo=mat('434566',.09,.03)
trace=mat('605550',.24,0,'ffcd84')
frame=mat('1e1c27',.205)
controls=set()
for s in (-1,1):
    x0=s*CENTER
    coords=[]; faces=[]
    for offset,y in [(.039,.043),(.043,-.044),(-.051,-.044),(-.051,.043)]:
        coords.extend([(x0+x,y,.431+z) for x,z in rim(RX+offset,RZ+offset)])
    for u in range(4):
        for j in range(80):
            k=(j+1)%80
            v=(u+1)%4
            faces.append((u*80+j,v*80+j,v*80+k,u*80+k))
    bevel(mesh('Specs',coords,faces,frame,False),.024)
    inner=[(x0+x,-.042,.431+z)for d in (.041,.056) for x,z in rim(RX-d,RZ-d)]
    mesh('Trace',inner,[(i,(i+1)%80,80+(i+1)%80,80+i)for i in range(80)],trace)
    lens=[(x0+x,.005,.431+z)for x,z in rim(RX-.047,RZ-.047)]
    lens.append((x0,-.015,.431))
    mesh('Lens',lens,[(80,j,(j+1)%80)for j in range(80)],glass)
    box('Joint',s*.994,0,.637,.182,.118,.184,.029,frame)
    disc('Pin',s*1.017,-.061,.635,.027,.012,chrome)
    arm=axis('HingeL' if s<0 else 'HingeR',s*HINGE,.081,.631)
    controls.add(arm.name)
    # Opening angle can be changed without deforming the lenses.
    for o in [box('Arm',s*HINGE,.599,.629,.082,1.079,.141,.035,frame),
              ell('Fastener',s*(HINGE+.04),.136,.63,.009,.026,.026,chrome),
              ell('Hook',s*HINGE,1.18,.52,.047,.36,.077,frame)]:
        if o.name.startswith('Hook'):o.rotation_euler.x=-.39
        attach(o,arm)
        controls.add(o.name)
box('Bridge',0,.001,.525,.262,.119,.134,.051,frame)
disc('Rim',.951,-.095,.69,.156,.117,chrome)
disc('Edge',.951,-.161,.69,.145,.024,ice)
disc('Front',.951,-.177,.69,.123,.019,panel)
ell('Optic',.951,-.181,.69,.092,.029,.092,indigo)
ell('Center',.951,-.204,.69,.07,.019,.07,panel)
ell('Catch',.922,-.223,.715,.017,.007,.017,white)
merge(controls)
export(18)
clear()
sheen=mat('c5c4d4',.29,.36)
face=mat('343443',.38)
lcd=mat('0e2438',.31,.08)
bright=mat('36dbf9',.25,.02,'34e4ff')
box('Main',0,0,.5*HEIGHT,WIDTH,DEPTH,HEIGHT,.16,sheen)
box('Back',0,.129,.937,.831,.086,1.671,.043,face)
box('Tab',0,0,1.896,.169,.114,.036,.012,chrome)
box('Sticker',.277,-.19,.783,.196,.017,.091,.008,cream)
box('Black',0,-.121,.95,.836,.12,1.725,.06,face)
box('Window',0,-.174,1.365,.729,.055,.826,.027,panel)
box('LCD',0,-.197,1.331,.601,.014,.606,.007,lcd)
box('Speaker',0,-.201,1.708,.208,.012,.033,.005,chrome)
box('Signal',.203,-.208,1.568,.096,.008,.033,.003,cyan)
for j in range(4):
    box('Line',-.253+.028*j,-.208,1.559,.016,.008,.011+.011*j,.003,cyan)
for j in range(-9,10):
    h=.03+.438*(1-abs(j)/10)**2.4*(.55+.45*(j%2==0))
    box('Wave',.028*j,-.21,1.295,.019,.01,h,.004,bright)
disc('Gasket',0,-.187,.596,.218,.031,panel)
disc('Controls',0,-.211,.596,.201,.025,charcoal)
for j in range(4):
    a=j*pi/2
    u=.152*cos(a)
    v=.596+.152*sin(a)
    nav=[(u+x*cos(a)-z*sin(a),-.229,v+z*cos(a)+x*sin(a))for x,z in ((.028,0),(-.019,.028),(-.019,-.028))]
    mesh('Nav',nav,[(0,1,2)],chrome,False)
disc('Inset',0,-.235,.596,.094,.03,panel)
p=axis('Talk',0,0,0)
button=disc('TalkButton',0,-.255,.596,.076,.038,berry)
button.parent=p
for s in (-1,1):
    box('Red',s*.49,0,1.442,.089,.126,.206,.026,berry)
    box('Black',s*.49,0,1.171,.075,.109,.165,.029,face)
    box('Toggle',s*.237,0,1.901,.181,.14,.101,.038,face)
for j in range(7):
    box('Rear',.06*(j-3),.174,1.317,.022,.011,.228,.004,panel)
box('Cover',0,.174,.603,.693,.015,.708,.007,charcoal)
box('Catch',0,.19,.917,.189,.023,.029,.009,chrome)
merge({'Talk','TalkButton'})
export(19)
