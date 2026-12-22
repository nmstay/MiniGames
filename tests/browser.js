// Run with Playwright and Chrome. Uses real Chromium pages, accelerated animation frames and seeded inputs.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const types={'.js':'application/javascript','.html':'text/html','.json':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const list=JSON.parse(fs.readFileSync('sw.js','utf8').match(/assets=(\[.*\]);/)[1]);
let version=1;
const server=http.createServer((req,res)=>{
 let f=req.url.split('?')[0].replace(/^\/MiniGames\//,'');
 if(!f||f.endsWith('/'))f+='index.html';
 if(![...list,'sw.js'].includes(f)||(version===2&&f==='icon192.png')){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(f)],'Cache-Control':'no-store'});
 if(f==='sw.js')res.end(fs.readFileSync(f,'utf8').replace('minigames-','minigames-test'+version+'-'));
 else res.end(fs.readFileSync(process.env.APK_WEB?path.join(process.env.APK_WEB,f):f));
});
const qa='.qa';fs.mkdirSync(qa,{recursive:true});
async function run(){
 const live=process.env.LIVE;
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=live||'http://127.0.0.1:'+server.address().port+'/MiniGames/';
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true});
 try{
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true});
 const errors=[];
 context.on('page',p=>p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)}));
 let page=await context.newPage();
 page.setDefaultTimeout(8000);
 await page.goto(base);await page.getByText('Ready offline',{exact:true}).waitFor({timeout:30000});
 const links=await page.locator('.card').evaluateAll(nodes=>nodes.map(e=>e.href));
 assert.equal(links.length,10);
 assert.equal(await page.locator('#install,dialog').count(),0);
 assert.equal(await page.locator('.card h3').nth(2).innerText(),'Pair Match');
 await page.tap('#sound');await page.tap('#theme');
 await page.tap('nav button:nth-child(2)');assert.equal(await page.locator('.card').count(),4);
 await page.close();
 if(!process.env.APK_WEB){
 await context.setOffline(true);
 page=await context.newPage();
 await page.goto(base);
 await page.waitForSelector('#daily');
 for(const link of links){
  for(const url of [link,link.replace('index.html','')]){
   await page.goto(url,{timeout:10000});await page.waitForSelector('#play');
   assert.equal(await page.locator('header a').evaluate(el=>el.href),base+'index.html');
   assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  }
 }
 console.log('PASS: hub-only install, offline cold tab, all direct and directory routes');
 await context.setOffline(false);
 if(!live){
  const update=()=>page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready;
    await reg.update();
    const worker=reg.installing||reg.waiting;
    if(!worker)return 'none';
    return new Promise(resolve=>{
      function state(){if(['installed','redundant'].includes(worker.state))resolve(worker.state)}
      worker.onstatechange=state;state();
    });
  });
  await page.evaluate(()=>localStorage.setItem('saved-test','ok'));
  version=2;assert.equal(await update(),'redundant');
  await context.setOffline(true);await page.goto(links[0]);await page.waitForSelector('#play');
  await context.setOffline(false);version=3;
  assert.equal(await update(),'installed');
  await page.close();page=await context.newPage();await page.goto(base);
  await page.waitForFunction(async()=>!!(await caches.keys()).find(c=>c.includes('test3')));
  assert.equal(await page.evaluate(()=>localStorage.getItem('saved-test')),'ok');
  console.log('PASS: broken and successful cache updates with retained local storage');
 }
 }else page=await context.newPage();
 await page.goto(base);
 await page.tap('#theme');
 await page.setViewportSize({width:1320,height:870});
 await page.screenshot({path:qa+'/desktop.png'});
 await page.close();
 page=await context.newPage();
 await page.addInitScript(()=>{
  let raf,now=0;
  const original=window.requestAnimationFrame.bind(window);
  // Advance only the game loop. Playwright's actionability checks continue to use native frames.
  window.requestAnimationFrame=fn=>{if(fn.name==='loop'){raf=fn;return 1}return original(fn)};
  Object.defineProperty(performance,'now',{value:()=>now});
  window.tick=(ms=80)=>{for(let t=0;t<ms;t+=40){now+=40;raf(now)}};
  window.until=(fn)=>{for(let i=0;i<2000;i++){if(fn())return;tick(40)}throw Error('Timeout waiting for '+fn+' at '+document.body.innerText)};
 });
 page.setDefaultTimeout(6500);
 const modes=[[360,640],[390,844],[430,932]];
 for(const [id,link] of links.entries()){
  for(let level=0;level<3;level++){
   await page.goto(link);
   await page.setViewportSize({width:360,height:640});
   await page.tap('[data-mode="'+level+'"]');
   await page.tap('#play');if(await page.locator('dialog').count())await page.tap('dialog button');
   await page.tap('#pause');
   await page.evaluate(()=>tick(4500));
   assert(await page.locator('#resume').isVisible());
   await page.tap('#resume');await page.tap('#reset');
   if(level===2)await page.screenshot({path:qa+'/board'+id+'.png'});
   const result=await page.evaluate(({id,level})=>{
    const check=(ok,why)=>{if(!ok)throw Error(why+' / '+id+' / '+level+' '+document.body.innerText)};
    const layout=()=>{
     check(document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+1,'overflow');
     for(const b of $$('#run button')){
      const r=b.getBoundingClientRect();
      check(r.width>=43.9&&r.height>=43.9,'small button '+b.outerHTML.slice(0,100)+' '+r.width+'x'+r.height);
     }
    };
    const tap=i=>$$('.cell')[i].click();
    const click=s=>$(s).click();
    check(d===level&&mode==='playing','bad start');layout();
    check(!document.querySelector('#bar,.track,[role="progressbar"]'),'timer bar returned');
    for(let j=1;j<=rounds;j++){
     const random=randomSource(roundSeed),n=d+4;
     if(id===0){
      const goal=$$('.lit').map(e=>+e.dataset.i);
      until(()=>!action);goal.forEach(tap);
     }else if(id===1){
      const pads=range(3+d+extra).map(()=>Math.floor(random()*[4,6,9][d]));
      until(()=>!action);pads.forEach(tap);
     }else if(id===2){
      const ids=shuffle(range(12),random).slice(0,[6,8,12][d]),deck=shuffle([...ids,...ids],random);
      check(new Set(fruits.map((_,i)=>fruit(i))).size===12,'distinct fruit artwork');
      check($$('.fruit').length===0,'card secrets exposed');
      ids.forEach(v=>{tap(deck.indexOf(v));tap(deck.lastIndexOf(v))});
      check($$('.pairs .hit .fruit').length===ids.length*2,'missing fruit pairs');
     }else if(id===3){
      const path=pathBoard(n,[4,6,9][d]+extra,random);
      until(()=>!action);path.forEach(tap);
     }else if(id===4){
      const {changed}=shiftBoard(d,extra,random);
      const tiles=$$('.shift .cell');
      until(()=>!!$('.cover'));
      check(tiles.length===[6,12,16][level]&&tiles.every(t=>t.isConnected&&t.querySelector('.cover')),'shift cover changed grid');
      until(()=>!action);
      check(tiles.every(t=>t.isConnected&&t.querySelector('.glyph'))&&!$('#bar'),'shift recall grid');
      changed.forEach(tap);
     }else if(id===5){
      const marked=$$('.lit');until(()=>!action);marked.forEach(e=>e.click());
     }else if(id===6){
      const {expected}=echoBoard(d+1,random);
      for(const yes of expected){until(()=>!action);click(yes?'#same':'#different')}
     }else if(id===7){
      const puzzle=blueprint(d,random);
      until(()=>!action);layout();
      tap(puzzle.pieces[0].anchor);click('#undo');
      puzzle.pieces.forEach(({anchor})=>tap(anchor));layout();click('#check');
     }else if(id===8){
      const c=circuit(d,random);until(()=>!action);layout();
      tap(1);click('#undo');
      c.start.forEach((v,i)=>{for(let k=0;k<4&&v!==c.solved[i];k++){tap(i);v=turn(v)}});
      click('#check');
     }else{
      const v=vaultBoard(d,random);until(()=>!action);
      for(let k=0;k<d;k++)tap(shuffle([1,0,2,3],random).indexOf(1));
      for(const index of v.order){until(()=>!action);click('[aria-label="Key '+(v.keys[index]+1)+'"]')}
     }
     check(errors===0&&stars===j,'round not perfect');
     until(()=>round!==j||mode==='end');
    }
    check(mode==='end'&&score>0&&record(id,d,false).score>=score,'no result');
    const final=score;
    click('#again');check(round===1&&score===0,'replay');
    click('#pause');click('#menu');check(mode==='menu','menu');
    click('#practice');
    if(id===0){
     const bad=$$('.cell').find(c=>!c.classList.contains('lit'));
     until(()=>!action);bad.click();bad.click();until(()=>mode==='end');
     check(attempts===1&&hits===0,'double miss');
     const old=roundSeed;click('#retry');check(old===roundSeed&&practice,'practice seed');
    }
    return final;
   },{id,level});
   await page.setViewportSize({width:modes[level][0],height:modes[level][1]});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.tap('header a');await page.waitForSelector('.library');
   assert.match(await page.locator('.card').nth(id).innerText(),/Best/);
   console.log('PASS',id+1,level+1,result);
  }
 }
 assert.deepEqual(errors,[]);
 await page.goto(links[2]);await page.tap('#practice');
 assert(await page.evaluate(()=>{
  const random=randomSource(roundSeed),ids=shuffle(range(12),random),deck=shuffle([...ids,...ids],random);
  const tiles=$$('.pairs .cell');
  tiles[0].click();tiles[deck.findIndex(v=>v!==deck[0])].click();
  if($$('.fruit').length!==2)return false;
  until(()=>!action);
  return tiles.every(t=>t.querySelector('.backface')&&t.ariaLabel.endsWith('face down'))&&!$('.fruit');
 }),'mismatched cards must hide both fruit pictures and names');
 await page.goto(links[0]);await page.tap('#variant');await page.tap('#play');
 const goal=await page.evaluate(()=>{const g=$$('.lit').map(c=>rotateIndexCW(+c.dataset.i,6));until(()=>!action);return g});
 for(const i of goal)await page.tap('[data-i="'+i+'"]');
 assert.equal(await page.evaluate(()=>stars),1);
 await page.goto(links[3]);await page.tap('#play');
 const pathIndices=await page.evaluate(()=>{const seq=pathBoard(6,9,randomSource(roundSeed));until(()=>!action);return seq});
 for(const i of pathIndices)await page.tap('[data-i="'+i+'"]');
 assert.equal(await page.evaluate(()=>stars),1);
 // Drag a real pointer along a reverse path and place a Blueprint piece by drag.
 await page.goto(links[3]);await page.tap('#variant');await page.tap('#play');
 const reverse=await page.evaluate(()=>{const seq=pathBoard(6,9,randomSource(roundSeed));until(()=>!action);return seq.reverse()});
 for(const [index,i] of reverse.entries()){
  const b=await page.locator('[data-i="'+i+'"]').boundingBox();
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:4});
  if(!index)await page.mouse.down();
 }
 await page.mouse.up();assert.equal(await page.evaluate(()=>stars),1);
 await page.goto(links[7]);await page.tap('#play');
 const anchor=await page.evaluate(()=>{until(()=>!action);return blueprint(d,randomSource(roundSeed)).pieces[0].anchor});
 const block=await page.locator('.piece').first().boundingBox();
 const target=await page.locator('[data-i="'+anchor+'"]').boundingBox();
 await page.mouse.move(block.x+15,block.y+15);await page.mouse.down();
 await page.mouse.move(target.x+target.width/2,target.y+target.height/2+44,{steps:8});
 await page.mouse.up();assert(await page.locator('#undo').isEnabled());
 for(const [id,link] of links.entries()){
  await page.goto(link);await page.tap('[data-mode="2"]');await page.tap('#play');
  for(const [width,height] of [...modes,[1280,800]]){
   await page.setViewportSize({width,height});
   assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&
    $$('#run button').every(e=>{const r=e.getBoundingClientRect();return r.width>=43.9&&r.height>=43.9&&r.bottom<=innerHeight+1})),id+' layout '+width);
  }
 }
 await page.goto(links[0]);
 await page.evaluate(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});start();until(()=>!action);});
 assert(await page.locator('#run').isVisible());
 assert.deepEqual(errors,[]);console.log('PASS: 30 full runs, pause, restart, records, practice, real touch input and storage fallback');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
