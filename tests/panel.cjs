// The genuine module, a synthetic native Panel with a nested custom card,
// and a real scrolling surface. No HA account, service, or external requests.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {matrix,moduleBytes} = require('./offline.cjs');
const {fixture} = require('./adoption.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const {setup} = require('./host.cjs');
const origin = 'http://127.0.0.1';
const id = 'c'.repeat(32);
const tag = createHash('sha256').update('tapling:v1:/rooms/desk:'+id).digest('hex');
const address = '/assets/taplin.js?resident=/rooms/desk:'+tag+':ember&look=/rooms/desk:'+tag+':stay:75';
const shots = process.argv.includes('--capture');

// Exercise the focused editor on a scrolled landscape Panel. These are
// synthetic viewport reports, not the native iPad keyboard.
async function keyboard(page,pet,button) {
  await page.evaluate(()=>{
    document.documentElement.style.setProperty('--safe-area-inset-top','24px');
    lab.grid.scrollTop=285;
  });
  await page.waitForTimeout(320);
  await pet.tap();
  const chat=page.getByRole('dialog',{name:'Text Assist'});
  await chat.locator('select').selectOption({index:1});
  await button('Use as default').tap();
  const input=chat.locator('textarea');
  const draft='An unsent draft\nSecond line\nThird line';
  const original=await page.evaluate(()=>document.querySelector('taplin-view').getBoundingClientRect().bottom);
  // Alternate around the compact boundary, and pan with both a short
  // draft and a multiline draft. Include the delayed recheck.
  for(const sequence of [
    [[390,0],[390,65]],
    [[375,0],[376,0],[375,64]],
    [[300,12],[300,76]]
  ]) {
    await input.fill(sequence[0][0]===300 ? draft : 'A draft');
    const rows=await chat.evaluate(async (d,reports)=>{
      const rect=n=>{const r=n.getBoundingClientRect();return [r.top,r.bottom];};
      const layer=document.querySelector('taplin-view');
      const field=d.querySelector('textarea');
      const sample=()=>({
        chat:rect(d),field:rect(field),focus:d.getRootNode().activeElement===field,
        behind:[scrollY,lab.grid.scrollTop,...rect(lab.control),...rect(layer)]
      });
      const rows=[];
      for (const [height,offsetTop] of [...reports,...reports,...reports]) {
        Object.assign(visualViewport,{height,offsetTop});
        visualViewport.dispatchEvent(new Event('resize'));
        visualViewport.dispatchEvent(new Event('scroll'));
        await new Promise(r=>setTimeout(r,60));
        rows.push(sample());
      }
      await new Promise(r=>setTimeout(r,480));
      return [...rows,sample()];
    },sequence);
    for (const row of rows) assert.deepEqual(row,rows[0],'No movement or focus loss during pan');
    assert.ok(rows[0].focus && rows[0].behind.at(-1)===original);
    for(const [height,top] of sequence) {
      assert.ok(rows[0].chat[0]>=top+24 && rows[0].chat[1]<=top+height);
    }
  }
  for(const control of [button('Close'),input,button('Send')]) {
    const box=await control.boundingBox();
    assert.ok(box.y>=36 && box.y+box.height<=312);
    await control.tap({trial:true});
  }
  assert.equal(await input.inputValue(),draft);
  await page.evaluate(()=>{
    lab.root.shadowRoot.querySelector('button').style.height='80px';
    document.documentElement.style.removeProperty('--safe-area-inset-top');
    Object.assign(visualViewport,{height:innerHeight,offsetTop:0});
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await button('Close').tap();
  await page.waitForFunction(()=>document.querySelector('taplin-view')?.getBoundingClientRect().top===80);
  await pet.tap({trial:true});
  await page.locator('.beacon').tap({trial:true});
  assert.deepEqual(await page.evaluate(()=>[scrollY,lab.grid.scrollTop,lab.runs.length]),[0,285,0]);
  // A previous reply and a visible status line take space too. The
  // transcript must scroll internally instead of chasing the keyboard.
  await pet.tap();
  await input.fill('Synthetic question');
  await button('Send').tap();
  await page.waitForFunction(()=>lab.runs.length===1);
  await page.evaluate(()=>{
    lab.reply({type:'run-start',data:{pipeline:lab.runs[0].pipeline}});
    lab.reply({type:'intent-start'});
    lab.reply({type:'intent-end',data:{intent_output:{response:{
      response_type:'query_answer',speech:{plain:{speech:'Fixture reply. '.repeat(120)}}
    }}}});
    lab.reply({type:'run-end'});
    document.documentElement.style.setProperty('--safe-area-inset-top','24px');
  });
  await chat.locator('article.reply').filter({hasText:'Fixture reply.'}).waitFor();
  await chat.locator('.turn:not(:empty)').waitFor();
  await input.fill(draft);
  const history=await chat.evaluate(async d=>{
    const rows=[];
    for(const offsetTop of [0,64,0,64,0,64,0]) {
      Object.assign(visualViewport,{height:300,offsetTop});
      visualViewport.dispatchEvent(new Event('scroll'));
      await new Promise(r=>setTimeout(r,70));
      const bounds=s=>d.querySelector(s).getBoundingClientRect();
      rows.push([bounds('.close').bottom,bounds('textarea').top,bounds('.send').bottom,
        d.getBoundingClientRect().bottom,lab.grid.scrollTop,d.querySelector('textarea').matches(':focus')]);
    }
    return rows;
  });
  for(const row of history.slice(1)) {
    assert.deepEqual(row,history[1]);
    assert.ok(row[0]<=row[1] && row[2]<=row[3] && row[3]<=300 && row[4]===285 && row[5]);
  }
  assert.ok(await chat.locator('.feed').evaluate(feed=>{
    const initial=feed.scrollTop;
    feed.scrollTop=initial>0 ? 0 : feed.scrollHeight;
    return feed.scrollTop!==initial && lab.grid.scrollTop===285;
  }));
  assert.equal(await input.inputValue(),draft);
  // A pending keyboard update cannot keep an invalid session alive.
  await page.evaluate(()=>{
    visualViewport.height=355;
    visualViewport.dispatchEvent(new Event('resize'));
    lab.root.hass.user.id='d'.repeat(32);
    window.dispatchEvent(new Event('location-changed'));
  });
  await chat.waitFor({state:'detached'});
  await page.waitForTimeout(480);
  assert.equal(await pet.count(),0);
  assert.equal(await page.locator('textarea').count(),0);
  assert.equal(await page.evaluate(()=>lab.runs.length),1);
  console.log('PASS focused landscape Panel through repeated keyboard pan, resize and dismissal');
}

async function exercise(browser,width,height,scheme,reduced) {
  const {context,issues}=await fixture(browser,width,height,scheme,reduced);
  try {
    await context.route(origin+'/assets/taplin.js?**', r=>r.fulfill({contentType:'text/javascript',body:moduleBytes}));
    await context.route(origin+'/rooms/desk', r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="'+address+'"></script>'}));
    const page=await context.newPage();
    // This suite needs a normal chat tap even on a slow seasonal launch.
    await page.clock.setFixedTime(new Date(2026,5,15,12));
    if (width===1180) await page.addInitScript(()=>{
      if (location.pathname==='/rooms/desk') Object.defineProperty(window,'visualViewport',{
        value:Object.assign(new EventTarget(),{width:innerWidth,height:innerHeight,offsetTop:0,offsetLeft:0})
      });
    });
    const pet=page.locator('button.pet');
    const button=name=>page.getByRole('button',{name,exact:true});
    const wake=()=>page.evaluate(()=>window.dispatchEvent(new Event('location-changed')));
    if (width===320) {
      await context.route(origin+'/rooms/desk?taplin=1',r=>r.fulfill({contentType:'text/html',
        body:'<!doctype html><body><script type="module" src="/assets/taplin.js?overlay=/rooms/desk"></script>'}));
      await page.goto(origin+'/rooms/desk?taplin=1');
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(()=>{
        lab.root.hass.user.is_admin=true;
        lab.view.index=0;
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[
          {path:'other',type:'sections'},{path:'desk',type:'panel',cards:[{type:'glance'}]}]}};
      });
      await wake();
      await page.waitForTimeout(480);
      assert.equal(await pet.count(),0);
    }
    await page.goto(origin+'/rooms/desk');
    await page.evaluate(nativeDashboard,'hui-panel-view');
    await page.evaluate(account=>{
      const f=lab;
      f.root.hass.user={id:account,is_active:true,is_owner:false,is_admin:false};
      f.view.index=0;
      f.tab={type:'panel',path:'desk',cards:[{type:'vertical-stack',cards:[{type:'custom:room'},{type:'glance'},{type:'glance'}]}]};
      f.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[f.tab]}};
      f.grid.replaceChildren();
      f.grid.style.cssText='display:block;overflow:auto;height:calc(100dvh - 56px)';
      const stack=document.createElement('hui-vertical-stack-card');
      f.grid.append(stack);
      const room=document.createElement('custom-room');
      stack.attachShadow({mode:'open'}).append(room);
      const root=room.attachShadow({mode:'open'});
      const content=document.createElement('div');
      content.style.cssText='position:relative;height:250vh';
      root.append(content);
      f.control=document.createElement('button');
      f.control.textContent='Parent controls';
      f.control.style.cssText='position:absolute;right:8px;top:140vh;width:160px;height:48px';
      f.control.onclick=()=>f.clicks++;
      content.append(f.control);
    },id);
    if (width===736 || width===390) await page.evaluate(()=>{
      lab.view.shadowRoot.replaceChildren(document.createElement('slot'));
      lab.view.append(lab.grid);
    });
    await wake();
    await page.locator('button.pet:not([data-restoring])').waitFor();
    assert.equal(await pet.count(),1);
    assert.equal(await page.locator('.beacon').count(),1);
    const at=await pet.boundingBox();
    assert.equal(at.width,54);
    const original=await page.evaluate(()=>[...Object.entries(localStorage)]);
    const point={x:Math.round(at.x+at.width/2),y:Math.round(at.y+at.height/2)};
    await page.evaluate(y=>{
      lab.control.style.top=(y-56-24+260)+'px';
      lab.grid.scrollTop=260;
      lab.grid.setAttribute('data-taplin-protect','');
    },point.y);
    await page.waitForTimeout(600);
    assert.deepEqual(await pet.boundingBox(),at);
    await pet.tap({trial:true});
    await page.evaluate(()=>{
      lab.grid.removeAttribute('data-taplin-protect');
      lab.control.style.top='150vh';
      lab.grid.scrollTop=0;
    });
    assert.deepEqual(await page.evaluate(()=>[...Object.entries(localStorage)]),original);
    for(const extra of [true,false]){
      await page.evaluate(extra=>{
        lab.view.lovelace=structuredClone(lab.root.lovelace);
        const cards=lab.root.lovelace.config.views[0].cards;
        if(extra)cards.push({type:'markdown'});
        else cards[0].cards.push({type:'custom:taplin-card'});
      },extra);
      await wake();await pet.waitFor({state:'detached'});
      assert.equal(await page.locator('.beacon').count(),0);
      await page.evaluate(()=>{
        lab.root.lovelace=lab.view.lovelace;
        lab.tab=lab.root.lovelace.config.views[0];
        delete lab.view.lovelace;
      });
      await wake();await pet.waitFor();
    }
    for (const key of ['edit','subview','extra','duplicate','mismatch','card','different']) {
      await page.evaluate(key=>{
        const f=lab;
        if(key==='edit')f.root.lovelace.editMode=true;
        if(key==='subview')f.tab.subview=true;
        if(key==='extra')f.tab.cards.push({type:'glance'});
        if(key==='duplicate')f.root.lovelace.config.views.push({...f.tab});
        if(key==='mismatch')f.tab.type='sections';
        if(key==='card')f.tab.cards[0].cards.push({type:'custom:taplin-card'});
        if(key==='different')f.root.hass.user.id='d'.repeat(32);
      },key);
      await wake();
      await pet.waitFor({state:'detached'});
      assert.equal(await page.locator('.beacon').count(),0);
      await page.evaluate(account=>{
        lab.root.lovelace.editMode=false;lab.tab.subview=false;lab.tab.cards.length=1;
        lab.tab.cards[0].cards.length=3;lab.root.lovelace.config.views.length=1;
        lab.tab.type='panel';lab.root.hass.user.id=account;
      },id);
      await wake();
      await pet.waitFor();
    }
    if (width===1180) await keyboard(page,pet,button);
    if (width===390 && process.argv.includes('--companions')) {
      // Check the in-memory anchor across a resize. A tiny button at
      // the leading edge of the next keyboard step must not change that step.
      await page.evaluate(()=>lab.control.style.top='150vh');
      await page.locator('.beacon').tap();
      await button('Pet and movement').tap();
      await button('Sprout Preview').tap();
      await button('Use pet').tap();
      await button('Open text Assist with Sprout').waitFor();
      await pet.press('Home');
      const box=await pet.boundingBox();
      await page.evaluate(({x,y})=>{
        const c=lab.control;
        c.textContent='P';c.style.width='24px';c.style.right='auto';
        c.style.left=x-lab.grid.getBoundingClientRect().left-24+'px';
        c.style.top=y-56+lab.grid.scrollTop+12+'px';
      },box);
      await pet.press('ArrowLeft');
      const intended=box.x-24;
      assert.ok(Math.abs((await pet.boundingBox()).y-box.y)<1);
      await page.evaluate(()=>lab.control.style.top='150vh');
      await page.setViewportSize({width:width+36,height});
      await page.waitForTimeout(250);
      await page.setViewportSize({width,height});
      await page.waitForTimeout(250);
      const actual=await pet.boundingBox();
      assert.ok(Math.abs(actual.x-intended)<1 && Math.abs(actual.y-box.y)<1);
      assert.ok(await page.evaluate(()=>!Object.keys(localStorage).some(k=>k.startsWith('tapling:position:'))));
    }
    console.log('PASS Panel target after scroll, free movement, recovery, exclusions and account boundaries',width);
    await page.goto(origin+'/taplin/test');
    await page.evaluate(setup,'card');
    await page.evaluate(dark=>{
      hostTest.themes={darkMode:dark};
      hostTest.config.taplin.pet_catalogue=true;
      hostTest.view.setConfig(hostTest.config);
      hostTest.identity('one',true);
      hostTest.view.lovelace=hostTest.dashboard;
    },scheme==='dark');
    if (process.argv.includes('--companions')) {
      await page.locator('.beacon').tap();
      await button('Pet and movement').tap();
      const name=scheme==='dark'?'Ember':'Bubble';
      await button(name+' Preview').tap();
      await button('Use pet').tap();
      await button('Open text Assist with '+name).waitFor();
      await page.locator('.portrait canvas').waitFor();
      await page.locator('.beacon').tap();
      await button('Close settings').tap();
    }
    const scene=page.locator('.lake');
    await scene.waitFor();
    await pet.waitFor();
    await page.waitForTimeout(250);
    if (shots && browser.browserType().name()==='webkit') {
      const dir='test-results/panel/';
      require('node:fs').mkdirSync(dir,{recursive:true,mode:0o700});
      await pet.screenshot({path:dir+'lake-'+width+'.png'});
    }
    const bounds=await pet.boundingBox();
    await page.locator('.beacon').tap();
    if(width===390) {
      await page.evaluate(()=>{ window.originalSet=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new Error('unavailable')}; });
      await button('Lake background').tap();
      assert.ok(await page.locator('#scene-hint').isVisible());
      assert.ok(await scene.isVisible());
      await page.evaluate(()=>{Storage.prototype.setItem=window.originalSet;});
    }
    await button('Lake background').tap();
    assert.ok(await page.locator('#scene-hint').isHidden());
    await button('Close settings').tap();
    assert.ok(await scene.isHidden());
    assert.deepEqual(await pet.boundingBox(),bounds);
    await page.evaluate(()=>hostTest.identity('two'));
    await scene.waitFor();
    await page.evaluate(()=>hostTest.identity('one',true));
    assert.ok(await scene.isHidden());
    await page.locator('.beacon').tap();
    await button('Lake background').tap();
    await button('Close settings').tap();
    await scene.waitFor();
    assert.deepEqual(await page.evaluate(()=>hostTest.runs),[]);
    assert.deepEqual(issues,[]);
    console.log('PASS local card scenery, transparent choice and account isolation',width);
  } finally {await context.close();}
}
matrix(exercise).catch(e=>{console.error(e);process.exitCode=1;});
