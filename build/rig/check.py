"""Run with Python 3 and NumPy to check final GLBs. Load Draco using codec.py."""
import sys
from pathlib import Path
import numpy as np
from codec import Reader

def check(path):
    reader=Reader(path)
    doc=reader.j
    skin=doc['skins'][0]
    joints=skin['joints']
    inv=reader.get(skin['inverseBindMatrices']).reshape(-1,4,4)
    offsets=[np.array(doc['nodes'][j]['translation']) for j in joints]
    for idx,j in enumerate(joints):
        for child in doc['nodes'][j].get('children',[]):
            offsets[child]+=offsets[idx]
        assert np.max(abs(inv[idx,3,:3]+offsets[idx]))<1e-6
    count=triangles=draws=0
    targets=[]
    influence=set()
    for mesh in doc['meshes']:
        names=mesh.get('extras',{}).get('targetNames',[])
        targets.extend(names)
        for prim in mesh['primitives']:
            a=reader.decode(prim)
            ids,w=a['JOINTS_0'],a['WEIGHTS_0']
            assert (w.sum(1)==65535).all()
            assert (ids[w==0]==0).all()
            assert ids.max()<len(joints)
            assert doc['accessors'][prim['attributes']['WEIGHTS_0']]['normalized']
            assert a['faces'].max()<len(ids)
            for array in a.values():
                assert np.isfinite(array).all()
            influence.update(ids[w>0].tolist())
            count+=len(ids)
            triangles+=len(a['faces'])
            draws+=1
            for name,target in zip(names,prim.get('targets',[])):
                delta=reader.get(target['POSITION'])
                assert delta.shape==a['POSITION'].shape and np.isfinite(delta).all()
                if name=='Blink':
                    assert mesh['name']=='Lids'
                    assert np.max(np.abs(delta[:,0]))<1e-6
                    assert (a['JOINTS_0'][:,0]==joints.index(next(i for i,b in enumerate(doc['nodes']) if b['name']=='HeadGroup'))).all()
    anim=[]
    for clip in doc['animations']:
        anim.append(clip['name'])
        for track in clip['channels']:
            sampler=clip['samplers'][track['sampler']]
            time=reader.get(sampler['input']).ravel()
            rot=reader.get(sampler['output'])
            assert (np.diff(time)>0).all() and len(time)==len(rot)
            if track['target']['path']=='translation':
                assert np.isfinite(rot).all() and np.max(abs(rot[[0,-1]]))<1e-7 and np.max(abs(rot))<.15
                continue
            assert np.max(abs(np.linalg.norm(rot,axis=1)-1))<2e-6
            q0=np.array(doc['nodes'][track['target']['node']].get('rotation',[0,0,0,1]))
            assert (abs(rot[[0,-1]]@q0)>1-2e-6).all()
            assert ((rot[:-1]*rot[1:]).sum(1)>.96).all()
    return dict(file=path.name,bytes=path.stat().st_size,vertices=count,triangles=triangles,
                primitives=draws,bones=len(joints),weighted=len(influence),clips=anim,morph=targets)

if __name__=='__main__':
    for name in ('wu','guga'):
        print(check(Path(sys.argv[1])/(name+'.glb')))
