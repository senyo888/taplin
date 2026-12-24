// A packaged Marketplace module, an unsaved native editor and a disposable HA model.
// Browser requests are fulfilled in memory. No dashboard or credential is needed.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const sprout = require('node:fs').readFileSync('dist/sprout-1afe0cd9d765.webp');
const {matrix,moduleBytes} = require('./offline.cjs');
const branch = process.argv.includes('--branch');
// Exercise the historical branch-registration format with the ZIP-only launcher.
const bytes = branch ? execFileSync('python3',['-IB','scripts/release.py','check-source','1.0.0','--emit-js']) : execFileSync('python3',['-IB','-c',
  'import runpy,sys;sys.stdout.buffer.write(runpy.run_path("scripts/marketplace_zip.py")["candidate"]()[1]["taplin.js"])']);
const version = bytes.toString().match(/const marketplaceVersion = '(.+)'/)[1];
const origin = 'http://127.0.0.1';
const url = '/local/community/taplin/taplin.js?v=123-' + (branch ? '9a1d07c' : version);
const create = 'lovelace/dashboards/create', save = 'lovelace/config/save';
const publish = 'lovelace/dashboards/update', remove = 'lovelace/dashboards/delete';

function fixture({url,admin}) {
  const app = document.createElement('home-assistant');
  document.body.append(app);
  const f = window.test = {rows:[], writes:[], changes:0, unexpected:[], resource:{id:'one',type:'module',url}};
  // Trigger the real deadline callback deterministically while a socket read
  // or write is withheld. Other timers, including editor lifecycle, run normally.
  const schedule = window.setTimeout;
  window.setTimeout = (fn,ms,...args)=>{
    if (ms===20000) f.expire=fn;
    return schedule(fn,ms,...args);
  };
  const current = () => f.rows[0];
  const h = app.hass = {
    user:{id:'a'.repeat(32),is_admin:admin,is_owner:false},connected:true,connection:{connected:true},
    config:{state:'RUNNING',recovery_mode:false,safe_mode:false},panels:{},
    async callWS(msg) {
      const {type,url_path} = msg;
      if(f.wait===type)await new Promise(resolve=>{f.release=resolve;});
      const row = current();
      if(type==='lovelace/resources')return structuredClone([f.resource]);
      if(type==='lovelace/dashboards/list')return structuredClone(f.rows);
      if(type==='get_panels'){
        const panels = row ? {[row.url_path]:{...row,component_name:'lovelace',config:{mode:'storage'}}} : {};
        if(f.taken)panels.other={title:' Taplin '};
        return panels;
      }
      if(type==='lovelace/config' && url_path==='taplin-manager'){
        if(f.switchResource)f.resource.id='changed';
        if(!f.doc)throw {code:'config_not_found'};
        return structuredClone(f.doc);
      }
      f.writes.push(type);
      if(f.fail===type)throw Error('Synthetic failure');
      if(type==='lovelace/dashboards/create' && !row && url_path==='taplin-manager'){
        const {type:ignored,...fields}=msg;
        f.rows.push({...fields,id:'new_manager',mode:'storage'});
      }else if(type==='lovelace/config/save' && row && !f.doc && url_path==='taplin-manager'){
        f.doc=structuredClone(msg.config);
      }else if(type==='lovelace/dashboards/update' && msg.dashboard_id===row?.id && f.doc){
        Object.assign(row,{title:msg.title,show_in_sidebar:msg.show_in_sidebar});
      }else if(type==='lovelace/dashboards/delete' && msg.dashboard_id===row?.id){
        f.rows=[];f.doc=null;
      }else{f.unexpected.push(type);throw Error('Unexpected operation');}
      if(f.lost===type)throw Error('Reply lost');
      if(f.disconnect===type)h.connection.connected=false;
      return structuredClone(current());
    }
  };
  f.hass=h;
  f.open=()=>{
    f.editor?.remove();
    const editor=f.editor=customElements.get('taplin-card').getConfigElement();
    editor.setConfig({type:'custom:taplin-card'});
    editor.hass=h;
    editor.addEventListener('config-changed',()=>{f.changes++;});
    document.body.append(editor);
  };
  f.open();
}

// A retained renderer may know only editMode. The enclosing root can still
// identify the manager. A normal dedicated view on the same route must work.
function retainedView() {
  test.editor.remove();
  const root=document.createElement('hui-root');
  const view=document.createElement('hui-view');
  const pet=document.createElement('taplin-view');
  const tab={path:'hall',type:'custom:taplin-view',taplin:{placement:'floating'}};
  root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[tab],taplin_sidebar:{}}};
  view.index=0;
  root.attachShadow({mode:'open'}).append(view);
  view.append(pet);
  document.body.append(root);
  test.hass.connection.subscribeMessage=()=>{throw Error('Unexpected Assist');};
  pet.setConfig(tab);
  pet.lovelace={editMode:false};
  pet.hass=test.hass;
  test.allowOrdinary=()=>{
    delete root.lovelace.config.taplin_sidebar;
    pet.lovelace={editMode:false};
  };
  test.retire=()=>root.remove();
}

// Start the packaged module before the host supplies a user, a dashboard,
// a card or any saved policy. HA reads the icon list once per picker session.
async function iconProbe(browser) {
  const context=await browser.newContext({offline:true,serviceWorkers:'block'});
  const errors=[];
  try {
    const page=await context.newPage();
    page.on('pageerror',err=>errors.push(err.message));
    await context.route('**/*',route=>{
      if(route.request().url()===origin+'/icons') return route.fulfill({contentType:'text/html',body:'<!doctype html><body>'});
      if(route.request().url()===origin+url) return route.fulfill({contentType:'text/javascript',body:bytes});
      errors.push('Unexpected icon request');
      return route.abort();
    });
    for (const mode of ['normal','late','taken','locked']) {
      await page.goto(origin+'/icons');
      const result=await page.evaluate(async ({url,mode})=>{
        const other={getIcon:()=>({path:'other'})};
        const registry={mdi:other};
        if(mode!=='late') window.customIcons=registry;
        if(mode==='taken') registry.taplin=other;
        if(mode==='locked') Object.freeze(registry);
        // A cold sidebar can have several unresolved items before Lovelace loads.
        let parent=document.body;
        for(const tag of ['home-assistant','home-assistant-main','ha-sidebar']){
          const child=document.createElement(tag);
          parent.append(child);
          parent=child.attachShadow({mode:'open'});
        }
        const rows=['taplin:home','taplin:speech-paw','tapling:speech-paw','mdi:home','taplin:unknown','taplin:home'];
        const changes=rows.map((name,index)=>{
          const node=document.createElement('ha-icon');
          const values=[];
          node.attachShadow({mode:'open'});
          if(index!==rows.length-1) node.shadowRoot.append(document.createElement('iron-icon'));
          node.updateComplete=Promise.resolve();
          Object.defineProperty(node,'icon',{get:()=>name,set:value=>values.push(name=value)});
          parent.append(node);
          return values;
        });
        await import(url);
        if(mode==='late'){
          if(window.customIcons) throw Error('Taplin created a host registry');
          window.customIcons=registry;
          customElements.define('ha-icon',class extends HTMLElement {});
          await new Promise(resolve=>setTimeout(resolve,0));
        }
        const state={started:!!customElements.get('taplin-view'),mdi:registry.mdi===other,changes};
        if(mode==='taken'||mode==='locked')return {...state,preserved:mode==='taken'?registry.taplin===other:!registry.taplin};
        const names=[];
        for(const [prefix,provider] of Object.entries(registry)){
          for(const item of await provider.getIconList?.() ?? []){
            if(item.keywords.includes('taplin')) names.push(prefix+':'+item.name);
          }
        }
        const paw=await registry.taplin.getIcon('speech-paw');
        const home=await registry.taplin.getIcon('home');
        const ctx=document.createElement('canvas').getContext('2d');
        const samples=[[77,122],[108,93],[148,93],[179,122],[128,162],[92,211],[128,100],[40,189],[16,30]];
        const ink=icon=>samples.map(([x,y])=>ctx.isPointInPath(new Path2D(icon.path),x,y));
        return {...state,names:names.sort(),paw:ink(paw),home:ink(home),
          legacy:(await registry.tapling.getIcon('speech-paw')).path===paw.path,
          unknown:(await registry.taplin.getIcon('unknown')).path};
      },{url,mode});
      assert.ok(result.started && result.mdi);
      const paw=['mdi:paw','taplin:speech-paw'],old=['mdi:paw','tapling:speech-paw'];
      if(mode==='taken'||mode==='locked'){
        assert.ok(result.preserved);
        assert.deepEqual(result.changes,[[],[],mode==='taken'?old:[],[],[],[]]);
        continue;
      }
      assert.deepEqual(result.changes,[['mdi:home','taplin:home'],paw,old,[],[],[]]);
      assert.deepEqual(result.names,['taplin:home','taplin:speech-paw']);
      assert.deepEqual(result.paw,[true,true,true,true,true,true,false,false,false]);
      assert.deepEqual(result.home,[false,false,false,false,false,false,true,true,false]);
      assert.ok(result.legacy);
      assert.equal(result.unknown,'');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS Taplin picker, house cutout, legacy paw, cold sidebar and registry conflicts');
  } finally { await context.close(); }
}

async function exercise(browser,width,height,colorScheme,reduced) {
  const context=await browser.newContext({offline:true,serviceWorkers:'block',hasTouch:true,
    colorScheme,viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
  const issues=[];
  try {
    let body=bytes, stale=false;
    const page=await context.newPage();
    page.setDefaultTimeout(4000);
    page.on('pageerror',e=>issues.push(e.message));
    await context.route('**/*',route=>{
      const req=route.request();
      if(req.url()===origin+'/rooms/hall')return route.fulfill({contentType:'text/html',
        body:'<!doctype html><meta name="viewport" content="width=device-width"><body><script type="module" src="'+url+'"></script>'});
      if(req.url()===origin+url && req.method()==='GET')return route.fulfill({contentType:'text/javascript',
        body:stale && req.resourceType()!=='script' ? Buffer.from('/* old */') : body});
      if(req.url()===origin+'/local/community/taplin/sprout-1afe0cd9d765.webp'){
        return route.fulfill({contentType:'image/webp',body:sprout});
      }
      issues.push('unexpected request');return route.abort();
    });
    const tool=page.getByRole('region',{name:'Taplin sidebar'});
    const click=name=>tool.getByRole('button',{name,exact:true}).click();
    const see=text=>tool.getByText(text,{exact:true}).waitFor();
    const review=()=>click('Add Taplin to sidebar');
    const createNow=()=>click('Create sidebar entry');
    // Let WebKit finish the real, local preview before replacing its document.
    const painted=()=>page.waitForFunction(()=>{
      const canvas=test.editor.shadowRoot.querySelector('.companion canvas');
      return canvas?.getContext('2d').getImageData(0,0,192,208).data.some(value=>value);
    });
    const reload=async()=>{await page.evaluate(()=>test.open());await painted();};
    const load=async(admin=true)=>{
      await page.evaluate(()=>window.test?.editor?.remove());
      await page.goto(origin+'/rooms/hall');
      await page.evaluate(fixture,{url,admin});
      await painted();
    };
    const check=async writes=>{
      assert.deepEqual(await page.evaluate(()=>[test.writes,test.unexpected,test.changes]),[writes,[],0]);
      assert.deepEqual(issues,[]);
    };
    await load(false);
    assert.equal(await tool.count(),0);
    await check([]);
    await page.evaluate(retainedView);
    const paw=page.locator('taplin-view .beacon');
    assert.equal(await paw.isVisible(),false);
    await page.evaluate(()=>test.allowOrdinary());
    await paw.waitFor();
    await page.evaluate(()=>test.retire());
    body=moduleBytes;
    await load();
    assert.equal(await tool.count(),0);
    body=bytes;
    await load();
    await review();
    await click('Back');
    await check([]);
    await review();
    await createNow();
    await see('Taplin is ready');
    await check([create,save,publish]);
    const installed=await page.evaluate(()=>({rows:test.rows,doc:test.doc}));
    const [row]=installed.rows;
    assert.equal(row.icon,'taplin:speech-paw');
    assert.equal(row.require_admin,true);
    assert.equal(row.show_in_sidebar,true);
    assert.equal(installed.doc.views[0].type,'custom:taplin-view');
    assert.equal(installed.doc.taplin_sidebar.id,row.id);
    await reload();
    await review();
    await click('Remove sidebar entry');
    await click('Keep manager');
    await click('Remove sidebar entry');
    await page.evaluate(()=>test.doc.views[0].cards.push({type:'markdown'}));
    await click('Delete manager');
    await see('Dashboard already in use');
    await check([create,save,publish]);
    await page.evaluate(doc=>{test.doc=doc;},installed.doc);
    await reload();
    await review();
    await click('Remove sidebar entry');
    await click('Delete manager');
    await see('Sidebar entry removed');
    await reload();
    await check([create,save,publish,remove]);
    assert.deepEqual(await page.evaluate(()=>test.rows),[]);
    if(width===320 || width===736){
      for(const failure of [save,publish]){
        await load();
        await page.evaluate(failure=>{test.fail=failure;},failure);
        await review();await createNow();await see('Check the sidebar');
        assert.equal(await page.evaluate(()=>test.rows[0].show_in_sidebar),false);
        await page.evaluate(()=>{test.fail='';});
        await reload();await review();await click('Finish setup');await see('Taplin is ready');
        await check(failure===save?[create,save,save,publish]:[create,save,publish,publish]);
      }
      await load();
      await page.evaluate(()=>{test.fail='lovelace/dashboards/update';});
      await review();await createNow();await see('Check the sidebar');
      await page.evaluate(()=>{test.fail='';test.taken=true;});
      await click('Check again');await see('Taplin name already in use');
      assert.equal(await tool.getByText('Finish setup').count(),0);
      await click('Remove sidebar entry');await click('Delete manager');
      await see('Sidebar entry removed');await check([create,save,publish,remove]);
      await load();
      await review();await see('Add Taplin to the sidebar?');
      // A hidden tab may time out before its editor sees visibilitychange.
      await page.evaluate(()=>{test.wait='get_panels';});
      await createNow();await page.waitForFunction(()=>test.release);
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        test.expire();test.wait='';
        delete document.hidden;
      });
      await see('Could not verify setup');
      await click('Check again');await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>test.release());
      await check([]);
      await load();
      await review();await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>{test.wait='get_panels';});
      await createNow();await page.waitForFunction(()=>test.release);
      await page.evaluate(()=>{test.expire();test.wait='';});
      await see('Could not verify setup');await check([]);
      await click('Check again');await createNow();await see('Taplin is ready');
      await page.evaluate(()=>test.release());
      await check([create,save,publish]);
      await load();
      await review();await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>{test.wait='lovelace/dashboards/create';});
      await createNow();await page.waitForFunction(()=>test.release);
      await page.evaluate(()=>test.expire());await see('Setup still pending');
      await reload();await review();await see('Setup still pending');
      await page.evaluate(()=>test.release());
      await page.waitForFunction(()=>test.rows.length);
      await click('Back');await review();await see('Finish interrupted setup?');
      await check([create]);
      await load();
      await page.evaluate(()=>{test.lost='lovelace/dashboards/create';});
      await review();await createNow();await see('Check the sidebar');
      await click('Check again');await click('Finish setup');await see('Taplin is ready');
      await check([create,save,publish]);
      await reload();await review();await click('Remove sidebar entry');
      await page.evaluate(()=>{test.switchResource=true;});
      await click('Delete manager');await see('Could not verify setup');
      await check([create,save,publish]);
      await load();
      await page.evaluate(doc=>Object.assign(test,doc),installed);
      await page.evaluate(()=>{test.lost='lovelace/dashboards/delete';});
      await review();await click('Remove sidebar entry');await click('Delete manager');
      await see('Check the sidebar');await click('Check again');
      await see('Add Taplin to the sidebar?');await check([remove]);
      await load();
      await page.evaluate(()=>{test.disconnect='lovelace/dashboards/create';});
      await review();await createNow();await tool.waitFor({state:'detached'});
      await check([create]);
    } else {
      if(branch){
        await load();await review();await see('Add Taplin to the sidebar?');
        await page.evaluate(()=>{test.wait='get_panels';});
        await createNow();await page.waitForFunction(()=>test.release);
        stale=true;
        await page.evaluate(()=>{test.wait='';test.release();});
        await see('Could not verify setup');await check([]);
        stale=false;
      }
      for(const reason of ['foreign','public','duplicate','changed','corrupt','recovery']){
        await load();
        stale=reason==='corrupt';
        await page.evaluate(({reason,installed})=>{
          if(reason==='recovery')test.hass.config.recovery_mode=true;
          else if(reason!=='corrupt'){
            Object.assign(test,installed);
            if(reason==='foreign')test.doc={views:[]};
            if(reason==='public')test.rows[0].require_admin=false;
            if(reason==='duplicate')test.rows.push({...test.rows[0]});
            if(reason==='changed')test.rows[0].id='other';
          }
        },{reason,installed});
        await review();
        await see(['corrupt','recovery'].includes(reason)?'Could not verify setup':'Dashboard already in use');
        await check([]);
        stale=false;
      }
      await load();
      await page.evaluate(()=>{test.wait='get_panels';});
      await review();await page.waitForFunction(()=>test.release);
      await click('Stop checking');
      await page.evaluate(()=>{test.release();test.wait='';});
      await see('Prefer a floating pet?');await check([]);
      await load();
      await page.evaluate(()=>{test.wait='get_panels';});
      await review();await page.waitForFunction(()=>test.release);
      const residents=page.getByRole('button',{name:'Resident assistants'});
      await residents.focus();await page.evaluate(()=>{test.release();delete test.release;});
      await see('Add Taplin to the sidebar?');
      assert.ok(await residents.evaluate(b=>b.matches(':focus')));
      await createNow();await page.waitForFunction(()=>test.release);
      await page.evaluate(()=>{
        document.querySelector('home-assistant').hass={...test.hass,config:{...test.hass.config,safe_mode:true}};
        test.release();
      });
      await see('Could not verify setup');await check([]);
      await load();await review();await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>{test.wait='get_panels';});
      await createNow();await page.waitForFunction(()=>test.release);
      // The root may switch administrators before HA refreshes the editor.
      await page.evaluate(()=>{
        document.querySelector('home-assistant').hass={...test.hass,user:{...test.hass.user,id:'b'.repeat(32)}};
        test.release();
      });
      await tool.waitFor({state:'detached'});
      await check([]);
      await load();await review();await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>{test.wait='get_panels';});
      await createNow();await page.waitForFunction(()=>test.release);
      await page.evaluate(()=>{test.hass.user.is_admin=false;test.release();});
      await tool.waitFor({state:'detached'});
      await check([]);
    }
    console.log('PASS sidebar',width,'administrator only, explicit add, idempotence, edit conflict, removal and',
      width===320||width===736?'interrupted setup recovery':'ownership, version, role loss');
  } finally {await context.close();}
}
// A same-version reinstall changes the served bytes but keeps the exact URL.
// Pause one real dashboard read and swap the installer before it completes.
async function dualSidebar(browser, files, tag) {
  const ctx=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width:390,height:844}});
  const path='/local/community/taplin/taplin.js?v=123-'+tag;
  let active, mutate;
  const page=await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/*',async route=>{
    const req=route.request();
    if(req.url()===origin+'/rooms/hall')return route.fulfill({contentType:'text/html',
      body:'<!doctype html><body><script type="module" src="'+path+'"></script>'});
    if(req.url()===origin+path && req.method()==='GET'){
      if(mutate && req.resourceType()!=='script'){
        if(mutate==='pause')await page.evaluate(()=>{test.wait='get_panels';});
        else await page.evaluate(()=>{test.taken=true;});
        mutate=false;
      }
      return route.fulfill({contentType:'text/javascript',body:active});
    }
    if(req.url()===origin+'/local/community/taplin/sprout-1afe0cd9d765.webp')
      return route.fulfill({contentType:'image/webp',body:sprout});
    errors.push('unexpected request');return route.abort();
  });
  const panel=page.getByRole('region',{name:'Taplin sidebar'});
  const click=name=>panel.getByRole('button',{name,exact:true}).click();
  const see=text=>panel.getByText(text,{exact:true}).waitFor();
  try {
    for (const [from,to] of [[files.A,files.B],[files.B,files.A]]) {
      active=from;
      await page.goto(origin+'/rooms/hall');
      await page.evaluate(fixture,{url:path,admin:true});
      await click('Add Taplin to sidebar');
      await see('Add Taplin to the sidebar?');
      await page.evaluate(()=>{test.wait='get_panels';});
      await click('Create sidebar entry');
      await page.waitForFunction(()=>test.release);
      active=to;
      await page.evaluate(()=>{test.wait='';test.release();});
      await see('Could not verify setup');
      assert.deepEqual(await page.evaluate(()=>[test.writes,test.unexpected]),[[],[]]);
      active=from;
      await page.goto(origin+'/rooms/hall');
      await page.evaluate(fixture,{url:path,admin:true});
      await click('Add Taplin to sidebar');
      await see('Add Taplin to the sidebar?');
      mutate='title';
      await click('Create sidebar entry');
      await see('Dashboard already in use');
      assert.equal(mutate,false);
      assert.deepEqual(await page.evaluate(()=>[test.writes,test.unexpected]),[[],[]]);

      // Swap after the last file read but before the final panel response.
      // The host can accept one step. Never continue automatically.
      await page.goto(origin+'/rooms/hall');
      await page.evaluate(fixture,{url:path,admin:true});
      await click('Add Taplin to sidebar');
      await see('Add Taplin to the sidebar?');
      mutate='pause';
      await click('Create sidebar entry');
      await page.waitForFunction(()=>test.release);
      active=to;
      await page.evaluate(()=>{test.wait='';test.release();});
      await see('Check the sidebar');
      assert.deepEqual(await page.evaluate(()=>[test.writes,test.rows[0].show_in_sidebar]),[[create],false]);
      await click('Check again');
      await see('Could not verify setup');
      active=from;
      await click('Check again');
      await see('Finish interrupted setup?');
      assert.deepEqual(await page.evaluate(()=>[test.writes,test.unexpected]),[[create],[]]);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS paired sidebar blocked early swaps and title conflicts, stopped after late swaps');
  } finally {await ctx.close();}
}

async function run(){
  if(!process.argv.includes('--dual'))return matrix(exercise,iconProbe);
  const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'taplin-repair-'));
  const tag=process.argv[process.argv.indexOf('--dual')+1];
  try{
    const dir=path.join(root,'pair');
    execFileSync('python3',['-IB','tests/packaging/zip_fixture.py',dir,'--dual',tag]);
    const [A,B]=['A','B'].map(n=>fs.readFileSync(path.join(dir,n,'taplin.js')));
    await matrix(async (browser,width)=>{if(width===390)await dualSidebar(browser,{A,B},tag);});
  } finally {fs.rmSync(root,{recursive:true,force:true});}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
