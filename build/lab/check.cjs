// Local integration tests. Start a server for web/ on 127.0.0.1:8186 first.
const {chromium}=require('playwright');
const url='http://127.0.0.1:8186/lab-check.html';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:320}});
  const issues=[];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
  await page.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><style>body{margin:0}#host{width:480px;height:320px}</style><div id="host"></div>'}));
  await page.goto(url);
  await page.evaluate(async()=>{
    const {createLab}=await import('/js/lab.js');
    window.items=await (await fetch('/data/inventions.json')).json();
    window.signals=[];window.loaded=[];
    window.start=low=>{window.lab=createLab(document.getElementById('host'),{low,onReady:id=>loaded.push(id),onDemo:v=>signals.push(v),onError:e=>console.error(e.stack)})}
    start(true);
  });
  const ids=await page.evaluate(()=>items.map(item=>item.id));
  for(const id of ids){
    await page.evaluate(async id=>{
      const item=items.find(o=>o.id===id);
      if(!await lab.select({...item,seconds:.33}))throw new Error('Select '+id);
      if(!lab.play())throw new Error('Play '+id);
    },id);
    await page.waitForFunction(()=>signals.at(-1)===false,null,{timeout:7000});
    console.log(id,'demo done');
  }
  await page.evaluate(async()=>{
    lab.destroy();start(false);
    loaded.length=0;
    await Promise.all([lab.select(items[0]),lab.select(items[1]),lab.select(items.at(-1))]);
    if(loaded.length!==1||loaded[0]!==items.at(-1).id)throw new Error('Race '+loaded.join(','));
  });
  await page.mouse.move(120,121);
  await page.mouse.down();
  await page.mouse.move(374,165,{steps:7});
  await page.mouse.up();
  await page.evaluate(()=>{
    if(signals.at(-1)!==false)throw Error('Drag incorrectly started demo');
    lab.reset();
    lab.setAuto(true);
    lab.setVisible(false);
  });
  await page.evaluate(()=>{lab.setVisible(true);lab.setAuto(false)});
  await page.mouse.click(175,122);
  await page.waitForFunction(()=>signals.at(-1)===true,null,{timeout:5000});
  await page.evaluate(()=>{lab.reset();lab.destroy();if(document.querySelector('#host canvas'))throw Error('context leak')});
  if(issues.length)throw Error(JSON.stringify(issues));
  console.log('All demos, fast switching, drag, reset, auto rotate, hide, show, click and DOM cleanup passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
