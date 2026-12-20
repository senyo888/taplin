// Exercise the isolated Panel module in a synthetic native view, including
// actual shadow-root hit tests. No HA instance, saved dashboard or services.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {fixture} = require('./adoption.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const {chromium, webkit} = require('./offline.cjs');
const hash = data => createHash('sha256').update(data).digest('hex');
const bytes = execFileSync('python3',['-IB','scripts/panel_candidate.py']);
const user = 'a'.repeat(32), route = '/rooms/desk', origin = 'http://127.0.0.1';
const key = route+':'+hash('tapling:v1:'+route+':'+user);
const gap = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
console.log('Panel motion SHA-256',hash(bytes));

async function trip(browser,mode,layout,control,scenario='normal'){
  const {context,issues}=await fixture(browser,1180,820,'dark',false);
  try{
    const url='/assets/taplin.js?resident='+key+':bubble&look='+key+':'+mode+':auto';
    let served=0;
    await context.route(origin+'/assets/taplin.js?**',r=>{
      served++;
      return r.fulfill({body:bytes,contentType:'text/javascript'});
    });
    await context.route(origin+route,r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="'+url+'"></script>'}));
    const page=await context.newPage();
    await page.clock.install({time:new Date(2026,5,15,12)});
    await page.addInitScript(()=>{Math.random=()=>0;});
    await page.goto(origin+route);
    await page.evaluate(nativeDashboard,'hui-'+layout+'-view');
    await page.evaluate(({user,layout,control})=>{
      lab.root.hass.user={id:user,is_active:true,is_admin:false,is_owner:false};
      lab.view.index=0;
      const tab={path:'desk',type:layout,cards:[{type:'vertical-stack',cards:[
        {type:'custom:room'},{type:'glance'},{type:'glance'}]}]};
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab]}};
      lab.grid.style.cssText='display:block;height:calc(100dvh - 56px)';
      const box=document.createElement('div');
      const root=box.attachShadow({mode:'open'});
      lab.control=lab.grid.firstChild;
      lab.grid.replaceChildren(box);
      root.append(lab.control);
      const r=lab.grid.getBoundingClientRect();
      lab.control.style.cssText='position:absolute;width:68px;height:56px;left:'+
        (control.x-r.x-34)+'px;top:'+(control.y-r.y-28)+'px';
      window.dispatchEvent(new Event('location-changed'));
    },{user,layout,control});
    const pet=page.locator('button.pet:not([data-restoring])');
    await pet.waitFor();await page.waitForTimeout(325);
    await pet.evaluate((b,scenario)=>{
      const host=b.getRootNode().host;
      lab.samples=[];lab.overlap=false;
      lab.stored=JSON.stringify(localStorage);
      function sample(){
        const r=b.getBoundingClientRect(),c=lab.control.getBoundingClientRect();
        const p={x:r.x+r.width/2,y:r.y+r.height/2};
        lab.samples.push(p);
        lab.overlap||=r.right>c.left&&r.left<c.right&&r.bottom>c.top&&r.top<c.bottom;
        const start=lab.samples[0];
        if(['paw','blur','focus','escape'].includes(scenario) && !lab.moved &&
            Math.hypot(p.x-start.x,p.y-start.y)>180){
          lab.moved=true;
          lab.trigger=p;
          if(scenario==='paw')host.reservePaw({left:start.x-24,right:start.x+24,top:start.y-24,bottom:start.y+24});
          if(scenario==='blur')window.dispatchEvent(new Event('blur'));
          if(scenario==='focus')b.focus();
          if(scenario==='escape')window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
        }
        if(!lab.done)requestAnimationFrame(sample);
      }
      host.addEventListener('taplin-depart',sample,{once:true});
      host.addEventListener('taplin-return',()=>lab.done=true,{once:true});
    },scenario);
    if(scenario==='catch'){
      await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+300)));
    }
    await page.clock.fastForward(mode==='wander'?10000:4000);
    if(scenario==='catch'){
      await page.clock.runFor(2000);
      const shot=()=>pet.evaluate(b=>{
        const r=b.getBoundingClientRect();
        return {x:r.x+r.width/2,y:r.y+r.height/2};
      });
      const caught=await shot();
      await page.mouse.move(caught.x,caught.y);
      await page.mouse.down();
      await page.mouse.move(caught.x+45,caught.y+15,{steps:4});
      assert.ok(gap(caught,await shot())>40);
      await page.keyboard.press('Escape');
      await page.mouse.up();
      await page.clock.runFor(600);
      assert.ok(gap(caught,await shot())<1);
      assert.equal(await page.locator('dialog[open]').count(),0);
      await page.evaluate(()=>{lab.moved=true;lab.trigger=lab.samples.at(-1)});
      await page.clock.resume();
    }
    if(scenario!=='catch')await page.clock.runFor(13050);
    // A synchronous interruption can fire the return event before the
    // next animation sample. Read the final rendered target separately.
    const result=await pet.evaluate(b=>{
      const r=b.getBoundingClientRect();
      const settled={x:r.x+r.width/2,y:r.y+r.height/2};
      const points=lab.samples,ds=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.y-points[i].y));
      return {trigger:lab.trigger,settled,done:!!lab.done,overlap:lab.overlap,count:points.length,
        mid:points[Math.floor(points.length*.39)],start:points[0],end:points.at(-1),
        peak:Math.max(...ds),tail:ds.slice(-7),moved:!!lab.moved,
        persisted:JSON.stringify(localStorage)!==lab.stored,inputs:lab.runs.length+lab.clicks};
    });
    console.log(browser.browserType().name(),mode,layout,scenario,result.count,
      result.tail.map(x=>x.toFixed(2)).join(' '));
    assert.equal(served,1);
    assert.ok(result.done&&result.count>5&&!result.inputs&&!result.persisted);
    if(layout==='panel'){
      assert.equal(result.overlap,scenario==='obstacle');
      await page.touchscreen.tap(control.x,control.y);
      assert.equal(await page.evaluate(()=>lab.clicks),1);
    }
    assert.deepEqual(issues,[]);
    return result;
  }finally{await context.close();}
}

// Drop on a button, wait past the click guard, then drag the pet away.
// A faster release must glide through an entire row of controls.
async function manual(browser,width,height){
  const {context,issues}=await fixture(browser,width,height,'dark',false);
  try{
    const url='/assets/taplin.js?resident='+key+':ember&look='+key+':stay:auto';
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({body:bytes,contentType:'text/javascript'}));
    await context.route(origin+route,r=>r.fulfill({body:'<!doctype html><body><script type="module" src="'+url+'"></script>',contentType:'text/html'}));
    const page=await context.newPage();
    await page.clock.install({time:new Date(2026,5,15,12)});
    await page.goto(origin+route);
    await page.evaluate(nativeDashboard,'hui-panel-view');
    await page.evaluate(id=>{
      lab.root.hass.user={id,is_active:true,is_admin:false,is_owner:false};
      lab.view.index=0;
      const tab={path:'desk',type:'panel',cards:[{type:'vertical-stack',cards:[{type:'glance'}]}]};
      lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab]}};
      lab.grid.style.cssText='display:block;height:calc(100dvh - 56px);position:relative';
      lab.grid.replaceChildren(lab.grid.firstChild);
      lab.control=lab.grid.firstChild;
      lab.control.style.cssText='position:absolute;top:191px;left:0;width:100%;height:52px';
      lab.control.setAttribute('data-taplin-protect','');
      window.dispatchEvent(new Event('location-changed'));
    },user);
    const pet=page.locator('button.pet:not([data-restoring])');
    await pet.waitFor();await page.waitForTimeout(310);
    const centre=()=>pet.evaluate(b=>{const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
    const drag=async(x,y,hold)=>{
      const pos=await centre();
      await page.mouse.move(pos.x,pos.y);await page.mouse.down();
      await page.mouse.move(x,y,{steps:5});
      if(hold)await page.waitForTimeout(150);
      await page.mouse.up();
    };
    const x=Math.round(width*.55),y=273;
    await drag(x,y,true);
    const released=await centre();
    await page.clock.runFor(1100);
    const rested=await centre();
    console.log(browser.browserType().name(),width,'manual drop shift',gap(released,rested));
    assert.ok(gap(rested,{x,y})<2 && gap(released,rested)<1);
    await page.touchscreen.tap(x,y);
    await page.getByRole('dialog',{name:'Text Assist'}).waitFor();
    assert.equal(await page.evaluate(()=>lab.clicks),0);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await drag(x,550,true);
    await page.clock.runFor(700);
    assert.equal(await page.evaluate(()=>lab.clicks),0);
    await page.touchscreen.tap(x,y);
    assert.equal(await page.evaluate(()=>lab.clicks),1);
    await pet.evaluate(b=>{
      lab.frames=[];
      const measure=()=>{
        const r=b.getBoundingClientRect();
        lab.frames.push({x:r.x+r.width/2,y:r.y+r.height/2});
        if(lab.frames.length<160)requestAnimationFrame(measure);
      };
      b.addEventListener('pointerup',()=>requestAnimationFrame(measure),{once:true});
    });
    await drag(x,395,false);
    await page.clock.runFor(2300);
    const a=await page.evaluate(()=>lab.frames);
    const min=Math.min(...a.map(p=>p.y));
    const peak=Math.max(...a.slice(1).map((p,i)=>gap(p,a[i])));
    console.log(browser.browserType().name(),width,'flick',a.length,'top',Math.round(min),'largest step',peak.toFixed(1));
    assert.ok(min<200 && peak<32 && a.at(-1).y>min+12);
    assert.deepEqual(await page.evaluate(()=>[lab.clicks,lab.runs.length]),[1,0]);
    await pet.tap({trial:true});
    assert.deepEqual(issues,[]);
  }finally{await context.close();}
}

async function run(){

  for(const engine of [webkit,chromium]){
    const b=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
    try{
      await manual(b,402,874);
      await manual(b,1180,820);
      const aside={x:162,y:771};
      let wander;
      for(const mode of ['playful','wander']){
        const ref=await trip(b,mode,'panel',aside);
        if(mode==='wander')wander=ref;
        const block=await trip(b,mode,'panel',ref.mid,'obstacle');
        const ordinary=await trip(b,mode,'sections',ref.mid);
        assert.ok(ordinary.overlap && gap(ref.end,ordinary.end)<1);
        assert.ok(block.peak<ref.peak+1 && gap(block.end,ref.end)<1);
        assert.ok(Math.abs(block.count-ref.count)<=2 && block.tail.at(-2)<.6);
      }
      for(const scenario of ['paw','blur','focus','escape','catch']){
        const stop=await trip(b,'wander','panel',aside,scenario);
        if(scenario==='paw'){
          // A paw moving onto a vacated start should not interrupt the trip.
          assert.ok(stop.moved && stop.peak<16 && gap(stop.settled,wander.end)<1);
          assert.ok(Math.abs(stop.count-wander.count)<=2);
          continue;
        }
        const shift=gap(stop.trigger,stop.settled);
        console.log(scenario,'settled shift',shift.toFixed(2));
        assert.ok(stop.moved && stop.peak<16 && gap(stop.start,stop.settled)>=179 && shift<=1);
      }
    }finally{await b.close();}
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
