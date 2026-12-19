// Isolate Taplin layout shifts from any native keyboard movement. Use the
// real module, a synthetic scrolled dashboard and visual viewport reports.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {chromium,webkit} = require('./offline.cjs');
const {fixture} = require('./adoption.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const bytes = execFileSync('python3',['-IB','scripts/panel_candidate.py']);
const origin = 'http://127.0.0.1';
const account = 'a'.repeat(32);
const digest = data=>createHash('sha256').update(data).digest('hex');
const tag = digest('tapling:v1:/rooms/desk:'+account);
const allowed = [['built','conversation.home_assistant','Local'],['ai','conversation.remote','Other agent']]
  .map(p=>digest('tapling:assistant:v1:'+JSON.stringify(p))).join('.');
const address = '/assets/taplin.js?resident=/rooms/desk:'+tag+':ember:only-'+allowed+'&look=/rooms/desk:'+tag+':stay:100';
console.log('Chat entry module',digest(bytes));

// Each entry has a partner in the other orientation. The final two
// dimensions describe the safe top and the visible height above the keyboard.
const screens = [
  [390,844,59,452,'sections'],[320,640,20,340,'masonry'],
  [820,1180,24,777,'sections'],[768,1024,24,660,'panel'],
  [1024,1366,24,905,'sections'],[1366,1024,24,560,'sections'],
  [844,390,0,177,'sections'],[640,320,0,158,'masonry'],
  [1180,820,24,435,'sections'],[1024,768,24,390,'panel']
];

async function exercise(browser,width,height,top,opened,layout) {
  const {context,issues} = await fixture(browser,width,height,'dark',false);
  try {
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({contentType:'text/javascript',body:bytes}));
    await context.route(origin+'/rooms/desk',r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body><script type="module" src="'+address+'"></script>'}));
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(2026,5,15,12));
    await page.addInitScript(()=>{
      Object.defineProperty(window,'visualViewport',{value:Object.assign(new EventTarget(),
        {height:innerHeight,width:innerWidth,offsetLeft:0,offsetTop:0})});
    });
    await page.goto(origin+'/rooms/desk');
    await page.evaluate(nativeDashboard,'hui-'+layout+'-view');
    await page.evaluate(({account,top,layout})=>{
      document.documentElement.style.setProperty('--safe-area-inset-top',top+'px');
      lab.root.hass.user={id:account,is_active:true,is_admin:false,is_owner:false};
      lab.view.index=0;
      lab.root.lovelace={urlPath:'rooms',current_view:0,editMode:false,
        config:{views:[{path:'desk',type:layout,cards:[{type:'glance'}]}]}};
      lab.grid.style.cssText='display:block;overflow:auto;height:calc(100dvh - 56px)';
      for (const tile of lab.grid.children) tile.style.display='block';
      lab.grid.lastElementChild.style.height='160vh';
      lab.grid.scrollTop=285;
      lab.focus=[];
      const focus=HTMLTextAreaElement.prototype.focus;
      HTMLTextAreaElement.prototype.focus=function(...args){
        lab.focus.push([this.value,this.getBoundingClientRect().top,lab.behind()]);
        return focus.apply(this,args);
      };
      lab.behind=()=>[scrollY,lab.grid.scrollTop,lab.grid.children[3].getBoundingClientRect().top];
      lab.report=(height,offsetTop=0)=>{
        Object.assign(visualViewport,{height,offsetTop});
        visualViewport.dispatchEvent(new Event('resize'));
        visualViewport.dispatchEvent(new Event('scroll'));
      };
    },{account,top,layout});
    const button=name=>page.getByRole('button',{name,exact:true});
    const pet=button('Open text Assist with Ember');
    const chat=page.getByRole('dialog',{name:'Text Assist'});
    const field=chat.getByRole('textbox');
    await pet.waitFor();
    const before=await page.evaluate(()=>lab.behind());
    assert.equal(before[1],285);
    await pet.tap();
    await chat.locator('select').selectOption({index:1});
    await button('Use as default').tap();
    await field.waitFor();
    await button('Close').tap();
    // Hold only the listing. Observe from the very first paint, including
    // the interval missed by tests that wait for an enabled message field.
    await page.evaluate(()=>{
      const call=lab.root.hass.callWS;
      lab.root.hass.callWS=async function(request){
        const response=await call.call(this,request);
        if(request.type!=='assist_pipeline/pipeline/list' || !lab.hold) return response;
        lab.hold=false;
        return new Promise(resolve=>{lab.release=(result=response)=>resolve(result);});
      };
      const show=HTMLDialogElement.prototype.showModal;
      HTMLDialogElement.prototype.showModal=function(){
        show.call(this);
        if (!lab.hold) return;
        const d=this;
        const sample=()=>{
          if(!d.open || !lab.frames) return;
          const rect=d.getBoundingClientRect();
          const pet=d.querySelector('.companion').getBoundingClientRect();
          lab.frames.push({
            box:[rect.x,rect.y,rect.width,rect.height],picker:!d.querySelector('.picker').hidden,
            pet:[pet.x,pet.y],outside:d.matches(':has(> .companion)'),
            side:d.dataset.side,tail:getComputedStyle(d,'::after').content!=='none',
            behind:lab.behind()
          });
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      };
    });
    const waitForLookup=async()=>{
      await page.evaluate(()=>{lab.focus=[];lab.frames=[];lab.hold=true;lab.release=null;});
      await pet.tap();
      await page.waitForFunction(()=>lab.release && lab.frames.length>=3);
      assert.equal(await field.isDisabled(),true);
      assert.equal(await button('Send').isDisabled(),true);
      assert.deepEqual(await page.evaluate(()=>lab.focus),[]);
      assert.equal(await field.inputValue(),'');
    };
    const openSaved=async()=>{
      const origin=await pet.boundingBox();
      await waitForLookup();
      await page.evaluate(()=>lab.release());
      await chat.locator('textarea:enabled').waitFor();
      const frames=await page.evaluate(async()=>{
        for(let i=0;i<4;i++) await new Promise(requestAnimationFrame);
        const rows=lab.frames;
        lab.frames=null;
        return rows;
      });
      const first=frames[0];
      assert.equal(first.picker,false);
      assert.deepEqual(first.behind,before);
      if(height>=500) {
        assert.ok(first.outside && first.side && first.tail,JSON.stringify(first));
        assert.ok(Math.abs(first.pet[0]-origin.x)<=1 && Math.abs(first.pet[1]-origin.y)<=1);
      }
      for(const frame of frames) assert.deepEqual(frame,first,'Chat moved while verifying the saved assistant');
      return first;
    };
    await openSaved();
    if(width===390 || (layout==='panel' && width>height)) {
      // The longer provider disclosure must fit on the first frame too.
      await button('Change assistant').tap();
      await chat.locator('select').selectOption({label:'Other agent'});
      await chat.getByRole('checkbox').check();
      await button('Use as default').tap();
      await button('Close').tap();
      await waitForLookup();
      await button('Close').tap();
      await page.evaluate(()=>lab.release());
      await pet.waitFor();
      assert.equal(await chat.count(),0);
      await waitForLookup();
      await page.evaluate(()=>lab.release({pipelines:[]}));
      await chat.locator('.picker').waitFor();
      assert.equal(await field.count(),0);
      await chat.locator('.retry').tap();
      await chat.locator('textarea:enabled').waitFor();
      await button('Close').tap();
      await openSaved();
      assert.match(await chat.innerText(),/charge fees/);
    }
    assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
    const firstFocus=await page.evaluate(()=>lab.focus[0]);
    assert.equal(firstFocus[0],'');
    assert.deepEqual(firstFocus[2],before);
    const draft='A short unsent draft';
    const checkEditor=async()=>{
      assert.equal(await field.inputValue(),draft);
      assert.equal(await button('Send').isEnabled(),true);
      const failures=await chat.evaluate(d=>{
        const root=d.getRootNode();
        return ['.companion','.close','textarea','.send'].filter(selector=>{
          const target=d.querySelector(selector);
          const rect=target.getBoundingClientRect();
          const hit=root.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
          return rect.top < 0 || rect.bottom > visualViewport.height ||
            rect.left < 0 || rect.right > visualViewport.width || !target.contains(hit);
        });
      });
      assert.deepEqual(failures,[],'Controls outside the visible viewport or covered: '+failures);
    };
    const trace=()=>chat.evaluate(async(d,opened)=>{
      const field=d.querySelector('textarea');
      const sample=()=>({
        height:visualViewport.height,chat:d.getBoundingClientRect().top,field:field.getBoundingClientRect().top,
        bottom:d.getBoundingClientRect().bottom,behind:lab.behind(),focused:field.matches(':focus')
      });
      const rows=[sample()];
      const rising=[innerHeight-54,innerHeight-79,innerHeight-80,innerHeight-81,
        innerHeight-113,(innerHeight+opened)/2,opened+25].sort((a,b)=>b-a);
      for(const h of [...rising,opened,opened-36,opened]) {
        lab.report(h);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        rows.push(sample());
      }
      await new Promise(r=>setTimeout(r,460));
      return [...rows,sample()];
    },opened);
    const rows=await trace();
    assert.ok(Math.abs(rows[0].field-firstFocus[1])<=1,'Field shifted after first focus');
    console.log(browser.browserType().name(),width,layout,JSON.stringify(rows.map(r=>Math.round(r.field))),
      'dashboard offsets',new Set(rows.map(r=>JSON.stringify(r.behind))).size);
    await field.fill(draft);
    await checkEditor();
    // Dismiss and reopen the software keyboard without dismissing chat.
    await field.blur();
    await page.evaluate(()=>lab.report(innerHeight));
    await page.waitForTimeout(100);
    await field.tap();
    const second=await trace();
    await checkEditor();
    for(const run of [rows,second]) {
      // A low pet puts the field inside the future keyboard. Keep the
      // bubble attached at rest, then follow only the rise that reaches it.
      for(const [i,next] of run.entries()) {
        if(!i) continue;
        const prior=run[i-1],rise=prior.height-next.height;
        const travel=prior.field-next.field;
        assert.ok(travel>=Math.min(0,rise)-1 && travel<=Math.max(0,rise)+1,
          JSON.stringify({width,height,prior,next}));
        if(next.height>=run[0].bottom+12 && height>=500) {
          assert.ok(Math.abs(next.field-run[0].field)<=1,'Field moved before it had to');
        }
      }
      const [open,,returned,settled]=run.slice(-4);
      assert.ok(Math.abs(open.field-returned.field)<=1);
      assert.equal(returned.field,settled.field);
    }
    for(const row of [...rows,...second]) {
      assert.deepEqual(row.behind,before);
      assert.ok(row.focused);
    }
    assert.equal(await field.inputValue(),draft);
    // A small viewport change must never move the field down as the
    // keyboard rises. Probe both sides of the old compact thresholds.
    const sweep=async reports=>{
      const steps=await chat.evaluate(async(d,reports)=>{
        const field=d.querySelector('textarea');
        const steps=[];
        for(const [h,offset=0] of reports) {
          lab.report(h,offset);
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const controls=[field,d.querySelector('.send'),d.querySelector('.close'),d.querySelector('.companion')];
          const visible=controls.every(el=>{
            const rect=el.getBoundingClientRect();
            const hit=d.getRootNode().elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
            return rect.top>=offset && rect.bottom<=offset+h && el.contains(hit);
          });
          steps.push({y:field.getBoundingClientRect().top,top:d.getBoundingClientRect().top,visible,focus:field.matches(':focus'),behind:lab.behind()});
        }
        return steps;
      },reports);
      for(const [i,step] of steps.entries()) {
        assert.ok(step.visible && step.focus,JSON.stringify({width,height,step,report:reports[i]}));
        assert.deepEqual(step.behind,before);
        if(!i) continue;
        const [oldHeight,oldPan=0]=reports[i-1];
        const [newHeight,newPan=0]=reports[i];
        const delta=step.y-steps[i-1].y;
        const bound=Math.abs(newHeight-oldHeight)+Math.abs(newPan-oldPan);
        assert.ok(Math.abs(step.top-steps[i-1].top)<=bound+1 &&
          Math.abs(delta)<=bound+1 && (newHeight>=oldHeight || delta<=1),
          JSON.stringify({width,height,delta,report:reports[i],bound}));
      }
    };
    const pans=Array.from({length:15},(_,i)=>[opened,12*i]);
    await sweep(pans);
    if(height>=500) {
      await sweep([340,337,336,335,332,331,330,320,330,340].map(h=>[h]));
      const boundary=top+12+280;
      await sweep([2,1,0,-1,-2,-1,0,1].map(delta=>[boundary+delta]));
    }
    await page.evaluate(h=>lab.report(h),opened);
    await field.blur();
    await page.evaluate(()=>lab.report(innerHeight));
    await button('Dismiss text Assist').tap();
    await chat.waitFor({state:'detached'});
    await openSaved();
    assert.equal(await field.inputValue(),draft);
    assert.equal(await page.evaluate(()=>lab.focus[0][0]),draft,'Restore before focusing');
    assert.equal(await field.evaluate(t=>t.matches(':focus')),true);
    assert.deepEqual(await page.evaluate(()=>lab.behind()),before);
    await page.evaluate(h=>lab.report(h),opened);
    await checkEditor();
    assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
    let expected=0;
    if(layout==='panel' && width>height) {
      // Synthetic replies with a visible status line leave less room for
      // the feed. Crossing the shared frame must not reset the whole chat.
      for(const n of [1,120]) {
        await field.fill('Synthetic question');
        await button('Send').tap();
        await page.waitForFunction(n=>lab.runs.length===n,++expected);
        await page.evaluate(n=>{
          lab.reply({type:'run-start',data:{pipeline:lab.runs.at(-1).pipeline}});
          lab.reply({type:'intent-start'});
          lab.reply({type:'intent-end',data:{intent_output:{response:{
            response_type:'query_answer',speech:{plain:{speech:'Fixture reply. '.repeat(n)}}
          }}}});
          lab.reply({type:'run-end'});
        },n);
        await chat.locator('article.reply').nth(expected-1).waitFor();
        await chat.locator('.turn:not(:empty)').waitFor();
        await field.fill(draft);
        // A height report during a pan must not discard the pan already
        // absorbed by the bubble, including after several tiny changes.
        await sweep([...pans,[386,168],[385,168],[384,168],[390,168]]);
        await page.evaluate(h=>lab.report(h),opened);
        await sweep([[390,0],[390,72],[385,72],[390,96],[390,168],[390,0],
          [660,0],[687,0],[688,0],[height,0]]);
        await page.evaluate(h=>lab.report(h),opened);
        await checkEditor();
      }
    }
    if(width===820 || width===390) {
      await field.blur();
      await page.evaluate(()=>lab.report(innerHeight));
      await button('Close').tap();
      await pet.focus();
      for(let i=0;i<55;i++) await page.keyboard.press('ArrowUp');
      const upper=await openSaved();
      assert.equal(upper.side,'below');
      await sweep([[height,0],[height-79,0],[height-80,0],[height-81,0],[height-82,0],
        [opened,0],[opened,1],[opened,2],[opened,0]]);
      await field.fill(draft);
    }
    const [,,turnedTop,turnedHeight]=screens.find(([w,h])=>w===height && h===width);
    await page.setViewportSize({width:height,height:width});
    await page.evaluate(([top,h])=>{
      document.documentElement.style.setProperty('--safe-area-inset-top',top+'px');
      visualViewport.width=innerWidth;
      lab.report(h);
    },[turnedTop,turnedHeight]);
    await page.waitForTimeout(460);
    await checkEditor();
    assert.equal(await field.evaluate(t=>t.matches(':focus')),true);
    await button('Close').tap();
    await chat.waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>lab.runs.length),expected);
    assert.deepEqual(issues,[]);
  } finally {await context.close();}
}

(async()=>{
  for(const engine of [webkit,chromium]) {
    const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE'],
      args:engine===chromium?['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']:[]});
    try {
      for(const args of screens) await exercise(browser,...args);
    } finally {await browser.close();}
  }
})().catch(error=>{console.error(error); process.exitCode=1;});
