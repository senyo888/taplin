const {fixture}=require('./adoption.cjs');
const {nativeDashboard}=require('./overlay.cjs');
const {moduleBytes, chromium, webkit}=require('./offline.cjs');
const assert=require('node:assert/strict');
const base='http://127.0.0.1';
// Dashboard controls appearing above the first trip or already present at
// cold start. Exercise the packaged module and genuine browser hit testing.
async function check(browser,mode,width) {
 const {context,issues}=await fixture(browser,width,width===390?844:820,'dark',false);
 try {
  const route='/rooms/desk';
  await context.route(base+'/assets/taplin.js?**',r=>r.fulfill({body:moduleBytes,contentType:'text/javascript'}));
  await context.route(base+route,r=>r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><body><script type="module" src="/assets/taplin.js?float=/rooms/desk:ember&look=/rooms/desk:admin:'+mode+':auto"></script>'}));
  const p=await context.newPage();
  await p.clock.install();
  await p.addInitScript(()=>{
    Math.random=()=>0;
    window.listeners=0;
    const add=window.addEventListener;
    Object.defineProperty(window,'DeviceOrientationEvent',{value:{},configurable:true});
    window.addEventListener=function(type,cb,options){
      if (type!=='deviceorientation') return add.call(this,type,cb,options);
      // Synthetic counter only. Never subscribe to a real sensor.
      window.listeners++;
      options.signal.addEventListener('abort',()=>window.listeners--,{once:true});
    };
    window.rests=[];
    const timer=window.setTimeout;
    window.setTimeout=(fn,ms,...args)=>{
      if(ms>=15000&&ms<=120000)rests.push(ms);
      return timer(fn,ms,...args);
    };
  });
  const load=async gap=>{
  if (p.url()===base+route) await p.reload();
  else await p.goto(base+route);
  await p.evaluate(nativeDashboard,'hui-panel-view');
  await p.evaluate(gap=>{
    lab.root.hass.user.is_admin=true;
    lab.view.index=0;
    const tab={path:'desk',type:'panel',cards:[{type:'vertical-stack'}]};
    lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab]}};
    lab.grid.replaceChildren();
    lab.grid.style.gridTemplateColumns=innerWidth===390?'1fr':'repeat(3,minmax(0,1fr))';
    lab.grid.style.position='relative';
    lab.grid.style.height='calc(100dvh - 56px)';
    lab.barrier=(top,bottom)=>{
      const el=document.createElement('button');
      el.setAttribute('data-taplin-protect','');
      el.style.cssText='position:absolute;left:0;right:0;border:0;top:'+top+'px;bottom:'+bottom+'px';
      el.onclick=()=>lab.clicks++;
      lab.grid.append(el);
      return el;
    };
    if (gap) {
      lab.upper=lab.barrier(0,lab.grid.clientHeight-141);
      lab.lower=lab.barrier(141+gap,0);
    }
    window.dispatchEvent(new Event('location-changed'));
  },gap);
  };
  const pet=p.locator('button.pet:not([data-restoring])');
  let diameter;
  for(const marked of [false,true]){
    await load(0);
    await pet.waitFor();
    await p.waitForTimeout(330);
    await pet.evaluate((b,marked)=>{
     const launcher=b.getRootNode().host;
     const a=b.getBoundingClientRect(),r=lab.grid.getBoundingClientRect();
     const row=document.createElement('button');
     if(marked)row.setAttribute('data-taplin-protect','');
     row.textContent='Dashboard control';
     row.onclick=()=>lab.clicks++;
     row.style.cssText='position:absolute;left:0;right:0;height:44px;top:'+(a.top-r.top-46)+'px';
     lab.grid.append(row);
     rests.length=0;
     const result={diameter:a.width,move:0,overlaps:0,frames:0};
     const timer=setInterval(()=>{
       const q=b.getBoundingClientRect();
       result.move=Math.max(result.move,Math.round(Math.hypot(q.x-a.x,q.y-a.y)));
       if(q.y<row.getBoundingClientRect().bottom-1)result.overlaps++;
       result.frames++;
     },8);
     launcher.addEventListener('taplin-depart',()=>lab.started=performance.now(),{once:true});
     launcher.addEventListener('taplin-return',()=>{
       clearInterval(timer);
       result.duration=Math.round(performance.now()-lab.started);
       lab.result=result;
     },{once:true});
    },marked);
    await p.clock.fastForward(mode==='wander'?10000:4000);
    await p.waitForFunction(()=>lab.result,null,{timeout:8500});
    const stats=await p.evaluate(()=>({...lab.result,rest:rests.at(-1)}));
    assert.ok(stats.duration>500);
    diameter=stats.diameter;
    console.log(browser.browserType().name(),width,mode,marked?'marked-panel':'ordinary-panel',JSON.stringify(stats));
    assert.ok(stats.move>=stats.diameter,'a clear horizontal lane was available');
    assert.ok(stats.overlaps>0,'a dashboard button must not block the trip');
    assert.ok(stats.rest>=15000&&stats.rest<=120000);
  }
  // Dense dashboards and old protection markers do not own the pet.
  for (const gap of [36, 90]) {
    await load(gap);
    await pet.waitFor();
    const saved=await p.evaluate(()=>Object.entries(localStorage));
    const check=async()=>{
      await p.waitForTimeout(350);
      const r=await pet.boundingBox();
      assert.equal(r.width,diameter);
      assert.equal(await pet.evaluate(b=>getComputedStyle(b).opacity),'1');
      await pet.tap({trial:true});
      assert.deepEqual(await p.evaluate(()=>[lab.clicks,lab.runs.length,Object.entries(localStorage)]),[0,0,saved]);
      return r;
    };
    const before=await check();
    await p.evaluate(()=>{
      lab.grid.setAttribute('data-taplin-protect','');
      lab.grid.dispatchEvent(new Event('scroll'));
    });
    assert.deepEqual(await check(),before);
    await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await pet.waitFor({state:'detached'});
    await p.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await pet.waitFor();
    await check();
    await pet.tap();
    await p.getByRole('dialog',{name:'Text Assist'}).waitFor();
    assert.equal(await p.evaluate(()=>lab.runs.length),0);
    console.log('PASS free travel, dense reload and resume, original size and no send',width,mode);
  }
  assert.deepEqual(issues,[]);
 } finally {await context.close()}
}
(async()=>{
 for(const engine of [webkit,chromium]){
  const b=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],headless:true});
  try{for(const width of [390,1180])for(const mode of ['wander','playful'])await check(b,mode,width)}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
