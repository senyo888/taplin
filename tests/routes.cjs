const {fixture}=require('./adoption.cjs');
const {nativeDashboard}=require('./overlay.cjs');
const {moduleBytes, chromium, webkit}=require('./offline.cjs');
const assert=require('node:assert/strict');
const base='http://127.0.0.1';
// Seed the route order and measure actual motion across native controls.
// Use both layouts with the release module and real browser hit testing.
async function check(browser,mode,width,panel=false) {
 const {context,issues}=await fixture(browser,width,width===390?844:820,'dark',false);
 try {
  const route='/rooms/desk';
  await context.route(base+'/assets/taplin.js?**',r=>r.fulfill({body:moduleBytes,contentType:'text/javascript'}));
  await context.route(base+route,r=>r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><body><script type="module" src="/assets/taplin.js?float=/rooms/desk:ember&look=/rooms/desk:admin:'+mode+':auto"></script>'}));
  const p=await context.newPage();
  await p.clock.install();
  await p.addInitScript(()=>{ Math.random=()=>0; });
  await p.goto(base+route);
  await p.evaluate(nativeDashboard,panel?'hui-panel-view':width===390?'hui-sections-view':'hui-masonry-view');
  await p.evaluate(panel=>{
    lab.root.hass.user.is_admin=true;
    lab.view.index=0;
    lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'desk',type:panel?'panel':innerWidth===390?'sections':'masonry',cards:[{type:'vertical-stack',cards:[{type:'glance'}]}]}]}};
    lab.grid.style.gridTemplateColumns=innerWidth===390?'1fr':'repeat(3,minmax(0,1fr))';
    lab.grid.style.position='relative';
    lab.grid.style.height='calc(100dvh - 56px)';
    lab.barrier=(top,bottom)=>{
      const el=document.createElement('button');
      el.style.cssText='position:absolute;left:0;right:0;border:0;top:'+top+'px;bottom:'+bottom+'px';
      el.onclick=()=>lab.clicks++;
      lab.grid.append(el);
      return el;
    };
    window.dispatchEvent(new Event('location-changed'));
  },panel);
  const pet=p.locator('button.pet:not([data-restoring])');
  await pet.waitFor();
  await p.waitForTimeout(330);
  await pet.evaluate(b=>{
    const launcher=b.getRootNode().host;
    const area=launcher.getBoundingClientRect(), tile=lab.grid.getBoundingClientRect();
    // Ordinary device buttons split this page into bands with a free
    // starting spot and more controls immediately above the pet.
    const first=b.getBoundingClientRect().y-tile.y-46;
    lab.rows=[];
    for (let top=first;top>=18;top-=151) {
      const row=lab.barrier(top,lab.grid.clientHeight-top-44);
      lab.rows.push(row);
    }
    lab.trips=[];
    let current,last;
    launcher.addEventListener('taplin-depart',()=>{
      lab.departed=(lab.departed||0)+1;
      const a=b.getBoundingClientRect();
      current={far:0,dist:0,wall:false,returned:false,crossed:false};
      last=a;
      const frame=()=>{
        if(!current)return;
        const r=b.getBoundingClientRect();
        current.far=Math.max(current.far,Math.hypot(r.x-a.x,r.y-a.y));
        current.dist+=Math.hypot(r.x-last.x,r.y-last.y);
        last=r;
        current.crossed ||= lab.rows.some(el=>{
          const box=el.getBoundingClientRect();return r.y<box.top&&r.bottom>box.bottom;
        });
        const edge=Math.min(r.x-area.x,r.y-area.y,area.right-r.right,area.bottom-r.bottom);
        if(edge<=5)current.wall=true;
        if(current.wall&&edge>18)current.returned=true;
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    launcher.addEventListener('taplin-return',()=>{
      const end=b.getBoundingClientRect();
      current.lastStep=Math.hypot(end.x-last.x,end.y-last.y);
      current.end=[Math.round(end.x-area.x),Math.round(end.y-area.y)];
      lab.trips.push(current);
      current=null;
    });
  });
  const saved=await p.evaluate(()=>Object.entries(localStorage));
  for(let i=0;i<4;i++){
    await p.clock.fastForward(i?15000:mode==='wander'?10000:4000);
    await p.clock.runFor(12600);
    // The browser's Web Animations clock is independent of timer advances.
    await p.waitForFunction(()=>['rest','idle'].includes(document.querySelector('taplin-view').shadowRoot
      .querySelector('taplin-launcher').shadowRoot.querySelector('.pet-visual').dataset.pose));
    const trips=await p.evaluate(()=>lab.trips);
    assert.equal(trips.length,i+1);
    const result=trips[i];
    console.log('TRIP',width,mode,i,Math.round(result.far),Math.round(result.dist),result.crossed,result.returned);
    console.log('REST',width,mode,i,...result.end);
    assert.ok(result.lastStep<5,'no jump on the final frame');
    assert.ok(result.crossed && result.dist>Math.min(width,820)*.63);
    if(mode==='playful' && i%2===0)assert.ok(result.wall&&result.returned);
    // A card updating under the pet must not redirect its landing or
    // move the resting pet during the next dashboard refresh.
    const end=await pet.boundingBox();
    await pet.evaluate(b=>{
      const r=b.getBoundingClientRect(),tile=lab.grid.getBoundingClientRect();
      const top=r.top-tile.top+r.height/2-22;
      lab.cover=lab.barrier(top,tile.height-top-44);
      window.dispatchEvent(new Event('location-changed'));
    });
    await p.clock.runFor(700);
    assert.deepEqual(await pet.boundingBox(),end,'updating a card moved the resting pet');
    await pet.evaluate(()=>lab.cover.remove());
  }
  await p.clock.fastForward(15000);await p.clock.runFor(680);
  assert.deepEqual(await p.evaluate(()=>[lab.departed,lab.trips.length]),[5,4]);
  const onScroll=await pet.evaluate(b=>{
    const start=b.getBoundingClientRect();
    lab.grid.dispatchEvent(new Event('scroll'));
    const end=b.getBoundingClientRect();
    return [Math.round(Math.hypot(start.x-end.x,start.y-end.y)),getComputedStyle(b).opacity,b.hasAttribute('data-yield')];
  });
  assert.deepEqual(onScroll,[0,'1',false],'scroll must leave pet visible at its current spot');
  await p.clock.runFor(340);
  await pet.tap({trial:true});
  if(width===390){
    // Catch a moving pet above a real button. WebKit can hit-test the
    // click after pointerup. A rejected hold must never hit the button.
    await pet.evaluate(b=>{
      b.getRootNode().host.previewFloat();
      b.addEventListener('pointerdown',()=>{
        const r=b.getBoundingClientRect(), tile=lab.grid.getBoundingClientRect();
        const top=r.top-tile.top+r.height/2-22;
        lab.cover=lab.barrier(top,tile.height-top-44);
        lab.down=[r.x,r.y];
      },{once:true});
      b.addEventListener('pointerup',()=>{
        const r=b.getBoundingClientRect();
        lab.up=[r.x,r.y];
      },{once:true});
    });
    const start=await pet.boundingBox();
    await p.clock.runFor(900);
    const spot=await pet.boundingBox();
    assert.ok(Math.hypot(start.x-spot.x,start.y-spot.y)>12);
    await p.mouse.move(spot.x+spot.width/2,spot.y+spot.height/2);
    await p.mouse.down();
    await p.waitForTimeout(670);
    await p.mouse.up();
    const [down,up]=await p.evaluate(()=>[lab.down,lab.up]);
    assert.ok(down&&up);
    assert.deepEqual(up,down,'target changed during a rejected hold');
    assert.equal(await p.getByRole('dialog').count(),0);
  }
  assert.deepEqual(await p.evaluate(()=>[lab.clicks,lab.runs.length,Object.entries(localStorage)]),[0,0,saved]);
  console.log('PASS four routes, normal controls, coast, rest and scroll',width,mode);
  assert.deepEqual(issues,[]);
 } finally {await context.close()}
}
(async()=>{
 for(const engine of [webkit,chromium]){
  const b=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],headless:true});
  try{for(const width of [390,1180])for(const mode of ['wander','playful'])await check(b,mode,width,process.argv.includes('--panel'))}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
