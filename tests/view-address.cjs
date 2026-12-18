// Same tab, different addresses. No dashboard reads, external assets or real Assist.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {fixture} = require('./adoption.cjs');
const {nativeDashboard} = require('./overlay.cjs');
const {chromium,webkit} = require('./offline.cjs');
const origin = 'http://127.0.0.1';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const bytes = execFileSync('python3',['-IB','scripts/panel_candidate.py']);
const admin = 'a'.repeat(32), resident = 'b'.repeat(32), stranger = 'c'.repeat(32);
const room = '/rooms/study';
const tag = id => hash('tapling:v1:'+room+':'+id);
const rules = 'admin_pet='+room+':'+tag(admin)+':ember&resident='+room+':'+tag(resident)+
  ':bubble&float=/rooms/library:sprout,/other/desks:bubble&overlay=/rooms/guest';
console.log('Address candidate',hash(bytes));

async function exercise(browser,layout){
  const {context,issues,loads} = await fixture(browser,402,874,'dark',true);
  try {
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({contentType:'text/javascript',body:bytes}));
    await context.route(origin+'/rooms/**',r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?'+rules+'"></script>'}));
    const page = await context.newPage();
    await page.clock.install({time:new Date(2026,5,16,12)});
    await page.goto(origin+'/rooms/0');
    await page.evaluate(nativeDashboard,'hui-'+layout+'-view');
    const overlay = page.locator('taplin-view[data-overlay]');
    const paw = overlay.locator('.beacon');
    const pet = overlay.locator('button.pet');
    const shown = async name => {
      await page.clock.runFor(550);
      await overlay.getByRole('button',{name:'Open text Assist with '+name,exact:true}).waitFor();
      assert.equal(await overlay.count(),1);
      assert.ok(await paw.isVisible());
      assert.ok(await pet.locator('canvas').first().isVisible());
      await pet.tap({trial:true});
      await paw.tap({trial:true});
    };
    const absent = async () => {
      await page.clock.runFor(650);
      assert.equal(await overlay.count(),0,page.url());
      assert.equal(await page.evaluate(()=>lab.listeners.size),0);
    };
    const go = (path,index=0,silent=false)=>page.evaluate(([path,index,silent])=>{
      lab.root.lovelace.current_view=lab.view.index=index;
      history.replaceState({},'',path);
      if(!silent)window.dispatchEvent(new Event('location-changed'));
    },[path,index,silent]);
    const login = (id,elevated) => page.evaluate(([id,elevated])=>{
      lab.root.hass.user = {id,is_admin:elevated,is_owner:false,is_active:true};
    },[id,elevated]);
    await login(admin,true);
    await page.clock.runFor(16500);
    await absent();
    await page.evaluate(type=>{
      const tab=path=>({path,title:'Identical title',type,cards:[{type:'vertical-stack',cards:[{type:'glance'}]}]});
      lab.view.index=0;
      lab.root.lovelace={urlPath:'rooms',current_view:0,editMode:false,
        config:{views:['study','library','guest'].map(tab)}};
      lab.app=document.body.appendChild(document.createElement('home-assistant'));
      lab.app.hass=lab.root.hass;
    },layout);
    await shown('Ember');
    // Every equivalent route must read this adoption before loading a default.
    const tap = name=>page.getByRole('button',{name,exact:true}).tap();
    await paw.tap();
    await tap('Pet and movement');
    await tap('Sprout Preview');
    await page.getByText('Preview · 74 poses',{exact:true}).waitFor();
    await tap('Use pet');
    await shown('Sprout');
    // Follow a dashboard shortcut without a reload. The rendered tab and
    // root route advance, while the optional Lovelace index stays behind.
    await go('/rooms/library',1);
    await shown('Sprout');
    await page.evaluate(()=>{
      lab.view.lovelace=lab.root.lovelace;
      lab.view.index=lab.root._curView=0;
      lab.root.route={path:'/study'};
      history.pushState({},'','/rooms/study');
      window.dispatchEvent(new Event('location-changed'));
    });
    await shown('Sprout');
    await login(stranger,true);
    await absent();
    await login(admin,true);
    await shown('Sprout');
    await page.goBack();
    await page.waitForURL(origin+'/rooms/library');
    await absent();
    await page.evaluate(()=>{lab.view.index=lab.root._curView=1;lab.root.route.path='/library';});
    await shown('Sprout');
    await page.goForward();
    await page.waitForURL(origin+room);
    await absent();
    await page.evaluate(()=>{lab.view.index=lab.root._curView=0;lab.root.route.path='/study';});
    await shown('Sprout');
    await page.evaluate(()=>{lab.root._curView=1;});
    await absent();
    await page.evaluate(()=>{lab.root._curView=0;lab.root.route.path='/library';});
    await absent();
    await page.evaluate(()=>{
      lab.root.route.path='/study';
      lab.view.after(lab.extra=document.createElement('hui-view'));
    });
    await absent();
    await page.evaluate(()=>{
      lab.extra.remove();
      lab.grid.after(lab.duplicate=document.createElement(lab.grid.localName));
    });
    await absent();
    await page.evaluate(()=>{lab.root.lovelace.current_view=0;});
    await absent();
    await page.evaluate(()=>{delete lab.root.lovelace.current_view;});
    await absent();
    await page.evaluate(()=>lab.duplicate.remove());
    await shown('Sprout');
    // A native host can distribute both layouts through one slot while
    // it parks the retired one. Two possible live renderers are ambiguous.
    await page.evaluate(()=>{
      lab.view.shadowRoot.replaceChildren(document.createElement('slot'));
      lab.view.append(lab.grid,lab.duplicate);
    });
    await absent();
    await page.evaluate(()=>{lab.duplicate.hidden=true;lab.duplicate.style.display='none';});
    await shown('Sprout');
    await page.evaluate(()=>{lab.duplicate.style.display='grid';});
    await absent();
    await page.evaluate(()=>{lab.duplicate.remove();lab.view.shadowRoot.replaceChildren(lab.grid);});
    await shown('Sprout');
    await page.evaluate(()=>{lab.root._curView=1;});
    await absent();
    await page.evaluate(()=>{lab.root._curView=0;lab.root.lovelace.current_view=0;lab.root.route.path='/library';});
    await absent();
    await page.evaluate(()=>{lab.root.route.path='/0';});
    await go('/rooms/0',0);
    await page.evaluate(()=>{lab.root.lovelace.current_view=1;});
    await shown('Sprout');
    if (layout==='panel') {
      await pet.tap();
      await tap('Use as default');
      await page.getByRole('textbox').fill('Draft on a shortcut');
      await page.getByRole('button',{name:'Send',exact:true}).evaluate(b=>{
        lab.root.lovelace.current_view=0;
        lab.root._curView=1;
        lab.root.route.path='/library';
        b.click();
      });
      await absent();
      assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
    }
    await page.evaluate(()=>{
      delete lab.view.lovelace;
      delete lab.root.route;
      delete lab.root._curView;
      lab.root.lovelace.current_view=1;
    });
    await absent();
    await go('/rooms/0');
    await shown('Sprout');
    const count=loads.length;
    for(const address of ['/rooms','/rooms/','/rooms/0/','/rooms/study/','/rooms/study','/rooms/0']){
      await go(address);
      await shown('Sprout');
      assert.equal(loads.length,count);
    }
    await login(resident,false);
    await shown('Bubble');
    if (layout==='panel') {
      const input=page.getByRole('textbox');
      await pet.tap();
      await tap('Use as default');
      for (const next of [room,'/rooms/0']) {
        await input.fill('Draft for '+next);
        await go(next);
        await shown('Bubble');
        await pet.tap();
        assert.equal(await input.inputValue(),'Draft for '+next);
      }
      await page.evaluate(()=>{lab.root.lovelace.editMode=true;});
      await absent();
      await page.evaluate(()=>{lab.root.lovelace.editMode=false;});
      await shown('Bubble');
      await pet.tap();
      assert.equal(await input.inputValue(),'');
      await input.fill('Never send on a stale renderer');
      await page.getByRole('button',{name:'Send',exact:true}).evaluate(b=>{
        lab.root.lovelace.config.views.reverse();
        b.click();
      });
      await absent();
      await page.evaluate(()=>lab.root.lovelace.config.views.reverse());
      assert.deepEqual(await page.evaluate(()=>lab.runs),[]);
    }
    await login(stranger,false);
    await absent();
    await login(stranger,true);
    await absent();
    await go('/rooms/1',1);
    await shown('Sprout');
    await go('/rooms/0',1);
    await absent();
    await login(admin,true);
    await go('/rooms/0');
    await shown('Sprout');
    // A cached renderer must not keep authority after the outer app switches.
    await page.evaluate(()=>lab.app.hass={...lab.root.hass,user:{...lab.root.hass.user,id:'d'.repeat(32)}});
    await absent();
    await page.evaluate(()=>lab.app.remove());
    await absent();
    await page.evaluate(()=>{lab.app.hass=lab.root.hass;document.body.append(lab.app);});
    await shown('Sprout');
    await page.evaluate(()=>{
      lab.view.lovelace=structuredClone(lab.root.lovelace);
      lab.root.lovelace.config.views.reverse();
    });
    await absent();
    await page.evaluate(()=>{
      lab.root.lovelace.config.views.reverse();
      lab.root.lovelace.config.views.push({path:'0'});
    });
    await absent();
    await page.evaluate(()=>{lab.root.lovelace.config.views.pop();delete lab.view.lovelace;});
    await shown('Sprout');
    // Number remains fixed through a host reorder. A different tab must use
    // its own rule. A changed renderer must agree with its new type.
    await login(resident,false);
    await page.evaluate(()=>lab.root.lovelace.config.views.reverse());
    await absent();
    await page.evaluate(()=>lab.root.lovelace.config.views.reverse());
    await shown('Bubble');
    await page.evaluate(()=>{lab.tab=lab.root.lovelace.config.views[0];lab.tab.type='custom:unknown';});
    await absent();
    await page.evaluate(type=>{lab.tab.type=type;lab.tab.subview=true;},layout);
    await absent();
    await go(room);
    await absent();
    await go('/rooms/0');
    await page.evaluate(()=>{delete lab.tab.subview;lab.root.lovelace.config.views.push({path:'0'});});
    await absent();
    await page.evaluate(()=>lab.root.lovelace.config.views.pop());
    await shown('Bubble');
    await page.evaluate(()=>lab.root.lovelace.config.views.push({path:'study'}));
    await absent();
    await go(room);
    await absent();
    await page.evaluate(()=>lab.root.lovelace.config.views.pop());
    await go('/rooms/0');
    for(const key of ['editMode','preview']){
      await page.evaluate(k=>lab.view[k]=true,key);
      await absent();
      await page.evaluate(k=>lab.view[k]=false,key);
      await shown('Bubble');
    }
    await page.evaluate(()=>{
      delete lab.root.lovelace.current_view;
      lab.view.after(lab.extra=document.createElement('hui-view'));
    });
    await absent();
    await page.evaluate(()=>lab.extra.remove());
    await shown('Bubble');
    for(const bad of ['/rooms/00','/rooms//','/rooms/0//','/rooms/%30','/rooms/0/edit','/other/0',
        '/rooms/0?external_auth=1','/rooms/0?taplin=1','/rooms/0?edit=1','/rooms/0#more','/rooms/0#',
        '/rooms/0?taplin=0','/rooms/study/?unknown=1','/rooms/study#','/rooms/guest','/rooms/2?taplin=1']){
      await go(bad);
      await absent();
    }
    await page.evaluate(()=>Object.defineProperty(window,'webkit',{configurable:true,
      value:{messageHandlers:{getExternalAuth:{postMessage(){throw Error('bridge invoked');}}}}}));
    await go('/rooms/0?external_auth=1');
    await shown('Bubble');
    if (layout==='panel') {
      await pet.tap();
      const input=page.getByRole('textbox');
      await input.fill('Stay here while Companion removes its flag');
      await go('/rooms/0');
      await page.clock.runFor(650);
      assert.equal(await input.inputValue(),'Stay here while Companion removes its flag');
      await tap('Close');
    }
    await go('/rooms/0?external_auth=1&other=1');
    await absent();
    await go('/rooms/0',0,true);
    await page.clock.runFor(1800);
    await shown('Bubble');
    await go('/rooms/2',2);
    await absent();
    await login(admin,true);
    await go('/rooms/2?taplin=1',2);
    await absent();
    await go('/rooms/guest?taplin=1#',2);
    await absent();
    await go('/rooms/guest?taplin=1',0);
    await absent();
    await go('/rooms/guest?taplin=1',2);
    await pet.waitFor();
    await go('/other/study');
    await absent();
    assert.deepEqual(await page.evaluate(()=>[lab.calls.filter(c=>c.type!=='assist_pipeline/pipeline/list'),lab.runs]),[[],[]]);
    assert.deepEqual(issues,[]);
    console.log('PASS',browser.browserType().name(),layout,'confirmed aliases, adoption, guest, reconnect and denials');
  } finally {await context.close();}
}

async function embedded(browser){
  const {context,issues}=await fixture(browser,1024,768,'dark',true);
  try {
    await context.route(origin+'/cards/**',r=>r.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="/assets/taplin.js?sidebar=1"></script>'}));
    await context.route(origin+'/assets/taplin.js?**',r=>r.fulfill({body:bytes,contentType:'text/javascript'}));
    const p=await context.newPage();
    await p.clock.install({time:new Date(2026,5,16,12)});
    await p.goto(origin+'/cards/0');
    await p.evaluate(nativeDashboard,'hui-sections-view');
    await p.evaluate(()=>{
      lab.view.index=0;
      lab.root.lovelace={urlPath:'cards',editMode:false,current_view:0,config:{views:[{path:'hall',type:'sections'}]}};
      lab.card=document.createElement('taplin-card');
      lab.card.setConfig({type:'custom:taplin-card',pet:'ember',movement:'stay'});
      lab.card.hass=lab.root.hass;
      lab.grid.replaceChildren(lab.card);
    });
    const pet=p.locator('button.pet:visible');
    const count=async n=>{
      await p.clock.runFor(800);
      if(n)await pet.first().waitFor();
      assert.equal(await pet.count(),n);
    };
    await count(1);
    const before=await pet.elementHandle();
    await p.evaluate(()=>lab.root.lovelace.config.views[0].path='studio');
    await count(1);
    assert.equal(await before.evaluate(b=>b.isConnected),false);
    await p.evaluate(()=>lab.root.lovelace.config.views[0].type='masonry');
    await count(0);
    await p.evaluate(()=>{
      lab.root.lovelace.config.views=[{type:'sections'}];
      history.replaceState({},'','/cards/');
    });
    await count(1);
    await p.evaluate(()=>{
      lab.root.lovelace.config.views.push({path:'0',type:'sections'});
      history.replaceState({},'','/cards/0');
    });
    await count(0);
    await p.evaluate(()=>{lab.view.index=lab.root.lovelace.current_view=1;});
    await count(0);
    await p.evaluate(()=>{
      lab.root.lovelace.config.views[0].path='0';
    });
    await count(0);
    await p.evaluate(()=>{
      lab.card.remove();
      lab.view.index=lab.root.lovelace.current_view=0;
      history.replaceState({},'','/cards/');
      lab.custom=document.createElement('taplin-view');
      const tab={path:'hall',type:'custom:taplin-view',taplin:{placement:'floating',pet_catalogue:true}};
      lab.root.lovelace.config.views=[tab];
      lab.grid.replaceWith(lab.custom);
      lab.custom.setConfig(tab);
      lab.custom.hass=lab.root.hass;
      lab.refresh=()=>lab.custom.lovelace=lab.root.lovelace;
      lab.refresh();
    });
    await count(1);
    await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    await count(0);
    await p.evaluate(()=>{window.dispatchEvent(new Event('focus'));lab.refresh();});
    await count(1);
    assert.ok(await p.locator('.beacon').isVisible());
    // A retained root can change policy without changing route, type or user.
    await p.evaluate(()=>{
      lab.current=lab.root.lovelace;
      const tab=lab.current.config.views[0];
      tab.taplin.conversation='full';
      lab.custom.setConfig(tab);
      lab.refresh();
    });
    await count(1);
    await pet.tap();
    await p.getByRole('textbox').fill('Do not send to a changed policy');
    await p.getByRole('button',{name:'Send',exact:true}).evaluate(b=>{
      lab.root.lovelace=structuredClone(lab.current);
      lab.root.lovelace.config.views[0].taplin.conversation='trial';
      b.click();
      lab.custom.lovelace=lab.current;
    });
    await count(0);
    assert.equal(await p.locator('textarea').count(),0);
    assert.deepEqual(await p.evaluate(()=>lab.runs),[]);
    // A legacy renderer may retain only editMode while its enclosing root
    // still has the current permissions. Do not skip the stronger evidence.
    await p.evaluate(()=>{
      history.replaceState({},'', '/cards/hall');
      lab.root.lovelace=lab.current;
      lab.custom.lovelace={editMode:false};
    });
    await count(1);
    await pet.tap();
    await p.getByRole('textbox').fill('Keep this private too');
    await p.getByRole('button',{name:'Send',exact:true}).evaluate(b=>{
      lab.root.lovelace=structuredClone(lab.current);
      lab.root.lovelace.config.views[0].taplin.conversation='trial';
      b.click();
      lab.custom.lovelace={editMode:false};
    });
    await count(0);
    assert.equal(await p.locator('textarea').count(),0);
    assert.deepEqual(await p.evaluate(()=>lab.runs),[]);
    await p.evaluate(()=>{
      history.replaceState({},'', '/cards/');
      lab.root.lovelace=lab.current;
      delete lab.current.config.views[0].taplin.conversation;
      lab.custom.setConfig(lab.current.config.views[0]);
      lab.refresh();
    });
    await count(1);
    await p.evaluate(()=>{
      lab.saved=lab.root.lovelace;
      lab.root.lovelace=structuredClone(lab.saved);
      lab.root.lovelace.config.views[0].path='changed';
      lab.custom.lovelace=lab.saved;
    });
    await count(0);
    await p.evaluate(()=>{
      lab.root.lovelace=lab.saved;
      delete lab.root.lovelace.current_view;
      lab.view.after(lab.second=document.createElement('hui-view'));
      lab.refresh();
    });
    await count(0);
    await p.evaluate(()=>{lab.second.remove();lab.refresh();});
    await count(1);
    await p.evaluate(()=>{history.replaceState({},'','/cards/hall');lab.root.lovelace.current_view=1;lab.refresh();});
    await count(0);
    await p.evaluate(()=>{lab.root.lovelace.current_view=0;lab.refresh();});
    await count(1);
    await p.evaluate(()=>{lab.root.lovelace.urlPath='other';lab.refresh();});
    await count(0);
    assert.deepEqual(await p.evaluate(()=>[lab.calls.filter(c=>c.type!=='assist_pipeline/pipeline/list'),lab.runs]),[[],[]]);
    assert.deepEqual(issues,[]);
    console.log('PASS',browser.browserType().name(),'card reuse, dedicated transitions, ambiguous host');
  }finally{await context.close();}
}

async function run(){
  for(const engine of [webkit,chromium]){
    const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
    try{
      await embedded(browser);
      for(const type of ['panel','sections','masonry']) await exercise(browser,type);
    }finally{await browser.close();}
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
