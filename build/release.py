#!/usr/bin/env python3
"""Verify the public tree, refresh the offline shell and produce a self-contained release."""
import argparse, json, re, subprocess, sys, zipfile, zlib, struct
from datetime import date
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parent.parent
WEB=ROOT/'web'

def require(ok, msg):
    if not ok: raise SystemExit(msg)

def local(url):
    url=urlsplit(url)
    if url.netloc or not url.path.startswith('/'):return
    f=WEB/url.path.lstrip('/')
    if f.is_dir(): f=f/'index.html'
    require(f.is_file() and f.stat().st_size>0, '缺少资源 '+str(f))

class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for k,v in attrs:
            if k in ('src','href') and v:local(v)

def verify():
    subprocess.run([sys.executable,'-B',str(ROOT/'build/catalog/update.py'),'--check'],check=True)
    subprocess.run([sys.executable,'-B',str(ROOT/'build/catalog/test_catalog.py')],check=True)
    data=lambda name: json.loads((WEB/'data'/name).read_text(encoding='utf-8'))
    items=data('inventions.json')
    videos=data('videos.json')
    messages=data('messages.json')
    translations=data('titles.json')
    keys={v['id'] for v in videos}
    require(not (set(translations)-keys),'请移除未公开作品的标题')
    require(len(keys)==len(videos),'作品编号有重复')
    require(len({r['id'] for r in items})==len(items),'展品编号有重复')
    require(isinstance(messages,list) and len(messages)>=1,'留言板至少保留一条留言')
    for m in messages:
        require(m.get('id') and m.get('name') and m.get('text'),'检查留言字段')
        require(str(m['text']).count('|')==3,'检查留言四语格式 '+str(m.get('id')))
        if m.get('avatar'):local(m['avatar'])
    require(len(data('lab-i18n.json'))==len(items),'检查多语发明文案数量')
    for i in items:
        for k in ['model','scene','views','poster']:local(i[k])
        require(not i.get('bvid') or i['bvid'] in keys, '检查展品关联影片 '+i['id'])
    for a in data('playlist.json'):local(a['file'])
    for f in WEB.rglob('*.html'):
        s=f.read_text(encoding='utf-8')
        head=s.split('</head>')[0]
        require('<title>嘎嘎多多官方网站</title>' in head, '检查网页标题 '+str(f))
        require(not re.search('吴锦源|Ryan Wu|作品集',head,re.I),'检查公开元数据 '+str(f))
        Links().feed(s)
    require('noindex' in (WEB/'_headers').read_text(encoding='utf-8'),'缺少索引控制')
    for f in (WEB/'models').rglob('*.glb'):
        d=f.read_bytes()
        require(d[:4]==b'glTF' and int.from_bytes(d[8:12],'little')==len(d),'损坏的 GLB '+f.name)
        if f.stem in ['wu','guga']:
            n=struct.unpack_from('<I',d,12)[0]
            doc=json.loads(d[20:20+n])
            require(len(doc['skins'][0]['joints'])==dict(wu=20,guga=11)[f.stem],f.name+' 骨架已变更')
            actions={'Idle','Show','Wave','Look','Nod','Bow','Welcome'}
            actions.update({'Survey','Relax','Explain'} if f.stem=='wu' else {'Spin','Cheer','Hop','Peek','Waddle'})
            require(actions<={a['name'] for a in doc['animations']},f.name+' 动作缺失')
    home=(WEB/'index.html').read_text(encoding='utf-8')
    require(all(x not in home for x in ['吴锦源','Ryan Wu','<dialog','id="shelf"']),'检查首页隐私与展示方式')
    require('data-persona="wu"' in home,'检查首屏角色')
    require('BV19Wan6FENo' in keys,'检查求职案例入口')
    for path in ['resume/index.html','js/profile.v23.js','js/person.v23.js']:
        require(not re.search(r'预计|expected graduation|anticipated graduation',(WEB/path).read_text(),re.I),path+' 需核对在读表述')
    for f in ['gu.mp3','ga.mp3','guga.mp3','ui.wav']:local('/audio/fx/'+f)
    for asset in re.findall(r"^  '(/[^']*)',", (WEB/'sw.js').read_text(), re.M):local(asset)
    for js in (WEB/'js').glob('*.js'):
        for dep in re.findall(r"(?:from |import\()'([.]/[^']+[.]js)'",js.read_text()):
            require((js.parent / dep).is_file(), '缺少脚本 '+dep)
    print('资源校验通过，双平台 %d，早期 %d，发明 %d'%(sum(bool(v['bvid']) for v in videos),sum(not v['bvid'] for v in videos),len(items)))

def bump():
    # Version the full release to keep the browser cache in sync, even when only an image changes.
    sw=WEB/'sw.js'
    crc=0
    for f in sorted(WEB.rglob('*')):
        if not f.is_file() or f==sw:continue
        crc=zlib.crc32(f.relative_to(WEB).as_posix().encode(),crc)
        crc=zlib.crc32(f.read_bytes(),crc)
    s=sw.read_text(encoding='utf-8')
    version='v23-%08x'%crc
    new,n=re.subn(r"const VERSION = '[^']*'", "const VERSION = '"+version+"'",s,count=1)
    require(n==1,'检查 sw.js 版本字段')
    if s!=new:sw.write_text(new,encoding='utf-8')
    return version

def files():
    for f in sorted(ROOT.rglob('*')):
        rel=f.relative_to(ROOT)
        if rel.parts[0] not in ('web','build','worker.mjs','wrangler.jsonc','Start-Mac.command','Start-Windows.bat','preview.py','README.md','package.json'):continue
        if any(x.startswith('.') and x!='.nojekyll' or x in ['__pycache__','node_modules'] for x in rel.parts):continue
        if not f.is_file() or f.is_symlink() or f.suffix in ['.pyc','.log','.tmp']:continue
        yield f,rel

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--output',type=Path,help='ZIP 文件路径，已存在的文件不会被覆盖')
    ap.add_argument('--check',action='store_true')
    args=ap.parse_args()
    verify()
    if args.check:return
    version=bump()
    archive=args.output or ROOT.parent/('Gagadodo-'+str(date.today())+'-'+version+'.zip')
    require(not archive.exists(),'该路径已有文件，请指定新文件名')
    archive.parent.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(archive,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for f,rel in files():z.write(f,'Gagadodo-v23/'+rel.as_posix())
    with zipfile.ZipFile(archive,'r') as z:
        require(z.testzip() is None,'压缩包自检失败')
        print(version,len(z.namelist()),'files',archive,archive.stat().st_size,'bytes')
if __name__=='__main__':main()
