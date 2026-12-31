"""Rebuild Gagadodo characters from the v15.1c neutral geometry (Y-up metres)."""
import argparse
from pathlib import Path
from collections import defaultdict
from scipy import sparse
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial.transform import Rotation as Rot
import numpy as np
from codec import Reader, Writer

def smooth(lo,hi,value):
    x=np.clip((value-lo)/(hi-lo),0,1)
    return x*x*(3-2*x)

def wu_skin(a):
    """Continuous shoulder and cuff masks. Weld UV splits only during relaxation."""
    x,y,z = a['POSITION'].T.astype('f8')
    x += .000426
    u=np.abs(x)
    # Preserve the existing separation of joined hoodie armpits as a boundary hint.
    isarm = ((a['JOINTS_0']>=6)&(a['JOINTS_0']<=11))
    prior = (isarm*a['WEIGHTS_0']).sum(1)
    sleeve = smooth(.109,.163,u)*smooth(.54,.60,y)*smooth(.96,.89,y)
    arm = np.maximum(prior*.88, sleeve)
    arm=np.where((u>.157)&(y>.55)&(y<.925),1.,arm)
    arm=np.where((u>.128)&(y>.55)&(y<.748),prior,arm)
    arm=np.where((u>.203)&(y>.55),1.,arm)
    elbow=smooth(-.051,.065, .65*(u-.224)-.66*(y-.73)+.30*(z+.026))
    wrist=smooth(-.021,.025, .67*(u-.314)-.59*(y-.657)+.45*(z-.02))
    clav=smooth(.09,.14,u)*(1-smooth(.123,.17,u))*smooth(.755,.858,y)
    pelvis=smooth(.49,.645,y)
    spine=smooth(.626,.734,y)
    chest=smooth(.72,.849,y)
    # Keep the hood on the chest. The neck has a separate, recessed collar.
    neck=smooth(.928,.987,y)*(1-smooth(.044,.082,u))*smooth(-.098,-.056,z)
    head=smooth(.969,1.015,y)
    neck=np.maximum(neck,head)
    core=1-arm
    w=dict(Hips=core*pelvis*(1-spine), Spine=core*spine*(1-chest),
           Chest=core*chest*(1-neck), Neck=core*neck*(1-head), Head=core*head)
    knee=smooth(.279,.395,y)
    ankle=smooth(.054,.115,y)
    for side,sg in [('L',1),('R',-1)]:
        s = (x*sg>=0)
        leg=s*(1-pelvis)*core
        w['Thigh.'+side]=leg*knee
        w['Shin.'+side]=leg*(1-knee)*ankle
        w['Foot.'+side]=leg*(1-ankle)
        w['Shoulder.'+side]=s*arm*(1-elbow)*clav
        w['UpperArm.'+side]=s*arm*(1-elbow)*(1-clav)
        w['Forearm.'+side]=s*arm*elbow*(1-wrist)
        w['Hand.'+side]=s*arm*wrist
    _,ids = np.unique(a['POSITION'].round(5),axis=0,return_inverse=True)
    ids=ids.ravel()
    n=int(ids.max())+1
    tri=ids[a['faces']]
    row,col=tri.ravel(),np.roll(tri,1,axis=1).ravel()
    adj=sparse.coo_matrix((np.ones(len(row)),(row,col)),shape=(n,n)).tocsr()
    adj=adj+adj.T
    adj.data[:]=1
    adj=sparse.diags(1/np.maximum(np.asarray(adj.sum(1)).ravel(),1)) @ adj
    masks=np.stack(list(w.values()),axis=1)
    base=np.zeros((n,len(w)))
    np.add.at(base,ids,masks)
    base/=np.bincount(ids)[:,None]
    sm=base
    for _ in range(12):
        sm=.08*base+.30*sm+.62*(adj@sm)
    return dict(zip(w,sm[ids].T))

def wu_bones():
    b={'Root':(None,[0,0,0]),'Hips':('Root',[0,.636,-.035]),
       'Spine':('Hips',[0,.708,-.036]),'Chest':('Spine',[0,.793,-.038]),
       'Neck':('Chest',[0,.949,-.036]),'Head':('Neck',[0,1.003,-.032])}
    for side,s in [('L',1),('R',-1)]:
        b['Shoulder.'+side]='Chest',[s*.048,.895,-.049]
        b['UpperArm.'+side]='Shoulder.'+side,[s*.124,.882,-.047]
        b['Forearm.'+side]='UpperArm.'+side,[s*.226,.732,-.026]
        b['Hand.'+side]='Forearm.'+side,[s*.318,.656,.023]
        b['Thigh.'+side]='Hips',[s*.07,.603,-.036]
        b['Shin.'+side]='Thigh.'+side,[s*.07,.335,-.033]
        b['Foot.'+side]='Shin.'+side,[s*.07,.085,-.052]
    return b

def guga_skin(mi,a):
    x,y,z=a['POSITION'].T
    one=np.ones_like(x)
    if mi==0:
        body=smooth(.18,.48,y)
        return dict(BodyGroup=body,FeetGroup=1-body)
    if mi==2:
        return dict(FootLeft=(x<0)*one,FootRight=(x>=0)*one)
    if mi in (4,6):
        side='Left' if mi==4 else 'Right'
        d=.53*(abs(x)-.54)-.83*(y-1.758)
        root=.20*(1-smooth(-.12,.15,d))
        tip=.74*smooth(.46,.96,d)
        return {'BodyGroup':root, side+'Fin':1-root-tip,side+'Tip':tip}
    if mi==7:
        tail=smooth(-.32,-.9,z)
        return dict(BodyGroup=1-tail,TailGroup=tail)
    return dict(HeadGroup=one)

def guga_bones():
    b={'Root':(None,[0,0,0]),'BodyGroup':('Root',[0,.339,0]),
       'HeadGroup':('BodyGroup',[0,2.094,-.02]),
       'TailGroup':('BodyGroup',[0,.593,-.531]),'FeetGroup':('Root',[0,.222,0])}
    for side,s in [('Left',-1),('Right',1)]:
        b[side+'Fin']='BodyGroup',[s*.557,1.728,.026]
        b[side+'Tip']=side+'Fin',[s*.908,1.201,.037]
        b['Foot'+side]='FeetGroup',[s*.392,.221,.041]
    return b

def bind(data,weights,bones):
    keys=list(bones)
    w=np.stack([np.maximum(0,v) for v in weights.values()],axis=1)
    ids=np.array([keys.index(k) for k in weights],np.uint8)
    top=np.argsort(-w,axis=1)[:,:4]
    w=np.take_along_axis(w,top,axis=1)
    assert (w.sum(1)>.01).all()
    w=w/w.sum(1,keepdims=True)
    # Use normalized unsigned shorts and retain exactly one unit
    # of total weight after decoding, including at UV splits and cuffs.
    raw=w*65535
    quant=np.floor(raw)
    rank=np.argsort(np.argsort(-(raw-quant),axis=1),axis=1)
    quant+=(rank<(65535-quant.sum(1,keepdims=True)))
    w=quant/65535
    extra=4-w.shape[1]
    data['JOINTS_0']=np.pad(np.where(w>1e-7,ids[top],0),((0,0),(0,extra))).astype('u1')
    data['WEIGHTS_0']=np.pad(quant,((0,0),(0,extra))).astype('u2')

def skeleton(dst,bones):
    names=list(bones)
    inv=[]
    for k,(parent,pos) in bones.items():
        node=dict(name=k)
        origin=np.zeros(3)
        if parent:
            origin=np.asarray(bones[parent][1])
            dst.j['nodes'][names.index(parent)].setdefault('children',[]).append(names.index(k))
        else:
            dst.j['scenes'][0]['nodes'].append(names.index(k))
        node['translation']=(np.array(pos)-origin).tolist()
        dst.j['nodes'].append(node)
        mat=np.eye(4)
        mat[3,:3]=-np.array(pos)
        inv.append(mat.ravel())
    dst.j['skins'].append(dict(name='Character',skeleton=0,joints=list(range(len(bones))),
                              inverseBindMatrices=dst.accessor(np.array(inv,'f4'))))

def merge(parts):
    assert len({tuple(sorted(a)) for a in parts})==1
    offsets=np.cumsum([0]+[len(a['POSITION']) for a in parts])
    assert offsets[-1]<65535
    out={k:np.concatenate([a[k] for a in parts]) for k in parts[0] if k!='faces'}
    out['faces']=np.vstack([a['faces'].astype(int)+offsets[i] for i,a in enumerate(parts)]).astype('u2')
    return out

def expressions(a):
    """Lift just the corners of the mouth. Blink never moves facial skin."""
    x,y,z=a['POSITION'].T
    rad=np.exp(-((abs(x)-.115)/.082)**2 - ((y-2.33)/.066)**2)*smooth(.69,.84,z)
    delta=np.zeros_like(a['POSITION'])
    delta[:,0]=rad*np.sign(x)*.013
    delta[:,1]=rad*.025
    delta[rad<.012]=0
    return dict(Smile=dict(POSITION=delta))

def lids(face):
    """Upper/lower eyelid strips and a curved lash rim on each eye.
    The eyes keep their own normals and UVs throughout. Eyelid rows grow
    towards each other without pinching triangles on the cheek surface.
    """
    p=face['POSITION']
    valid=(p[:,2]>.45)&(p[:,1]>2.25)&(p[:,1]<3.02)
    field=LinearNDInterpolator(p[valid,:2],np.c_[p[valid,2], face['NORMAL'][valid]])
    vs,ns,uvs,targets,nd,faces,colors=[],[],[],[],[],[],[]
    # Two half-lids each, separate lash strip. Normals follow the original
    # cheek contour in both poses to avoid the dark, pinched blink artefact.
    for side in [-1,1]:
        for kind in ['top','bottom','lash']:
            start=len(vs)
            nx=36
            ny=11 if kind=='top' else (6 if kind=='bottom' else 2)
            for iy,t in enumerate(np.linspace(0,1,ny+1)):
                for ix,s in enumerate(np.linspace(-1,1,nx+1)):
                    x=side*(.365+.278*s)
                    tip=np.sqrt(max(0,1-s*s))
                    seam=2.535+.046*s*s+.011*s
                    top=2.928-.055*s*s
                    bottom=2.405+.029*s*s
                    if kind=='top': y0=top-t*.014; y1=top+(seam-top)*t
                    elif kind=='bottom':y0=bottom+t*.003; y1=bottom+(seam+.005-bottom)*t
                    else:
                        y0=top-.014-.022*t*tip
                        y1=seam+.001-(t-.5)*.031*tip
                    z0,*n0=field(x,y0)
                    z1,*n1=field(x,y1)
                    assert np.isfinite([z0,z1]).all()
                    rim=kind=='lash'
                    # At rest all surfaces are tucked under the bangs or cheek.
                    h=1 if rim else t
                    z0+=-.002
                    feather=smooth(-1,-.71,s)*smooth(1,.92,s)
                    bias=.021 if kind=='bottom' else .016
                    z1+=.003+(bias*smooth(0,.39,h)+(.012 if rim else 0))
                    vs.append([x,y0,z0])
                    ns.append(n0)
                    nd.append(np.array(n1)-n0)
                    targets.append([0,y1-y0,z1-z0])
                    # Sample the skin between the eyes, avoiding iris/eyebrow AO.
                    uu=348+side*(6+6*(1+s))
                    vv=290+28*h
                    uvs.append([uu/1774,vv/887])
                    color=(.032,.013,.010,1.) if rim else (1.,1.-.045*(1-h),1.-.06*(1-h),1.)
                    colors.append((*color[:3],feather*smooth(0,.42,h)))
                    if iy and ix:
                        i=start+iy*(nx+1)+ix
                        tri=[[i-nx-2,i-nx-1,i],[i-nx-2,i,i-1]]
                        if (side>0)==(kind!='bottom'): tri=[tr[::-1] for tr in tri]
                        faces.extend(tri)
    data=dict(POSITION=np.array(vs,'f4'),NORMAL=np.array(ns,'f4'),TEXCOORD_0=np.array(uvs,'f4'),
              COLOR_0=np.rint(np.array(colors)*65535).astype('u2'),faces=np.array(faces,'u2'))
    return data,dict(Blink=dict(POSITION=np.array(targets,'f4'),NORMAL=np.array(nd,'f4')))

def collar():
    """Fitted dark inner cuff between the moving hood and body shell."""
    pts, normals, faces=[],[],[]
    n=48
    for row,(height,rad,slope) in enumerate([
        (1.962,.49,-.25),(2.016,.545,-.21),(2.067,.563,-.12),
        (2.15,.567,.18),(2.24,.517,.31)]):
        for i,angle in enumerate(np.arange(n)*2*np.pi/n):
            sn,cs=np.sin(angle),np.cos(angle)
            pts.append([sn*rad,height,cs*rad*.90-.028])
            norm=np.array([sn,slope,cs/.90])
            normals.append(norm/np.linalg.norm(norm))
            if row:
                a,b=row*n+i,row*n+(i+1)%n
                faces.extend([[a-n,b-n,b],[a-n,b,a]])
    pos=np.asarray(pts,'f4')
    col=np.tile([925,866,1414,65535],(len(pos),1)).astype('u2')
    wt=smooth(1.98,2.195,pos[:,1])
    return (dict(POSITION=pos,NORMAL=np.asarray(normals,'f4'),
                COLOR_0=col,faces=np.asarray(faces,'u2')),
            dict(BodyGroup=1-wt,HeadGroup=wt))

def guga(src,dst):
    groups=defaultdict(list)
    # Bake opaque colour factors into vertex colours. Keep glass, metal and
    # emissive details separate to preserve specular and transparency.
    for mi,m in enumerate(src.j['meshes']):
        for p in m['primitives']:
            a=src.decode(p)
            mat=p['material']
            if mi==5: face=a; continue
            if mi==1: brow=a; brow_delta=src.get(p['targets'][0]['POSITION']); continue
            if mat in (8,9,26,27,28):
                key=mat
            else:
                key='Metal' if mat in (4,29,30) else 'Satin' if mat in (5,6,7,11,12,21,22,23,24,25) else 'Fabric'
                factor=src.j['materials'][mat]['pbrMetallicRoughness']['baseColorFactor']
                a['COLOR_0']=np.clip(np.rint(a['COLOR_0']*np.array(factor)),0,65535).astype('u2')
            groups[key].append((a,guga_skin(mi,a)))
    groups['Fabric'].append(collar())
    eyes,morph=lids(face)
    bones=guga_bones()
    skeleton(dst,bones)
    for key,items in groups.items():
        if isinstance(key,int):
            material=src.j['materials'][key]
        else:
            rough,metal={'Fabric':(.70,0),'Satin':(.45,0),'Metal':(.29,.58)}[key]
            material=dict(name=key,doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=metal,roughnessFactor=rough))
        i=len(dst.j['materials'])
        dst.j['materials'].append(material)
        for data,w in items: bind(data,w,bones)
        dst.add('Plush_'+str(key),merge([a for a,_ in items]),i)
    i=len(dst.j['materials'])
    dst.j['materials'] += [src.j['materials'][31],src.j['materials'][10]]
    for data in (eyes,face,brow):bind(data,guga_skin(5,data),bones)
    dst.add('Portrait',face,i,expressions(face))
    dst.j['materials'].append(dict(src.j['materials'][31],name='Blink',alphaMode='BLEND'))
    dst.add('Lids',eyes,i+2,morph)
    dst.add('Brow',brow,i+1,dict(Lift=dict(POSITION=brow_delta)))
    return bones

def wu(src,dst):
    a=src.decode(src.j['meshes'][0]['primitives'][0])
    weights=wu_skin(a)
    bones=wu_bones()
    skeleton(dst,bones)
    bind(a,weights,bones)
    dst.j['materials']=src.j['materials']
    dst.add('WuBody',a,0)
    return bones

def rotation(x=0,y=0,z=0):
    return Rot.from_euler('xyz',[x,y,z],degrees=True)

def pulse(t,a,b,c,d):
    return smooth(a,b,t)*(1-smooth(c,d,t))

def wu_pose(action,t,phase):
    """Character-space pitch and opening angles for each arm. All secondary
    movements are delayed and recover before the next neutral pose."""
    A=pulse(t,.015,.29,.64,.995)
    B=pulse(t,.06,.36,.59,.966)
    beat=np.sin(phase)
    bow=A if action=='Bow' else 0
    nod=B if action=='Nod' else 0
    show=A if action=='Show' else 0
    look=A if action=='Look' else 0
    wave=A if action=='Wave' else 0
    # Preparation, follow-through and recovery are offset for the hand and head.
    rest=pulse(t,.015,.26,.70,.985) if action=='Relax' else 0
    watch=pulse(t,.04,.32,.60,.975) if action=='Survey' else 0
    shift=(smooth(.00,.38,t)-smooth(.60,1,t)) if action=='Welcome' else 0
    if action=='Welcome':
        bow=pulse(t,.04,.21,.255,.51)*.64
        show=pulse(t,.23,.50,.68,.99)*.94
        nod=.35*pulse(t,.48,.58,.60,.79)
    if action=='Explain':
        show=pulse(t,.012,.28,.64,.996)
        nod=.49*pulse(t,.26,.39,.41,.63)
        look=.58*pulse(t,.04,.29,.41,.62)
    if action=='Survey':
        look=pulse(t,.09,.3,.41,.61)-.74*pulse(t,.38,.60,.68,.96)
    # Subtle breathing, still feet and quiet weight shifts.
    pose={
        'Spine':rotation(.45*beat+5.6*bow,-2*show, .25*beat+.9*wave),
        'Chest':rotation(-.65*beat+5.4*bow,-5*show-3*look, -.18*beat),
        'Neck':rotation(2.7*bow+3*nod,-5*look, .5*wave),
        'Head':rotation(-.48*beat+5.8*bow+8.3*nod+1.7*show+1.2*look,
                        .9*beat+3.5*show-14*look, .35*beat-2*wave+2*look)}
    pose['Spine']=rotation(0,3*rest,-2.9*rest+1.2*watch)*pose['Spine']
    pose['Chest']=rotation(-1.4*rest,4.4*rest+1.8*watch,.7*rest-.95*watch)*pose['Chest']
    pose['Head']=rotation(-3.2*watch+1.6*rest,-8*rest-1.6*shift,1.4*rest-.9*watch)*pose['Head']
    for side,s in [('R',-1),('L',1)]:
        w=wave if side=='R' else 0
        v=show if side=='R' else 0
        flourish=(np.sin((t-.30)*np.pi*8)*pulse(t,.24,.37,.59,.72)
                  if w else 0)
        # Rotation from the supplied A-pose to the local hanging axis.
        upperRest=rotation(6.6)*rotation(z=-s*34.2)
        foreRest=rotation(22.3)*rotation(z=-s*50.4)
        handRest=rotation(17.2)*rotation(z=-s*32.4)
        shoulder=rotation(.2*beat,-s*(4*w+6*v),s*(3.5*w+1.4*v+.3*beat))
        upper=rotation(-6-5*w-6*v+7.2*bow+.8*beat,0,s*(18+18*w+8*v))*upperRest
        foreAngle=-11-126*w-66*v+10*bow+.6*beat
        # Pitch about X raises the forearm. A small wrist turn follows.
        fore=rotation(y=s*36*v)*rotation(z=s*(5-9*w+8*v+4*flourish))*rotation(foreAngle)*rotation(y=s*(-53*w+59*v))*foreRest
        hand=rotation(y=s*36*v)*rotation(z=s*(4-8*w+7*v+14*flourish))*rotation(foreAngle-20*w-4*v)*rotation(y=s*(-69*w+64*v))*handRest
        # The source hoodie is a closed mesh. Settle the hand against the pocket edge.
        r=rest if side=='R' else 0
        if r:
            shoulder=rotation(1.4*r,0,.8*r)*shoulder
            upper=rotation(6*r,0,-1.5*r)*upper
            fore=rotation(-26*r,0,34*r)*fore
            hand=rotation(-18*r,11*r,27*r)*hand
        else:
            sway=(1.25*rest-2.0*look-1.25*shift)*s
            upper=rotation(sway)*upper
            fore=rotation(sway*1.3)*fore
            hand=rotation(sway*1.45)*hand
        pose['Shoulder.'+side]=shoulder
        pose['UpperArm.'+side]=shoulder.inv()*upper
        pose['Forearm.'+side]=upper.inv()*fore
        pose['Hand.'+side]=fore.inv()*hand
    return pose

def guga_pose(action,t,phase):
    a=pulse(t,0,.3,.63,1)
    b=pulse(t,.045,.34,.65,.985)
    beat=np.sin(phase)
    bow=a if action=='Bow' else 0
    nod=b if action=='Nod' else 0
    wave=a if action=='Wave' else 0
    show=a if action=='Show' else 0
    look=b if action=='Look' else 0
    cheer=a if action=='Cheer' else 0
    spin=smooth(0,1,t) if action=='Spin' else 0
    peek=pulse(t,.03,.29,.54,.97) if action=='Peek' else 0
    sway=np.sin(phase*2)*a if action=='Waddle' else 0
    flap=np.sin(phase*3)*a if action in ('Hop','Welcome') else 0
    spring=pulse(t,.04,.15,.16,.30)-.4*pulse(t,.23,.33,.44,.54)+.6*pulse(t,.46,.54,.55,.68) if action in ('Welcome','Hop') else 0
    if action=='Welcome': wave=pulse(t,.22,.44,.72,.99)
    if action=='Hop':cheer=.78*a
    if action=='Peek':look=b
    wiggle=np.sin((t-.26)*np.pi*9)*pulse(t,.22,.32,.65,.77)
    rebound=wiggle*cheer
    pose={'Root':rotation(y=360*spin),
        'BodyGroup':rotation(.65*beat+7*bow+1.9*nod-2.2*cheer+1.5*rebound,
                            1*beat-5*show-3*look,.65*beat-3.4*wave+2*show+1.8*rebound),
        'HeadGroup':rotation(-.65*beat+5.4*bow+7.9*nod+2.5*look-2*cheer,
                            1.5*beat-12*look-6*show, .7*beat+5.9*wave+4*look-2*rebound),
        'TailGroup':rotation(1.4*beat+6*cheer,4.5*beat+4*wave+4*rebound)}
    pose['BodyGroup']=rotation(5*spring+1.4*peek,-2.1*sway,3.1*sway+2.2*peek)*pose['BodyGroup']
    pose['HeadGroup']=rotation(-1.9*spring-4*peek,3.7*sway,7.5*peek-2.1*sway+2.1*flap)*pose['HeadGroup']
    pose['TailGroup']=rotation(8*flap,12*sway+11*peek)*pose['TailGroup']
    for side,s in [('Left',-1),('Right',1)]:
        w=wave if s==-1 else 0
        v=show if s==-1 else 0
        pose[side+'Fin']=rotation(-8-10*w-14*v+6.5*bow-5*cheer,0,
               s*(-4+1.5*beat+9*flap+7*peek+5*s*sway+w*(65+11*wiggle)+v*45+55*cheer+7*rebound))
        pose[side+'Tip']=rotation(0,0,s*(1*beat+4*flap+2*peek+4*rebound+4*w*wiggle))
    return pose

def animations(dst,bones,kind):
    durations=dict(Idle=5.2,Wave=2.48,Bow=2.16,Nod=1.38,Show=2.64,Look=2.24)
    if kind=='guga': durations.update(Cheer=2.32,Spin=2.18,Welcome=2.28,Hop=1.47,Peek=2.13,Waddle=3.18)
    else: durations.update(Welcome=2.82,Relax=5.12,Survey=4.45,Explain=2.95)
    pose_fn=wu_pose if kind=='wu' else guga_pose
    for action,duration in durations.items():
        count=round(duration*24)+1
        ts=np.linspace(0,1,count)
        tracks=defaultdict(list)
        for t in ts:
            for k,r in pose_fn(action,t,t*np.pi*2).items():
                q=r.as_quat()
                if tracks[k] and np.dot(q,tracks[k][-1])<0: q=-q
                tracks[k].append(q)
        clip=dict(name=action,channels=[],samplers=[])
        tIdx=dst.accessor(np.array(ts*duration,'f4'),bounds=True)
        for k,qs in tracks.items():
            qs=np.array(qs,'f4')
            if np.max(np.abs(qs[:,:3]))<1e-6:continue
            if action=='Idle': dst.j['nodes'][list(bones).index(k)]['rotation']=qs[0].tolist()
            idx=dst.accessor(qs)
            channel=dict(sampler=len(clip['samplers']),target=dict(node=list(bones).index(k),path='rotation'))
            clip['channels'].append(channel)
            clip['samplers'].append(dict(input=tIdx,output=idx,interpolation='LINEAR'))
        if kind=='guga' and action in ('Welcome','Hop'):
            # A short ballistic arc and a much smaller rebound. Feet follow the root.
            def hop(t,lo,hi):
                k=np.clip((t-lo)/(hi-lo),0,1)
                return 4*k*(1-k)
            path=np.array([[0,.142*hop(t,.19,.495)+.036*hop(t,.54,.673),0] for t in ts],'f4')
            clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=0,path='translation')))
            clip['samplers'].append(dict(input=tIdx,output=dst.accessor(path),interpolation='LINEAR'))
        dst.j['animations'].append(clip)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('source',type=Path,help='v15.1c web/models')
    parser.add_argument('output',type=Path,help='destination web/models')
    args=parser.parse_args()
    assert args.source.resolve()!=args.output.resolve()
    args.output.mkdir(parents=True,exist_ok=True)
    for name,fn in [('wu',wu),('guga',guga)]:
        src=Reader(args.source/(name+'.glb'))
        dst=Writer(src)
        bones=fn(src,dst)
        animations(dst,bones,name)
        dst.write(args.output/(name+'.glb'))

if __name__=='__main__':main()
