// Detect transient jumps, including frames between a resize and the next
// dashboard discovery tick. All content and viewport changes are synthetic.
const {fixture}=require('./adoption.cjs');
const {nativeDashboard}=require('./overlay.cjs');
const {moduleBytes, chromium, webkit}=require('./offline.cjs');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const digest=b=>createHash('sha256').update(b).digest('hex');
const origin='http://127.0.0.1';
const user='a'.repeat(32);
const route='/rooms/desk';
const label=digest('tapling:v1:'+route+':'+user);
const rule=route+':'+label;
const query='resident='+rule+':ember&look='+rule+':stay:75';
const address='/assets/taplin.js?'+query;
async function compare(browser,module,corrected=false) {
  const {context,issues}=await fixture(browser,1180,820,'dark',false);
  try {
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({body:module,contentType:'text/javascript'}));
    await context.route(origin+route,r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="'+address+'"></script>'}));
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date(2026,5,15,12));
    await page.addInitScript(()=>{
      Object.defineProperty(window,'visualViewport',{value:Object.assign(new EventTarget(),
        {width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0})});
    });
    await page.goto(origin+route);
    await page.evaluate(nativeDashboard,'hui-panel-view');
    await page.evaluate(user=>{
      lab.root.hass.user={id:user,is_active:true,is_admin:false,is_owner:false};
      lab.view.index=0;
      const tab={path:'desk',type:'panel',cards:[{type:'vertical-stack',cards:[
        {type:'custom:room'},{type:'glance'},{type:'glance'}]}]};
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab]}};
      lab.grid.replaceChildren();
      lab.grid.style.cssText='display:block;overflow:auto;height:calc(100dvh - 56px)';
      const stack=document.createElement('hui-vertical-stack-card');
      lab.grid.append(stack);
      const room=document.createElement('custom-room');
      stack.attachShadow({mode:'open'}).append(room);
      const content=document.createElement('div');
      content.style.cssText='position:relative;height:250vh';
      room.attachShadow({mode:'open'}).append(content);
      const control=lab.control=document.createElement('button');
      control.style.cssText='position:absolute;right:8px;top:140vh;width:160px;height:48px';
      control.textContent='Panel control';
      control.onclick=()=>lab.clicks++;
      content.append(control);
      window.dispatchEvent(new Event('connection-status'));
      window.dispatchEvent(new Event('location-changed'));
    },user);
    const pet=page.locator('button.pet:not([data-restoring])');
    await pet.waitFor();
    await page.waitForTimeout(360);
    const home=await pet.boundingBox();
    assert.equal(home.width,54);
    const point={x:home.x+27,y:home.y+27};
    const snapshot=await page.evaluate(()=>JSON.stringify(localStorage));
    await pet.evaluate((el,point)=>{
      lab.control.style.top=point.y-56-24+260+'px';
      lab.grid.scrollTop=260;
      lab.data=[];
      const sample=()=>{
        const r=el.getBoundingClientRect();
        const c=lab.control.getBoundingClientRect();
        lab.data.push({x:r.x,y:r.y,width:r.width,overlap:r.x<c.right&&r.right>c.x&&r.y<c.bottom&&r.bottom>c.y,
          pointer:getComputedStyle(el).pointerEvents,opacity:getComputedStyle(el).opacity});
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    },point);
    await page.waitForTimeout(460);
    const after=await pet.boundingBox();
    const shift=Math.round(Math.hypot(after.x-home.x,after.y-home.y));
    if(corrected)assert.equal(shift,0);else assert.ok(shift>=50);
    await page.evaluate(()=>lab.data=[]);
    await page.waitForTimeout(660);
    const still=await page.evaluate(()=>new Set(lab.data.map(r=>[r.x,r.y].join(','))).size);
    assert.equal(still,1);
    const stats=await page.evaluate(async()=>{
      lab.data=[];
      for(const height of [819,820,819,820,819,820]){
        visualViewport.height=height;
        visualViewport.dispatchEvent(new Event('resize'));
        await new Promise(r=>setTimeout(r,330));
      }
      const frames=lab.data;
      return {peak:Math.round(Math.max(...frames.slice(1).map((r,i)=>Math.hypot(r.x-frames[i].x,r.y-frames[i].y)))),
        blocked:frames.filter(r=>r.overlap&&r.pointer!=='none').length,
        invisible:frames.filter(r=>r.opacity!=='1'||!r.width).length};
    });
    if(corrected){
      await page.mouse.move(after.x+27,after.y+27);
      await pet.evaluate(b=>b.addEventListener('pointerdown',e=>lab.press=e.pointerId,{once:true}));
      await page.mouse.down();
      await pet.evaluate(b=>{
        // Hit the synchronous pointer guard before ResizeObserver runs.
        const launcher=b.getRootNode().host;
        const layer=launcher.getRootNode().host;
        layer.style.bottom='1px';
        b.dispatchEvent(new PointerEvent('pointermove',{pointerId:lab.press,isPrimary:true,clientX:0,clientY:0}));
      });
      await page.mouse.up();
      await page.waitForTimeout(360);
      assert.equal(await page.getByRole('dialog').count(),0);
      const held=await pet.boundingBox();
      assert.ok(Math.hypot(held.x-after.x,held.y-after.y)<=1);
      // A large resize still respects viewport bounds and keeps the original anchor.
      await page.evaluate(()=>{visualViewport.height=620;visualViewport.dispatchEvent(new Event('resize'));});
      await page.waitForTimeout(360);
      const small=await pet.boundingBox();
      assert.ok(small.y+small.height<=620);
      await page.evaluate(()=>{visualViewport.height=820;visualViewport.dispatchEvent(new Event('resize'));});
      await page.waitForTimeout(360);
      const restored=await pet.boundingBox();
      assert.ok(Math.abs(restored.y-home.y)<=1);
    }
    console.log(browser.browserType().name(),digest(module).slice(0,12),{shift,still,...stats});
    if(!corrected)await page.touchscreen.tap(point.x,point.y);
    assert.deepEqual(await page.evaluate(()=>[lab.clicks,lab.calls.length,lab.runs.length,JSON.stringify(localStorage)]),
      [corrected?0:1,0,0,snapshot]);
    assert.deepEqual(issues,[]);
    return stats;
  }finally{await context.close();}
}
// Start real automatic trips with a seeded planner. Only the initial idle
// delay is skipped. The rest uses browser frames and real DOM geometry.
async function travelling(browser,module,mode,stimulus,corrected){
  const {context,issues}=await fixture(browser,1180,820,'dark',false);
  try {
    const path=address.replace('stay:75',mode+':75');
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({body:module,contentType:'text/javascript'}));
    await context.route(origin+route,r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="'+path+'"></script>'}));
    const page=await context.newPage();
    await page.clock.install({time:new Date(2026,5,15,12)});
    await page.addInitScript(()=>{
      Math.random=()=>0;
      Object.defineProperty(window,'visualViewport',{value:Object.assign(new EventTarget(),
        {width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0})});
    });
    await page.goto(origin+route);
    await page.evaluate(nativeDashboard,'hui-panel-view');
    await page.evaluate(id=>{
      lab.root.hass.user={id,is_active:true,is_admin:false,is_owner:false};
      lab.view.index=0;
      const tab={path:'desk',type:'panel',cards:[{type:'vertical-stack',cards:[
        {type:'custom:room'},{type:'glance'},{type:'glance'}]}]};
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab]}};
      lab.grid.style.cssText='display:block;height:calc(100dvh - 56px)';
      lab.grid.replaceChildren(lab.grid.firstChild);
      lab.grid.firstChild.style.cssText='position:absolute;bottom:0;left:180px;height:42px';
      window.dispatchEvent(new Event('location-changed'));
    },user);
    const pet=page.locator('button.pet:not([data-restoring])');
    await pet.waitFor();
    await page.waitForTimeout(300);
    await pet.evaluate((b,stimulus)=>{
      const launcher=b.getRootNode().host;
      const start=b.getBoundingClientRect();
      let prev=start,peak=0,far=0,changes=0,continued=0,trigger,done=false;
      const t=()=>b.getBoundingClientRect();
      const gap=(a,c)=>Math.hypot(a.x-c.x,a.y-c.y);
      launcher.addEventListener('taplin-depart',()=>{
        const sample=()=>{
          const now=t();
          const dist=gap(start,now);
          far=Math.max(far,dist);
          peak=Math.max(peak,gap(now,prev));
          prev=now;
          if(!trigger && dist>180){
            trigger=now;
            lab.trigger=true;
          }
          if(trigger && stimulus==='resize' && changes<5){
            visualViewport.height=changes%2?820:819;
            changes++;
            visualViewport.dispatchEvent(new Event('resize'));
          }
          if(trigger && !done)continued=Math.max(continued,gap(trigger,now));
          if(done){
            lab.result={peak:Math.round(peak),far:Math.round(far),changes,continued:Math.round(continued),
              end:Math.round(dist),since:Math.round(gap(trigger||start,now))};
          } else requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      },{once:true});
      launcher.addEventListener('taplin-return',()=>{done=true;},{once:true});
    },stimulus);
    await page.clock.fastForward(mode==='wander'?10000:4000);
    const tapped=['tap','reflow','modal'].includes(stimulus);
    if(tapped){
      if(stimulus==='modal')await page.evaluate(()=>{
        lab.grid.firstChild.addEventListener('click',()=>{
          const d=document.createElement('dialog');
          d.append(document.createElement('button'));
          document.body.append(d);
          d.showModal();
          lab.modal=d;
        });
      });
      if(stimulus==='reflow')await pet.evaluate(b=>{
        lab.grid.firstChild.addEventListener('click',()=>{
          const r=b.getBoundingClientRect();
          const other=document.createElement('button');
          other.style.cssText='position:fixed;left:'+(r.left-lab.grid.getBoundingClientRect().left)+'px;top:'+
            (r.top-lab.grid.getBoundingClientRect().top)+'px;width:48px;height:48px';
          lab.grid.append(other);
          // Sample the first paint after the release callback.
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            const a=b.getBoundingClientRect(),c=other.getBoundingClientRect();
            lab.clear=a.right<=c.left||a.left>=c.right||a.bottom<=c.top||a.top>=c.bottom;
          }));
        });
      });
      await page.waitForFunction(()=>lab.trigger);
      await page.getByRole('button',{name:'Original card 0'}).tap();
    }
    await page.waitForFunction(()=>lab.result,null,{timeout:15000});
    if(stimulus==='modal')assert.ok(await page.evaluate(()=>lab.modal.open));
    const result=await page.evaluate(()=>lab.result);
    console.log(browser.browserType().name(),digest(module).slice(0,12),mode,stimulus,JSON.stringify(result));
    assert.ok(result.far>=180);
    if(stimulus==='reflow'){
      await page.waitForFunction(()=>lab.clear!==undefined);
      assert.equal(await page.evaluate(()=>lab.clear),false);
      assert.ok(result.peak<54 && result.end>=180);
    }else if(corrected||stimulus==='steady'){
      assert.ok(result.peak<54);
      if(stimulus==='resize')assert.ok(result.changes===5&&result.continued>180&&result.end>180);
      if(tapped)assert.ok(result.end>=180);
    }else {
      // The historical build jumps back to within one rounded pixel of
      // the start. A 180 px excursion ending at 1 px can jump 179 px.
      assert.ok(result.end<2 && result.peak+result.end>=result.far-1);
    }
    assert.deepEqual(await page.evaluate(()=>[lab.clicks,lab.runs.length,lab.calls.length]),
      [tapped?1:0,0,0]);
    assert.deepEqual(issues,[]);
  }finally{await context.close();}
}
async function run(){
  const versions=[];
  if(process.env.TAPLIN_HISTORY==='1'){
    const prior=execFileSync('python3',['-IB','-c',`from zipfile import ZipFile
import sys
with ZipFile("local/Taplin-private-8817108b2012.zip") as z:
 sys.stdout.buffer.write(z.read("www/taplin-95fe64dc7d67/taplin.js"))`]);
    assert.equal(digest(prior),'95fe64dc7d6788b9143e96282ebf0122f5d64d13da4506b716e5025e98751b02');
    versions.push(prior);
  }
  if(process.argv.includes('--baseline')){
    const prior=require('node:fs').readFileSync(process.argv[process.argv.indexOf('--baseline')+1]);
    assert.equal(digest(prior),'118e90bbb2c46fc898e3a9bc79503fbe33ea1f98f1a7dd1412d618f0b67f9e8a');
    versions.push(prior);
  }
  const candidate=moduleBytes;
  for(const engine of [webkit,chromium]){
    const b=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
    try{
      await travelling(b,candidate,'wander','reflow',true);
      for(const prior of versions) await travelling(b,prior,'wander','modal',false);
      await travelling(b,candidate,'wander','modal',true);
      for(const mode of ['wander','playful']){
        await travelling(b,candidate,mode,'steady',true);
        for(const scenario of ['resize','tap']){
          for(const bytes of versions)await travelling(b,bytes,mode,scenario,false);
          await travelling(b,candidate,mode,scenario,true);
        }
      }
      for(const bytes of versions){
        const stats=await compare(b,bytes);
        assert.ok(stats.peak>=54 && stats.blocked>0,'pre-fix jump was not exercised');
      }
      const corrected=await compare(b,candidate,true);
      assert.ok(corrected.peak<=1);
      assert.ok(corrected.blocked>0);
      assert.equal(corrected.invisible,0);
    }finally{await b.close();}
  }
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={compare};
