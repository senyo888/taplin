// Two independent browser sessions share one synthetic settings document.
// Only the resident runs Taplin. The writer models a second HA client.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {chromium,webkit}=require('./offline.cjs');
const {nativeDashboard}=require('./overlay.cjs');
const hash=b=>createHash('sha256').update(b).digest('hex');
const id='a'.repeat(32);
const tag=hash('tapling:v1:/rooms/hall:'+id);
const rule='/rooms/hall:'+tag+':ember';
const origin='http://127.0.0.1';
const root='/local/community/taplin/';
const moduleData=execFileSync('python3',['-IB','-c',
  'import runpy,sys;sys.stdout.buffer.write(runpy.run_path("scripts/marketplace_zip.py")["candidate"]()[1]["taplin.js"])']);
const version=moduleData.toString().match(/const marketplaceVersion = '(.+)'/)[1];
const url=root+'taplin.js?v=123-'+version;
const row={id:'taplin_settings',url_path:'taplin-settings',title:'Taplin settings',mode:'storage',
  show_in_sidebar:false,require_admin:false};
function documentFor(rules,revision) {
  return {views:[{title:'Taplin settings',path:'settings',cards:[{type:'markdown',
    content:'Manage floating pets in **Taplin → Set up Taplin**. Leave this dashboard unchanged.'}]}],
    taplin:{format:'taplin-settings-v1',rules,sha256:hash('taplin-settings-v1\n'+rules)},revision};
}
async function managedClient(page,loads,read) {
  await page.exposeFunction('readPolicy',read);
  await page.route(origin+root+'**',async route=>{
    const req=route.request();
    if(req.url()===origin+url)return route.fulfill({body:moduleData,contentType:'text/javascript'});
    const file=new URL(req.url()).pathname.slice(root.length);
    assert.ok(/^(sprout|ember|pocket-santa)-[a-f0-9]{12}\.webp$/.test(file),file);
    const headers=await req.allHeaders();
    assert.ok(!headers.referer&&!headers.cookie&&!headers.authorization);
    loads.push(file);
    return route.fulfill({body:readFileSync('dist/'+file),contentType:'image/webp'});
  });
}
async function connect(page){
  await page.evaluate(({row,url})=>{
    const hass=lab.root.hass, original=hass.callWS;
    window.policyReads=0;
    window.registration=[{id:'tap',type:'module',url}];
    hass.callWS=async req=>{
      if(req.type==='lovelace/resources')return structuredClone(registration);
      if(req.type==='lovelace/dashboards/list')return [row];
      if(req.type==='lovelace/config'&&req.url_path===row.url_path&&req.force){
        const doc=await window.readPolicy();
        if(window.replaceDuringRead) window.registration=window.replaceDuringRead;
        window.policyReads++;
        return doc;
      }
      return original(req);
    };
    const app=document.createElement('home-assistant');
    app.hass=hass; document.body.append(app);
    window.dispatchEvent(new Event('connection-status'));
  },{row,url});
}
async function exercise(browser){
  const options={offline:true,serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true};
  const ctx=await browser.newContext(options),editor=await browser.newContext(options);
  try{
    let saved=documentFor('resident='+rule,1);
    const writer=await editor.newPage();
    await writer.exposeFunction('save',rules=>{saved=documentFor(rules,saved.revision+1);});
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    await page.clock.install({time:new Date(2026,6,1,12)});
    await page.route('**/*',r=>['/rooms/0','/rooms/hall','/rooms/hall?taplin=1','/rooms/hall?tapling=1']
      .some(addr=>r.request().url()===origin+addr)
      ? r.fulfill({contentType:'text/html',body:'<!doctype html><body><script type="module" src="'+url+'"></script>'})
      : r.abort());
    await managedClient(page,[],()=>saved);
    const pet=page.locator('button.pet'),dialog=page.getByRole('dialog',{name:'Text Assist'});
    const ember=page.getByRole('button',{name:'Open text Assist with Ember',exact:true});
    const draft=dialog.getByRole('textbox');
    async function open(path='/rooms/hall',admin=false){
      await page.goto(origin+path);
      await page.evaluate(nativeDashboard,'hui-sections-view');
      await page.evaluate(({id,admin})=>{
        lab.root.hass.user={id,is_admin:admin,is_owner:false};
        lab.view.index=0;
        lab.root.lovelace={urlPath:'rooms',editMode:false,current_view:0,config:{views:[{path:'hall'}]}};
      },{id,admin});
      await connect(page);await ember.waitFor();
      assert.equal(await pet.count(),1);
    }
    async function apply(rules){
      const reads=await page.evaluate(()=>policyReads);
      await writer.evaluate(text=>window.save(text),rules);
      await page.clock.fastForward(30500);
      await page.waitForFunction(n=>policyReads>n,reads);
      await page.clock.runFor(300);
    }
    // An upgrade can replace the resource between reading it and receiving
    // the settings. The same valid policy must not renew a retired module.
    for (const change of ['url','id','duplicate','removed']) {
      await open();
      const start=await page.evaluate(change=>{
        const [row]=registration;
        window.replaceDuringRead={
          url:[{...row,url:row.url+'&changed=1'}],
          id:[{...row,id:'replacement'}],
          duplicate:[row,{...row,id:'second'}],
          removed:[]
        }[change];
        return policyReads;
      },change);
      await page.clock.fastForward(30500);
      await page.waitForFunction(n=>policyReads>n,start);
      await pet.waitFor({state:'detached'});
      assert.equal(await page.locator('.beacon').count(),0);
      assert.equal(await page.evaluate(()=>lab.runs.length),0);
    }
    await open();
    await pet.click();
    await dialog.getByRole('button',{name:'Use as default'}).click();
    await draft.fill('Unsent resident draft');
    const original=await pet.elementHandle();
    const other=hash('tapling:v1:/rooms/hall:'+'b'.repeat(32));
    const adjacent='float=/rooms/study:sprout&resident='+rule+',/rooms/hall:'+other+':sprout';
    // Installing an unrelated resource during a renewal must preserve the session.
    await page.evaluate(()=>{
      window.replaceDuringRead=[{id:'other',type:'module',url:'/local/other.js'},...registration];
    });
    await apply(adjacent);
    assert.ok(await original.evaluate(node=>node.isConnected),'unrelated edit replaced the resident pet');
    assert.equal(await draft.inputValue(),'Unsent resident draft');
    await apply('float=/rooms/hall:sprout&resident='+rule);
    assert.equal(await dialog.count(),1,'same-tab group change closed a resident draft');
    assert.equal(await draft.inputValue(),'Unsent resident draft');
    await apply(adjacent+'&look=/rooms/hall:'+other+':stay:125');
    assert.equal(await draft.inputValue(),'Unsent resident draft');
    await apply('resident='+rule+':only-'+'b'.repeat(64));
    await dialog.waitFor({state:'detached'});
    assert.equal(await original.evaluate(node=>node.isConnected),false);
    await apply('');
    await pet.waitFor({state:'detached'});
    assert.equal(await page.locator('.beacon').count(),0);
    await apply('resident='+rule);
    await pet.waitFor();await pet.click();
    assert.equal(await draft.inputValue(),'');
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    await open();await pet.tap({trial:true});

    // Remove only this assistant while a draft is paused. Bringing the
    // original grant back later must not revive the previous conversation.
    const listeners=await page.evaluate(()=>lab.listeners.size);
    await pet.click();await draft.fill('Paused before permission change');
    await dialog.getByRole('button',{name:'Dismiss text Assist'}).tap();
    await dialog.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>lab.listeners.size),listeners+1);
    await apply('resident='+rule+':only-'+'b'.repeat(64));
    assert.equal(await dialog.count(),0);
    assert.equal(await page.evaluate(()=>lab.listeners.size),listeners);
    await apply('resident='+rule);
    await pet.click();assert.equal(await draft.inputValue(),'');
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    await dialog.getByRole('button',{name:'Close',exact:true}).click();
    const allowed='resident='+rule+':only-'+hash('tapling:assistant:v1:'+
      JSON.stringify(['built','conversation.home_assistant','Local']));
    for (const revoked of ['resident='+rule+':only-'+'b'.repeat(64),'']) {
      await apply(allowed);
      await pet.click();await draft.fill('Restricted draft');
      await dialog.getByRole('button',{name:'Dismiss text Assist'}).tap();
      await dialog.waitFor({state:'detached'});
      await apply(revoked);
      await apply(allowed);
      await pet.click();
      assert.equal(await draft.inputValue(),'','a revoked grant revived a draft');
      await dialog.getByRole('button',{name:'Close',exact:true}).click();
    }
    await apply('resident='+rule);
    // Finish the restored grant on Hall before navigating. The empty button
    // mounts before image decoding, which WebKit cancels on document unload.
    await ember.waitFor();
    assert.equal(await pet.locator('canvas').count(),1);

    // The numbered shortcut points to Hall. Enabling Study for a
    // different resident cannot give that resident control of this chat.
    await open('/rooms/0');await pet.click();
    await draft.fill('Unsent on shortcut');
    const study='resident='+rule+',/rooms/study:'+other+':sprout';
    await apply(study);
    assert.equal(await dialog.count(),1,'unrelated Study grant closed Hall on a shortcut');
    assert.equal(await draft.inputValue(),'Unsent on shortcut');
    const self=hash('tapling:v1:/rooms/study:'+id);
    const both=study+',/rooms/study:'+self+':sprout';
    await apply(both);
    assert.equal(await dialog.count(),1,'my Study grant closed Hall on a shortcut');
    assert.equal(await draft.inputValue(),'Unsent on shortcut');
    // Same numeric URL, new tab order. Use the newly granted pet and
    // discard the old draft instead of carrying it over to Study.
    // Force a synchronous session check before the next overlay timer.
    // Even during that interval the old editor must no longer be attached.
    assert.equal(await draft.evaluate(input=>{
      lab.root.lovelace.config.views=[{path:'study'},{path:'hall'}];
      document.querySelector('taplin-view').hass=lab.root.hass;
      return input.isConnected;
    }),false);
    await page.clock.runFor(1300);
    await page.getByRole('button',{name:'Open text Assist with Sprout',exact:true}).waitFor();
    assert.equal(await dialog.count(),0);
    await pet.click();
    await dialog.getByRole('button',{name:'Use as default'}).click();
    assert.equal(await draft.inputValue(),'');
    await apply('resident=/rooms/study:'+other+':sprout');
    await pet.waitFor({state:'detached'});

    // A personal override selects artwork but does not authorise a trial
    // link by itself. Losing the group opt-in must also stop that session.
    const individual='admin_pet='+rule;
    for (const flag of ['taplin','tapling']){
      saved=documentFor('float=/rooms/hall:sprout&'+individual,saved.revision+1);
      await open('/rooms/hall?'+flag+'=1',true);
      await apply(individual);
      assert.equal(await pet.count(),0,'removed trial opt-in still active');
      assert.equal(await page.locator('.beacon').count(),0);
    }
    saved=documentFor('resident='+rule,saved.revision+1);
    await open();
    // A configured Stay default can be overridden by Wander. Restoring
    // Stay must remove the override on disk as well as update the picker.
    await apply('resident='+rule+'&look=/rooms/hall:'+tag+':stay:110');
    const movement=async (current,next)=>{
      await page.locator('.beacon').click();
      await page.getByRole('button',{name:'Pet and movement',exact:true}).click();
      const picker=page.getByRole('dialog',{name:'Choose a pet'});
      assert.ok(await picker.getByRole('radio',{name:current}).isChecked());
      await picker.getByRole('radio',{name:next}).check();
      await picker.locator('.apply').click();
      await picker.waitFor({state:'detached'});
    };
    const modes=()=>page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('tapling:movement:v1:'))
      .map(k=>localStorage.getItem(k)));
    await movement('Stay','Wander');
    assert.deepEqual(await modes(),['wander']);
    await open();await movement('Wander','Stay');
    assert.deepEqual(await modes(),[]);

    // A suspended system file picker still owns a modal dialog. Two
    // stalled renewals across short wakes must not trap the dashboard.
    await open();
    await page.locator('.beacon').click();
    await page.getByRole('button',{name:'Pet and movement',exact:true}).click();
    await page.locator('dialog[open] input[type=file]').evaluate(input=>{
      input.click=()=>{};
      input.getRootNode().querySelector('.choose').click();
      const hass=lab.root.hass,original=hass.callWS;
      window.held=[];
      hass.callWS=async req=>{
        if(req.type!=='lovelace/config')return original(req);
        return new Promise(resolve=>held.push(()=>resolve(original(req))));
      };
      window.wake=()=>{
        for(const hidden of [true,false]){
          Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
          document.dispatchEvent(new Event('visibilitychange'));
        }
      };
    });
    for(const count of [1,2]){
      await page.evaluate(()=>wake());
      await page.waitForFunction(n=>held.length===n,count);
    }
    await page.evaluate(()=>wake());
    await page.clock.fastForward(42000);
    assert.equal(await page.evaluate(()=>held.length),2);
    assert.equal(await page.locator('dialog[open]').count(),0,'hidden file picker retained modal ownership');
    await page.getByRole('button',{name:'Original card 0',exact:true}).tap();
    assert.equal(await page.evaluate(()=>lab.clicks),1);
    console.log('PASS rapid wakes with blocked reads release dashboard input');

    // Transport calls have no abort API. Never accumulate blocked reads
    // across deadlines, tab changes and repeated wakes on one connection.
    await open();
    await page.evaluate(()=>{
      const hass=lab.root.hass,original=hass.callWS;
      window.blocked=[];
      hass.callWS=async req=>{
        const result=await original(req);
        if(req.type!=='lovelace/config' || req.url_path!=='taplin-settings')return result;
        // Capture the old grant now. Only delivery is deferred.
        return new Promise(resolve=>blocked.push(()=>resolve(result)));
      };
      window.restoreReads=()=>{ hass.callWS=original; };
    });
    await page.clock.fastForward(31000);
    await page.waitForFunction(()=>blocked.length===1);
    await page.clock.fastForward(10000);
    await page.waitForFunction(()=>blocked.length===2);
    await pet.waitFor({state:'detached'});
    for(let i=0;i<5;i++){
      await page.clock.fastForward(10000);
      await page.evaluate(()=>{
        for(const hidden of [true,false]){
          Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
          document.dispatchEvent(new Event('visibilitychange'));
        }
      });
    }
    assert.equal(await page.evaluate(()=>blocked.length),2,'unbounded policy reads');
    assert.equal(await page.locator('.beacon,button.pet').count(),0);
    await page.evaluate(()=>{restoreReads();blocked[1]();});
    await page.clock.fastForward(2500);
    await ember.waitFor();
    await apply('');
    await page.evaluate(()=>blocked[0]());
    await page.clock.runFor(500);
    assert.equal(await page.locator('.beacon,button.pet').count(),0,'late policy restored a pet');
    saved=documentFor('resident='+rule,saved.revision+1);
    // A temporary assistant must not leave a draft for the next choice.
    await open();
    await page.evaluate(()=>{Storage.prototype.getItem=()=>{throw new Error('unavailable')};});
    const temporary=dialog.getByRole('button',{name:'Use until close'});
    async function chooseTemporary(){
      await pet.click();
      const menu=dialog.locator('select#assistant');
      await menu.locator('option:enabled').first().waitFor({state:'attached'});
      await menu.selectOption({index:1});
      await temporary.click();
    }
    await chooseTemporary();await draft.fill('Temporary draft');
    await dialog.getByRole('button',{name:'Dismiss text Assist'}).tap();
    await dialog.waitFor({state:'detached'});
    await chooseTemporary();
    assert.equal(await draft.inputValue(),'');
    assert.equal(await page.evaluate(()=>lab.runs.length),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',browser.browserType().name(),'independent writer, retained draft, shortcut reorder, bounded reads, changed assistant permission, revocation, reload, movement reset, temporary draft');
  }finally{await editor.close();await ctx.close();}
}
module.exports={managedClient,connect,documentFor,rule,url,moduleData};
if(require.main===module)(async()=>{
  console.log('Marketplace module',hash(moduleData));
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch({executablePath:process.env[engine.name().toUpperCase()+'_EXECUTABLE']});
    try{await exercise(browser);}finally{await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
