// From the project directory run a static web server pointing to ./web.
// This script opens only the local build, and writes the rendered WebP files.
const {chromium} = require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const root=path.join(__dirname,'../../web');
const url='http://127.0.0.1:8186/';
const list=JSON.parse(fs.readFileSync(path.join(root,'data/inventions.json')));
const ids=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:1120,height:700}});
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 page.on('pageerror',err=>console.error(err));
 // A local, isolated render surface. There are no network requests to any other site.
 await page.route(url+'lab-check.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><style>body{margin:0}#host{width:1120px;height:700px}</style><div id="host"></div>'}));
 await page.goto(url+'lab-check.html');
 await page.evaluate(async()=>{
   const {createLab}=await import('/js/lab.js');
   const {THREE:T,loadGLB,disposeTree}=await import('/js/engine.js');
   window.errors=[];
   window.lab=createLab(document.getElementById('host'),{low:false,onError:e=>{errors.push(e.message);console.error(e.stack)}});
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
   const sz=500;
   renderer.setSize(sz,sz,false);
   const scene=new T.Scene();
   const sky=new T.HemisphereLight(0xffffff,0xffeddb,1.75);
   const key=new T.DirectionalLight(0xfff7ea,2.1);
   key.position.set(-3,5,3);
   const rim=new T.DirectionalLight(0xe8f7ff,1.85);
   rim.position.set(3,3,-2.7);
   scene.add(sky,key,rim);
   window.capture=async item=>{
     const shown=await lab.select(item);
     if(!shown || errors.length)throw new Error('Failed: '+item.id+' '+errors.join('|'));
     const canvas=document.createElement('canvas');
     canvas.width=3*sz;canvas.height=sz+68;
     const g=canvas.getContext('2d');
     g.fillStyle='#f5f7fa';g.fillRect(0,0,canvas.width,canvas.height);
     const {scene:model}=await loadGLB(item.model);
     const bounds=new T.Box3().setFromObject(model,true),dims=bounds.getSize(new T.Vector3());
     const center=bounds.getCenter(new T.Vector3());
     const max=Math.max(dims.x,dims.y,dims.z), half=max*.61;
     const camera=new T.OrthographicCamera(-half,half,half,-half,.01,max*6);
     const pivot=new T.Group();
     pivot.add(model);
     model.position.sub(center);
     scene.add(pivot);
     camera.position.set(0,0,max*2.5);
     camera.lookAt(0,0,0);
     let poster;
     for(let i=0;i<4;i++){
       pivot.rotation.set(i===2?.5*Math.PI:i===3?.233:0,i===1?-.5*Math.PI:i===3?-.34:0,0);
       if(i===3)camera.zoom=.898;
       camera.updateProjectionMatrix();
       renderer.render(scene,camera);
       if(i===3){poster=renderer.domElement.toDataURL('image/webp',.92);break;}
       const x=sz*i;
       g.fillStyle='#e9edf3';
       for(let j=25;j<sz;j+=25){
         g.fillRect(x+30,j,sz-60,1);
         g.fillRect(x+j,30,1,sz-60);
       }
       g.drawImage(renderer.domElement,x,0);
       g.font='600 22px sans-serif';g.textAlign='center';g.fillStyle='#3a526c';
       g.fillText(['01    正面  /  FRONT','02    右侧  /  RIGHT','03    俯视  /  TOP'][i],x+sz/2,sz+29);
       if(i>0){g.fillStyle='#d6dee9';g.fillRect(x,33,1,sz);}
     }
     scene.remove(pivot);disposeTree(pivot);
     return {views:canvas.toDataURL('image/webp',.91),poster};
   };
 });
 for(const item of list){
   if(ids.length&&!ids.includes(item.id))continue;
   for(const key of ['scene','views','poster'])fs.mkdirSync(path.dirname(path.join(root,item[key])),{recursive:true});
   const result=await page.evaluate(item=>capture(item), item);
   const cdp=await page.context().newCDPSession(page);
   const {data}=await cdp.send('Page.captureScreenshot',{format:'webp',quality:85});
   await cdp.detach();
   fs.writeFileSync(path.join(root,item.scene),Buffer.from(data,'base64'));
   if(+item.id>=16)fs.writeFileSync(path.join(root,item.poster),Buffer.from(result.poster.split(',')[1],'base64'));
   fs.writeFileSync(path.join(root,item.views),Buffer.from(result.views.split(',')[1],'base64'));
   console.log(item.id,item.zh,Math.round(data.length*.75/1024)+'k');
 }
 await page.evaluate(()=>lab.destroy());
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
