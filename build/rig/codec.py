"""GLB IO for the two supplied assets. Uses Blender's bundled Draco bridge."""
from ctypes import CDLL, c_char_p as S, c_uint32 as U, c_uint64 as L, c_void_p as P, c_bool as B, c_size_t as I, create_string_buffer
from pathlib import Path
import json, os, struct
import numpy as np

def load_bridge():
    if 'DRACO_BRIDGE' in os.environ:
        file = os.environ['DRACO_BRIDGE']
    else:
        base = Path('/Applications/Blender.app/Contents/Resources')
        CDLL(str(base / 'lib/libdraco.dylib'))
        file = next(base.glob('*/scripts/addons_core/io_scene_gltf2/libbf_intern_draco_bridge.dylib'))
    lib = CDLL(str(file))
    def fn(name, ret, *args):
        f = getattr(lib, name)
        f.argtypes, f.restype = list(args), ret
    fn('decoderCreate', P)
    fn('decoderDecode', B, P,P,I)
    fn('decoderRelease',None,P)
    fn('decoderReadAttribute', B,P,U,I,S)
    fn('decoderGetAttributeByteLength',I,P,U)
    fn('decoderCopyAttribute',None,P,U,P)
    fn('decoderReadIndices', B,P,I)
    fn('decoderGetIndicesByteLength',I,P)
    fn('decoderCopyIndices',None,P,P)
    fn('encoderCreate', P,U)
    fn('encoderRelease',None,P)
    fn('encoderSetCompressionLevel',None,P,U)
    fn('encoderSetQuantizationBits',None,P,U,U,U,U,U)
    fn('encoderSetIndices',None,P,I,U,P)
    fn('encoderSetAttribute',U,P,S,I,S,P,B)
    fn('encoderEncode',B,P,B)
    fn('encoderGetEncodedVertexCount',U,P)
    fn('encoderGetEncodedIndexCount',U,P)
    fn('encoderGetByteLength',L,P)
    fn('encoderCopy',None,P,P)
    return lib
lib = load_bridge()
types = {5126:'f4',5123:'u2',5125:'u4',5121:'u1'}
dims = {'SCALAR':1, 'VEC2':2, 'VEC3':3, 'VEC4':4, 'MAT4':16}
ext = 'KHR_draco_mesh_compression'

class Reader:
    def __init__(self,path):
        data = Path(path).read_bytes()
        n = struct.unpack_from('<I',data,12)[0]
        self.j = json.loads(data[20:20+n])
        self.buf = data[28+n:]
    def view(self,i):
        v = self.j['bufferViews'][i]
        a = v.get('byteOffset',0)
        return self.buf[a:a+v['byteLength']]
    def get(self,idx):
        acc = self.j['accessors'][idx]
        n, c, dt = acc['count'], dims[acc['type']], types[acc['componentType']]
        def read(v,num,size,dtype):
            return np.frombuffer(self.view(v['bufferView']),dtype,num*size,v.get('byteOffset',0)).reshape(num,size)
        arr = read(acc,n,c,dt).copy() if 'bufferView' in acc else np.zeros((n,c),dt)
        if 'sparse' in acc:
            s = acc['sparse']
            ids = read(s['indices'],s['count'],1,types[s['indices']['componentType']]).ravel()
            arr[ids] = read(s['values'],s['count'],c,dt)
        return arr
    def decode(self,p):
        dec = lib.decoderCreate()
        info = p['extensions'][ext]
        data = self.view(info['bufferView'])
        assert lib.decoderDecode(dec, data, len(data))
        out = {}
        try:
            for name,i in info['attributes'].items():
                a = self.j['accessors'][p['attributes'][name]]
                comp = a['componentType']
                assert lib.decoderReadAttribute(dec, i, comp, a['type'].encode())
                arr = np.empty((a['count'],dims[a['type']]), types[comp])
                assert arr.nbytes == lib.decoderGetAttributeByteLength(dec, i)
                lib.decoderCopyAttribute(dec,i,arr.ctypes.data)
                out[name] = arr
            a = self.j['accessors'][p['indices']]
            assert lib.decoderReadIndices(dec, a['componentType'])
            arr = np.empty(a['count'], types[a['componentType']])
            assert arr.nbytes == lib.decoderGetIndicesByteLength(dec)
            lib.decoderCopyIndices(dec,arr.ctypes.data)
            out['faces'] = arr.reshape(-1,3)
        finally:
            lib.decoderRelease(dec)
        return out

class Writer:
    def __init__(self, original):
        self.j = dict(asset=dict(version='2.0',generator='Gagadodo rig tools'),scene=0,
                      scenes=[dict(nodes=[])], nodes=[], meshes=[], materials=[],
                      skins=[], animations=[], accessors=[], bufferViews=[], buffers=[],
                      extensionsUsed=original.j['extensionsUsed'],extensionsRequired=[ext])
        self.buf = bytearray()
        for k in ('samplers','textures','images'):
            self.j[k] = [a.copy() for a in original.j[k]]
        for a in self.j['images']:
            a['bufferView'] = self.view(original.view(a['bufferView']))
    def view(self,data):
        i = len(self.j['bufferViews'])
        self.j['bufferViews'].append(dict(buffer=0,byteOffset=len(self.buf),byteLength=len(data)))
        self.buf += data
        self.buf += bytes((-len(self.buf))%4)
        return i
    def accessor(self,arr,*,mode='direct',bounds=False):
        arr = np.ascontiguousarray(arr)
        dims_inv = {v:k for k,v in dims.items()}
        comp = {v:k for k,v in types.items()}[arr.dtype.str[1:]]
        arr = arr.reshape(len(arr),-1)
        item = dict(type=dims_inv[arr.shape[1]],componentType=comp,count=len(arr))
        if bounds:
            item.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        if mode=='direct':
            item['bufferView'] = self.view(arr.tobytes())
        if mode=='sparse':
            ids = np.flatnonzero((arr!=0).any(1)).astype(np.uint16)
            if len(ids):
                item['sparse'] = dict(count=len(ids),
                    indices=dict(bufferView=self.view(ids.tobytes()),componentType=5123),
                    values=dict(bufferView=self.view(arr[ids].tobytes())))
        i = len(self.j['accessors'])
        self.j['accessors'].append(item)
        return i
    def encode(self,a,material,morphs):
        a = {k:np.ascontiguousarray(v) for k,v in a.items()}
        count = len(a['POSITION'])
        enc = lib.encoderCreate(count)
        try:
            pa, ids = {},{}
            faces = a.pop('faces').ravel()
            for key,arr in a.items():
                idx = self.accessor(arr,mode='encoded',bounds=key=='POSITION')
                acc = self.j['accessors'][idx]
                norm = key in ('COLOR_0','WEIGHTS_0') and acc['componentType']!=5126
                if norm: acc['normalized']=True
                pa[key] = idx
                ids[key] = lib.encoderSetAttribute(enc,key.encode(),acc['componentType'],
                         acc['type'].encode(),arr.ctypes.data,norm)
            i = self.accessor(faces,mode='encoded')
            lib.encoderSetIndices(enc,self.j['accessors'][i]['componentType'],len(faces),faces.ctypes.data)
            lib.encoderSetCompressionLevel(enc,7)
            lib.encoderSetQuantizationBits(enc,15,11,13,12,13)
            assert lib.encoderEncode(enc,bool(morphs))
            assert not morphs or count==lib.encoderGetEncodedVertexCount(enc)
            self.j['accessors'][i]['count']=lib.encoderGetEncodedIndexCount(enc)
            for idx in pa.values():self.j['accessors'][idx]['count']=lib.encoderGetEncodedVertexCount(enc)
            raw = create_string_buffer(lib.encoderGetByteLength(enc))
            lib.encoderCopy(enc,raw)
            return dict(attributes=pa,material=material,indices=i,extensions={
                 ext:dict(bufferView=self.view(raw.raw),attributes=ids)})
        finally:
            lib.encoderRelease(enc)
    def add(self, name, data, material, morphs=None):
        i = len(self.j['meshes'])
        p = self.encode(data,material,morphs)
        m = dict(name=name,primitives=[p])
        if morphs:
            m['weights']=[0.0]*len(morphs)
            m['extras']=dict(targetNames=list(morphs))
            p['targets'] = [{k:self.accessor(np.array(v,'f4'),mode='sparse',bounds=k=='POSITION')
                             for k,v in attrs.items()} for attrs in morphs.values()]
        self.j['meshes'].append(m)
        self.j['scenes'][0]['nodes'].append(len(self.j['nodes']))
        self.j['nodes'].append(dict(name=name,mesh=i,skin=0))
    def write(self,path):
        self.j['buffers']=[dict(byteLength=len(self.buf))]
        info = json.dumps(self.j, ensure_ascii=False,separators=(',',':')).encode('utf8')
        info += b' '*((-len(info))%4)
        data = struct.pack('<4sIII4s',b'glTF',2,28+len(info)+len(self.buf),len(info),b'JSON')+info
        data += struct.pack('<I4s',len(self.buf),b'BIN\0')+self.buf
        Path(path).write_bytes(data)
